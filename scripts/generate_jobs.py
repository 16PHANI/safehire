#!/usr/bin/env python3
"""
generate_jobs.py — SafeHire seed-data pipeline.

Deterministically composes a realistic job dataset from curated building
blocks (companies, role templates, locations, benefits) and writes
``data/jobs.json``. Determinism (fixed seed + fixed base date) means the
committed dataset is reproducible: regenerating produces identical output,
so the file can be safely reviewed in diffs and validated in CI.

Also appends three intentionally fraudulent postings used to demonstrate
the trust & safety engine end to end. These are clearly flagged at runtime.

Usage:
    python scripts/generate_jobs.py            # write data/jobs.json
    python scripts/generate_jobs.py --check    # verify committed file is up to date
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data" / "jobs.json"
BASE_DATE = dt.date(2026, 8, 15)  # deterministic "today" for postedAt offsets

# --------------------------------------------------------------------------
# Curated building blocks (all companies are fictional to avoid impersonation)
# --------------------------------------------------------------------------

COMPANIES = [
    {"name": "Northwind Labs", "domain": "northwindlabs.com",
     "blurb": "A developer-tools company building the observability layer for modern data teams."},
    {"name": "Lumen Systems", "domain": "lumensystems.io",
     "blurb": "Cloud infrastructure that makes running secure, global services boringly reliable."},
    {"name": "Cadence Health", "domain": "cadencehealth.com",
     "blurb": "Digital health platform helping clinics deliver proactive, personalized care."},
    {"name": "Fernweh Travel", "domain": "fernweh.travel",
     "blurb": "A modern travel marketplace connecting curious travellers with local experiences."},
    {"name": "Orbital Pay", "domain": "orbitalpay.com",
     "blurb": "Payments infrastructure for cross-border commerce across emerging markets."},
    {"name": "Verdant AI", "domain": "verdant.ai",
     "blurb": "Applied-AI studio building climate-intelligence products for enterprise."},
    {"name": "Bharat Kirana", "domain": "bharatkirana.in",
     "blurb": "India's fastest-growing retail-tech platform digitizing neighbourhood stores."},
    {"name": "Tidal Commerce", "domain": "tidalcommerce.com",
     "blurb": "Headless commerce engine powering high-growth D2C brands."},
    {"name": "Meridian Analytics", "domain": "meridiananalytics.co",
     "blurb": "Decision-intelligence software turning messy operational data into clarity."},
    {"name": "Quill & Co", "domain": "quilland.co",
     "blurb": "A content and knowledge platform for teams that write to think."},
    {"name": "Solaris Grid", "domain": "solarisgrid.energy",
     "blurb": "Software for planning, financing, and operating distributed solar assets."},
    {"name": "Kettle Studio", "domain": "kettle.studio",
     "blurb": "A product design studio-turned-SaaS building tools for creative teams."},
    {"name": "Harbor Financial", "domain": "harborfin.com",
     "blurb": "Wealth and treasury tooling for startups and their finance teams."},
    {"name": "Peppermint HR", "domain": "pepperminthr.com",
     "blurb": "People operations software that makes small teams feel enterprise-ready."},
]

INDIA_LOCS = ["Hyderabad, India", "Bengaluru, India", "Pune, India", "Gurugram, India", "Remote (India)"]
GLOBAL_LOCS = ["Remote (Global)", "San Francisco, USA", "London, UK", "Berlin, Germany",
               "Singapore", "Remote (US)", "Remote (EU)"]

BENEFITS_POOL = [
    "Comprehensive health, dental & vision cover for you and dependents",
    "Flexible, results-first working hours",
    "Annual learning & conference budget",
    "Meaningful equity / ESOPs",
    "Generous paid time off + parental leave",
    "Top-tier hardware and a home-office stipend",
    "Quarterly team offsites",
    "Wellness and mental-health support",
    "Paid volunteering days",
    "Relocation assistance",
]

# Each role template is composed with a company + location to form a posting.
ROLES = [
    {
        "title": "Senior Frontend Engineer", "category": "Engineering", "level": "senior",
        "summary": "own the design system and the most-used surfaces of our product, partnering closely with design to ship interfaces that feel effortless.",
        "skills": ["React", "TypeScript", "Next.js", "Accessibility", "Design Systems", "Testing"],
        "resp": ["Lead frontend architecture for core product areas and mentor other engineers.",
                 "Build accessible, performant UI with React, TypeScript and Next.js.",
                 "Partner with design to evolve our component library and design tokens.",
                 "Set the bar for testing, performance budgets, and code quality."],
        "req": ["5+ years building production web apps with React and TypeScript.",
                "Deep understanding of browser performance, accessibility (WCAG) and state management.",
                "Experience owning features end to end, from spec to rollout."],
        "nice": ["Experience with design systems at scale", "Contributions to open source"],
        "salary": {"USD": (150000, 195000), "INR": (3500000, 5500000)},
    },
    {
        "title": "Backend Engineer (Node.js)", "category": "Engineering", "level": "mid",
        "summary": "design and operate the services and APIs that power our platform at scale.",
        "skills": ["Node.js", "TypeScript", "PostgreSQL", "REST", "AWS", "Docker"],
        "resp": ["Design, build and operate reliable backend services and APIs.",
                 "Model data and evolve our PostgreSQL schema safely.",
                 "Instrument services for observability and own them in production.",
                 "Collaborate on API contracts with frontend and mobile teams."],
        "req": ["3+ years building backend services in Node.js/TypeScript.",
                "Solid grasp of relational databases, queues, and API design.",
                "Comfortable with cloud infra (AWS/GCP) and containers."],
        "nice": ["Experience with event-driven architectures", "Exposure to Kubernetes"],
        "salary": {"USD": (120000, 160000), "INR": (2200000, 3600000)},
    },
    {
        "title": "Junior Python Developer", "category": "Engineering", "level": "entry",
        "summary": "join our platform team to build data services and internal tooling in Python, with strong mentorship from senior engineers.",
        "skills": ["Python", "FastAPI", "SQL", "Pandas", "Git", "REST"],
        "resp": ["Build and maintain Python services and internal tools with FastAPI.",
                 "Write clean, well-tested code and participate in code reviews.",
                 "Work with SQL databases and data-processing scripts.",
                 "Help automate workflows and improve developer experience."],
        "req": ["0–2 years of experience; strong fundamentals in Python and data structures.",
                "Familiarity with SQL and version control (Git).",
                "Eagerness to learn and a careful, detail-oriented approach."],
        "nice": ["Internship or project experience with FastAPI/Django", "Basic knowledge of Docker"],
        "salary": {"USD": (70000, 95000), "INR": (700000, 1200000)},
    },
    {
        "title": "Staff Software Engineer", "category": "Engineering", "level": "lead",
        "summary": "act as a technical anchor across teams, shaping architecture and raising the engineering bar org-wide.",
        "skills": ["Distributed Systems", "Go", "Kubernetes", "System Design", "Mentorship"],
        "resp": ["Drive cross-team technical strategy and high-impact architecture decisions.",
                 "Lead design reviews and mentor senior engineers.",
                 "Identify and remove systemic reliability and scalability bottlenecks.",
                 "Partner with product and leadership on technical roadmaps."],
        "req": ["8+ years of experience, including senior/staff-level scope.",
                "Track record designing distributed systems that scale.",
                "Excellent written communication and influence without authority."],
        "nice": ["Experience in high-availability payments or infra", "Public talks or writing"],
        "salary": {"USD": (210000, 280000), "INR": (6000000, 9000000)},
    },
    {
        "title": "DevOps / Site Reliability Engineer", "category": "Engineering", "level": "senior",
        "summary": "keep our platform fast, secure and reliable through great tooling and automation.",
        "skills": ["Kubernetes", "Terraform", "AWS", "CI/CD", "Observability", "Linux"],
        "resp": ["Own infrastructure-as-code, CI/CD pipelines and release automation.",
                 "Improve observability, on-call, and incident response.",
                 "Harden security posture and manage cost/performance trade-offs.",
                 "Partner with product teams to make the paved road delightful."],
        "req": ["4+ years in DevOps/SRE roles running production Kubernetes.",
                "Strong with Terraform, AWS/GCP and CI/CD systems.",
                "Calm, systematic approach to incidents and reliability."],
        "nice": ["Experience with GitHub Actions at scale", "Security certifications"],
        "salary": {"USD": (140000, 185000), "INR": (2800000, 4500000)},
    },
    {
        "title": "Mobile Engineer (React Native)", "category": "Engineering", "level": "mid",
        "summary": "craft a delightful, reliable mobile experience used by hundreds of thousands of people.",
        "skills": ["React Native", "TypeScript", "iOS", "Android", "Expo", "Testing"],
        "resp": ["Build and ship features across iOS and Android with React Native.",
                 "Own performance, offline behaviour and app-store releases.",
                 "Collaborate with design on fluid, native-feeling interactions."],
        "req": ["3+ years shipping React Native (or native) apps to production.",
                "Comfort with native modules, app-store processes and profiling."],
        "nice": ["Swift/Kotlin experience", "Animation/gestures expertise"],
        "salary": {"USD": (115000, 155000), "INR": (2000000, 3400000)},
    },
    {
        "title": "QA Automation Engineer", "category": "Engineering", "level": "mid",
        "summary": "build the automated testing that lets us ship quickly with confidence.",
        "skills": ["Playwright", "TypeScript", "CI/CD", "API Testing", "Python"],
        "resp": ["Design and maintain end-to-end and API test suites.",
                 "Integrate testing into CI/CD and improve flake resistance.",
                 "Partner with engineers to build quality in from the start."],
        "req": ["3+ years in test automation with modern frameworks.",
                "Strong scripting skills (TypeScript or Python)."],
        "nice": ["Performance/load testing experience", "Accessibility testing"],
        "salary": {"USD": (95000, 130000), "INR": (1500000, 2800000)},
    },
    {
        "title": "Machine Learning Engineer", "category": "Data & AI", "level": "senior",
        "summary": "take models from notebook to production and make them genuinely useful.",
        "skills": ["Python", "PyTorch", "MLOps", "SQL", "AWS", "LLMs"],
        "resp": ["Design, train and deploy ML models that ship in the product.",
                 "Build robust data and evaluation pipelines.",
                 "Collaborate with product to frame problems and measure impact."],
        "req": ["4+ years applying ML to real products.",
                "Strong Python, solid ML fundamentals, and production experience."],
        "nice": ["Experience with LLMs / retrieval systems", "Publications or Kaggle results"],
        "salary": {"USD": (160000, 210000), "INR": (3500000, 6000000)},
    },
    {
        "title": "Data Scientist", "category": "Data & AI", "level": "mid",
        "summary": "turn data into decisions that move the business.",
        "skills": ["Python", "SQL", "Statistics", "Experimentation", "Pandas", "Visualization"],
        "resp": ["Design experiments and analyses that answer real product questions.",
                 "Build models and dashboards that stakeholders actually use.",
                 "Communicate findings clearly to non-technical partners."],
        "req": ["3+ years in data science or analytics.",
                "Fluency in SQL and Python, and sound statistical reasoning."],
        "nice": ["Causal inference experience", "Domain expertise in fintech or health"],
        "salary": {"USD": (120000, 160000), "INR": (2000000, 3800000)},
    },
    {
        "title": "Data Engineer", "category": "Data & AI", "level": "mid",
        "summary": "build the data platform the whole company relies on.",
        "skills": ["Python", "SQL", "dbt", "Airflow", "Spark", "Snowflake"],
        "resp": ["Build and maintain reliable batch and streaming data pipelines.",
                 "Model the warehouse with dbt and guarantee data quality.",
                 "Partner with analysts and scientists to unlock datasets."],
        "req": ["3+ years in data engineering.",
                "Strong SQL/Python and experience with modern data stacks."],
        "nice": ["Streaming (Kafka/Flink) experience", "Data-contract practices"],
        "salary": {"USD": (125000, 165000), "INR": (2200000, 4000000)},
    },
    {
        "title": "Data Analyst", "category": "Data & AI", "level": "entry",
        "summary": "help teams across the company make sense of their numbers.",
        "skills": ["SQL", "Excel", "Tableau", "Python", "Storytelling"],
        "resp": ["Answer stakeholder questions with clear, trustworthy analysis.",
                 "Build and maintain dashboards and reporting.",
                 "Spot trends and surface insights proactively."],
        "req": ["1+ years in an analytics role or strong equivalent projects.",
                "Comfortable with SQL and at least one BI tool."],
        "nice": ["Python for analysis", "Experience with product analytics tools"],
        "salary": {"USD": (70000, 95000), "INR": (800000, 1500000)},
    },
    {
        "title": "Senior Product Designer", "category": "Design", "level": "senior",
        "summary": "shape the end-to-end experience of products people use every day.",
        "skills": ["Product Design", "Figma", "Prototyping", "User Research", "Design Systems"],
        "resp": ["Own design for major product areas from discovery to delivery.",
                 "Run research, craft flows, and prototype interactions.",
                 "Raise the craft bar and contribute to the design system."],
        "req": ["5+ years designing digital products with a strong portfolio.",
                "Fluency in Figma and modern prototyping."],
        "nice": ["Motion / interaction design skills", "Front-end literacy"],
        "salary": {"USD": (130000, 170000), "INR": (2400000, 4200000)},
    },
    {
        "title": "UX Researcher", "category": "Design", "level": "mid",
        "summary": "make sure we build the right thing by deeply understanding our users.",
        "skills": ["User Research", "Interviews", "Usability Testing", "Surveys", "Synthesis"],
        "resp": ["Plan and run qualitative and quantitative research.",
                 "Translate findings into crisp, actionable insight.",
                 "Champion the user across product and design."],
        "req": ["3+ years in UX/product research.",
                "Strong toolkit across generative and evaluative methods."],
        "nice": ["Experience in regulated domains", "Basic data analysis skills"],
        "salary": {"USD": (110000, 145000), "INR": (1800000, 3200000)},
    },
    {
        "title": "Product Manager", "category": "Product", "level": "senior",
        "summary": "own a product area end to end — strategy, discovery, delivery and impact.",
        "skills": ["Product Strategy", "Discovery", "Roadmapping", "Analytics", "Stakeholder Mgmt"],
        "resp": ["Set vision and strategy for your area and align stakeholders.",
                 "Run discovery, prioritize ruthlessly, and ship outcomes.",
                 "Define and track the metrics that matter."],
        "req": ["5+ years in product management shipping impactful products.",
                "Strong product sense, analytical rigor and communication."],
        "nice": ["Technical background", "0→1 product experience"],
        "salary": {"USD": (140000, 180000), "INR": (2800000, 5000000)},
    },
    {
        "title": "Associate Product Manager", "category": "Product", "level": "entry",
        "summary": "learn the craft of product management on a high-impact team.",
        "skills": ["Product Sense", "Analytics", "Communication", "SQL", "User Empathy"],
        "resp": ["Support discovery, specs and delivery for your squad.",
                 "Dig into data to inform decisions.",
                 "Coordinate across design and engineering."],
        "req": ["0–2 years experience; sharp thinking and strong communication.",
                "Curiosity, ownership, and comfort with ambiguity."],
        "nice": ["Internship in product/consulting", "Basic SQL"],
        "salary": {"USD": (85000, 115000), "INR": (1200000, 2000000)},
    },
    {
        "title": "Growth Marketing Manager", "category": "Marketing", "level": "mid",
        "summary": "drive sustainable, measurable growth across channels.",
        "skills": ["Performance Marketing", "SEO", "Analytics", "Lifecycle", "Experimentation"],
        "resp": ["Own acquisition and lifecycle experiments end to end.",
                 "Manage budgets and optimize channels against CAC/LTV.",
                 "Partner with product on activation and retention."],
        "req": ["4+ years in growth or performance marketing.",
                "Data-driven, comfortable across paid, SEO and lifecycle."],
        "nice": ["SQL / analytics fluency", "B2B SaaS experience"],
        "salary": {"USD": (100000, 135000), "INR": (1600000, 3000000)},
    },
    {
        "title": "Content Strategist", "category": "Marketing", "level": "mid",
        "summary": "build a content engine that earns trust and drives demand.",
        "skills": ["Content Strategy", "SEO", "Editing", "Storytelling", "Analytics"],
        "resp": ["Own the content roadmap and editorial standards.",
                 "Produce and commission high-quality, useful content.",
                 "Measure what works and double down."],
        "req": ["3+ years in content marketing or editorial.",
                "Excellent writing and a strategic, data-aware mindset."],
        "nice": ["Technical writing chops", "Design literacy"],
        "salary": {"USD": (85000, 115000), "INR": (1200000, 2400000)},
    },
    {
        "title": "Account Executive", "category": "Sales", "level": "mid",
        "summary": "own the full sales cycle and help customers succeed with our product.",
        "skills": ["B2B Sales", "Discovery", "Negotiation", "CRM", "Forecasting"],
        "resp": ["Manage pipeline from qualification to close.",
                 "Run compelling discovery and demos.",
                 "Partner with CS for smooth handoffs."],
        "req": ["3+ years in B2B/SaaS closing roles with quota attainment.",
                "Consultative, organized, and resilient."],
        "nice": ["Experience selling to technical buyers", "MEDDIC/SPICED familiarity"],
        "salary": {"USD": (90000, 130000), "INR": (1500000, 2800000)},
    },
    {
        "title": "Sales Development Representative", "category": "Sales", "level": "entry",
        "summary": "start your sales career generating pipeline for a fast-growing team.",
        "skills": ["Prospecting", "Outbound", "CRM", "Communication", "Research"],
        "resp": ["Research accounts and run thoughtful outbound.",
                 "Book qualified meetings for AEs.",
                 "Iterate on messaging with data."],
        "req": ["0–2 years experience; hungry, coachable, and articulate.",
                "Strong written and verbal communication."],
        "nice": ["Prior SDR/BDR internship", "Interest in tech"],
        "salary": {"USD": (60000, 85000), "INR": (700000, 1400000)},
    },
    {
        "title": "Customer Success Manager", "category": "Customer Support", "level": "mid",
        "summary": "make our customers wildly successful and turn them into advocates.",
        "skills": ["Customer Success", "Onboarding", "Account Mgmt", "Communication", "Analytics"],
        "resp": ["Own onboarding, adoption and renewals for your book.",
                 "Be the trusted advisor customers rely on.",
                 "Surface product feedback that shapes the roadmap."],
        "req": ["3+ years in CSM or account management in SaaS.",
                "Empathetic, organized, and commercially minded."],
        "nice": ["Technical product experience", "Data fluency"],
        "salary": {"USD": (85000, 120000), "INR": (1400000, 2600000)},
    },
    {
        "title": "Customer Support Specialist", "category": "Customer Support", "level": "entry",
        "summary": "be the friendly, expert first line of help for our customers.",
        "skills": ["Support", "Communication", "Troubleshooting", "Empathy", "Documentation"],
        "resp": ["Resolve customer issues with care and speed.",
                 "Write clear help content and escalate well.",
                 "Spot patterns and advocate for fixes."],
        "req": ["1+ years in a customer-facing support role.",
                "Excellent writing and a genuine love of helping people."],
        "nice": ["Experience with support tooling (Zendesk/Intercom)", "A second language"],
        "salary": {"USD": (55000, 75000), "INR": (600000, 1200000)},
    },
    {
        "title": "Operations Analyst", "category": "Operations", "level": "mid",
        "summary": "make the business run smoother with sharp analysis and better process.",
        "skills": ["Operations", "SQL", "Excel", "Process Design", "Analytics"],
        "resp": ["Analyze operational data and design better processes.",
                 "Build reporting that drives decisions.",
                 "Partner cross-functionally to remove friction."],
        "req": ["3+ years in operations, strategy or analytics.",
                "Strong analytical skills and SQL/Excel fluency."],
        "nice": ["Automation/scripting skills", "Marketplace experience"],
        "salary": {"USD": (85000, 115000), "INR": (1300000, 2400000)},
    },
    {
        "title": "People Operations Manager", "category": "Operations", "level": "senior",
        "summary": "build the people programs that make this a place great people never want to leave.",
        "skills": ["People Ops", "HR", "Onboarding", "Culture", "Compliance"],
        "resp": ["Own people processes across the employee lifecycle.",
                 "Improve onboarding, performance and engagement programs.",
                 "Keep us compliant and caring as we scale."],
        "req": ["5+ years in People Ops / HR at growing companies.",
                "Pragmatic, people-first, and detail-oriented."],
        "nice": ["Experience scaling teams 50→200", "HRIS implementation"],
        "salary": {"USD": (100000, 140000), "INR": (1800000, 3200000)},
    },
    {
        "title": "Financial Analyst", "category": "Finance", "level": "mid",
        "summary": "be the analytical engine behind smart financial decisions.",
        "skills": ["FP&A", "Modeling", "Excel", "SQL", "Forecasting"],
        "resp": ["Build and maintain financial models and forecasts.",
                 "Partner with leaders on budgets and business cases.",
                 "Turn numbers into clear recommendations."],
        "req": ["3+ years in FP&A, banking or corporate finance.",
                "Excellent modeling skills and business judgment."],
        "nice": ["SQL for self-serve analysis", "SaaS metrics expertise"],
        "salary": {"USD": (90000, 125000), "INR": (1400000, 2800000)},
    },
    {
        "title": "Brand & Visual Designer", "category": "Design", "level": "mid",
        "summary": "give our brand a distinctive, memorable voice across every surface.",
        "skills": ["Visual Design", "Branding", "Typography", "Figma", "Motion"],
        "resp": ["Own brand systems across web, product and campaigns.",
                 "Design memorable assets and guard visual consistency.",
                 "Collaborate with marketing and product design."],
        "req": ["4+ years in brand/visual design with a standout portfolio.",
                "Mastery of typography, layout and design tools."],
        "nice": ["Motion/After Effects", "Illustration"],
        "salary": {"USD": (100000, 135000), "INR": (1600000, 3000000)},
    },
    {
        "title": "Technical Product Manager", "category": "Product", "level": "senior",
        "summary": "own our platform and developer-facing products end to end.",
        "skills": ["Platform PM", "APIs", "System Design", "Analytics", "Developer Experience"],
        "resp": ["Set strategy for platform and API products.",
                 "Work deeply with engineering on technical trade-offs.",
                 "Obsess over developer experience and reliability."],
        "req": ["5+ years in product, with strong technical depth.",
                "Experience with APIs/platform and developer audiences."],
        "nice": ["Engineering background", "Open-source community experience"],
        "salary": {"USD": (150000, 195000), "INR": (3000000, 5500000)},
    },
    {
        "title": "SEO Specialist", "category": "Marketing", "level": "mid",
        "summary": "grow organic reach with technical rigor and great content.",
        "skills": ["SEO", "Technical SEO", "Content", "Analytics", "Link Building"],
        "resp": ["Own technical and content SEO strategy.",
                 "Run audits, fix issues, and grow rankings.",
                 "Report on organic growth and opportunities."],
        "req": ["3+ years in SEO with demonstrable results.",
                "Strong grasp of technical SEO and analytics."],
        "nice": ["Programmatic SEO experience", "Basic HTML/CSS"],
        "salary": {"USD": (80000, 110000), "INR": (1200000, 2400000)},
    },
]

# Pairings: (company_index, role_index, location_pool, employment_type_override, location_type)
# Curated for a realistic spread across categories, seniorities and geographies.
PAIRINGS = [
    (0, 0, "global", None, "remote"),     # Northwind — Sr Frontend
    (0, 4, "global", None, "hybrid"),     # Northwind — DevOps/SRE
    (1, 3, "global", None, "hybrid"),     # Lumen — Staff Engineer
    (1, 1, "global", None, "remote"),     # Lumen — Backend Node
    (2, 8, "global", None, "hybrid"),     # Cadence — Data Scientist
    (2, 12, "global", None, "onsite"),    # Cadence — UX Researcher
    (3, 5, "global", None, "remote"),     # Fernweh — Mobile RN
    (3, 16, "global", None, "remote"),    # Fernweh — Content Strategist
    (4, 1, "india", None, "hybrid"),      # Orbital Pay — Backend (India)
    (4, 23, "global", None, "remote"),    # Orbital Pay — Financial Analyst
    (5, 7, "global", None, "remote"),     # Verdant AI — ML Engineer
    (5, 10, "global", None, "remote"),    # Verdant AI — Data Analyst
    (6, 2, "india", None, "onsite"),      # Bharat Kirana — Junior Python Dev (Hyderabad)
    (6, 21, "india", None, "hybrid"),     # Bharat Kirana — Operations Analyst
    (7, 0, "global", None, "remote"),     # Tidal — Sr Frontend
    (7, 13, "global", None, "hybrid"),    # Tidal — Product Manager
    (8, 9, "global", None, "remote"),     # Meridian — Data Engineer
    (8, 25, "global", None, "remote"),    # Meridian — Technical PM
    (9, 11, "global", None, "remote"),    # Quill — Sr Product Designer
    (9, 26, "global", None, "remote"),    # Quill — SEO Specialist
    (10, 4, "global", None, "hybrid"),    # Solaris — DevOps/SRE
    (10, 21, "global", None, "hybrid"),   # Solaris — Operations Analyst
    (11, 24, "global", None, "remote"),   # Kettle — Brand & Visual Designer (role idx 24)
    (11, 14, "global", None, "remote"),   # Kettle — Associate PM
    (12, 23, "india", None, "hybrid"),    # Harbor — Financial Analyst (India)
    (12, 17, "global", None, "remote"),   # Harbor — Account Executive
    (13, 22, "global", None, "hybrid"),   # Peppermint — People Ops Manager
    (13, 19, "global", None, "remote"),   # Peppermint — Customer Success Manager
    (1, 6, "india", "full-time", "hybrid"),  # Lumen — QA Automation (India)
    (2, 20, "global", None, "remote"),    # Cadence — Support Specialist
    (5, 15, "global", None, "remote"),    # Verdant — Growth Marketing
    (0, 18, "india", None, "onsite"),     # Northwind — SDR (India)
]

# The three fraudulent demo postings (verified=False). These exist purely to
# demonstrate the trust & safety engine; they are heavily flagged at runtime.
SCAM_POSTINGS = [
    {
        "id": "job-scam-1",
        "title": "Work-From-Home Data Entry — Earn ₹5000/day (No Experience!)",
        "company": "Global Staffing Solutions",
        "companyDomain": None,
        "companyBlurb": "Immediate openings for online data entry operators across India.",
        "location": "Remote (India)",
        "locationType": "remote",
        "employmentType": "part-time",
        "experienceLevel": "entry",
        "category": "Operations",
        "salaryMin": 120000, "salaryMax": 150000, "salaryCurrency": "INR", "salaryPeriod": "month",
        "description": ("URGENT hiring! Simple online data entry job you can do from home in your free time. "
                        "No experience required and no interview needed — you are hired on the spot. "
                        "A small refundable registration fee of ₹1500 is required to activate your account and "
                        "send your starter kit. Limited slots available, so apply within 24 hours! "
                        "Guaranteed income every week."),
        "responsibilities": ["Type simple data from images into a form.",
                             "Submit daily targets to receive your daily payout."],
        "requirements": ["Own laptop and internet.",
                         "Pay the one-time refundable registration fee to get started."],
        "benefits": ["Work from home", "Daily payout", "Flexible hours"],
        "skills": ["Typing", "Data Entry"],
        "contactEmail": "globalstaffing.hr2026@gmail.com",
        "verified": False,
    },
    {
        "id": "job-scam-2",
        "title": "Remote Payment Processing Agent",
        "company": "Trans-Atlantic Logistics",
        "companyDomain": None,
        "companyBlurb": "International logistics firm seeking remote payment agents.",
        "location": "Remote (Global)",
        "locationType": "remote",
        "employmentType": "contract",
        "experienceLevel": "entry",
        "category": "Finance",
        "salaryMin": 4000, "salaryMax": 6000, "salaryCurrency": "USD", "salaryPeriod": "month",
        "description": ("Great opportunity to earn from home as a payment processing agent. You will receive "
                        "funds into your personal bank account, deposit the check we send you, keep 10% as your "
                        "commission, and wire the remaining money to our overseas suppliers via crypto. "
                        "We will need your bank account details and a copy of your passport to set up your profile. "
                        "Contact our hiring manager directly on WhatsApp to start immediately."),
        "responsibilities": ["Receive and forward payments on behalf of the company.",
                             "Deposit checks and wire the remaining funds to suppliers."],
        "requirements": ["Active personal bank account.",
                         "Share bank account details and passport copy to onboard."],
        "benefits": ["Weekly commission", "Work from anywhere"],
        "skills": ["Banking", "Coordination"],
        "contactEmail": "hr.transatlantic@gmail.com",
        "verified": False,
    },
    {
        "id": "job-scam-3",
        "title": "Marketing Assistant — Immediate Start!!!",
        "company": "BrightFuture Media",
        "companyDomain": "brightfuture-media.co",
        "companyBlurb": "Fast-growing media agency hiring marketing assistants now.",
        "location": "Remote (Global)",
        "locationType": "remote",
        "employmentType": "full-time",
        "experienceLevel": "entry",
        "category": "Marketing",
        "salaryMin": 900, "salaryMax": 1200, "salaryCurrency": "USD", "salaryPeriod": "hour",
        "description": ("Congratulations, you are pre-selected! Earn $1000 per day from home, part-time, with "
                        "no experience. There is no interview — respond ASAP to secure your position before "
                        "slots run out. To confirm your onboarding, purchase the training package first and "
                        "message us on Telegram for next steps."),
        "responsibilities": ["Like and share social media posts.",
                             "Complete simple daily marketing tasks for instant payment."],
        "requirements": ["Smartphone and internet.",
                         "Purchase the training package to unlock higher-paying tasks."],
        "benefits": ["Earn from home", "Instant payment", "No experience needed"],
        "skills": ["Social Media"],
        "contactEmail": "careers@brightfuturemedia-hr.info",
        "verified": False,
    },
]


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return re.sub(r"-{2,}", "-", s)


def build() -> list[dict]:
    jobs: list[dict] = []
    used_slugs: set[str] = set()

    for i, (ci, ri, pool, emp_override, loc_type) in enumerate(PAIRINGS):
        company = COMPANIES[ci]
        role = ROLES[ri]
        locs = INDIA_LOCS if pool == "india" else GLOBAL_LOCS
        location = locs[(i * 3 + ci) % len(locs)]
        currency = "INR" if pool == "india" else "USD"
        smin, smax = role["salary"][currency]
        # Slight deterministic variation in salary band.
        bump = ((i * 137) % 7) * (1000 if currency == "USD" else 20000)
        smin += bump
        smax += bump
        emp = emp_override or ("internship" if role["level"] == "internship" else "full-time")
        posted_offset = (i * 2 + ci) % 30  # 0..29 days ago
        posted = (BASE_DATE - dt.timedelta(days=posted_offset)).isoformat()

        base_slug = slugify(f'{role["title"]}-at-{company["name"]}')
        slug = base_slug
        n = 2
        while slug in used_slugs:
            slug = f"{base_slug}-{n}"
            n += 1
        used_slugs.add(slug)

        benefits = [BENEFITS_POOL[(i + k) % len(BENEFITS_POOL)] for k in range(5)]

        description = (
            f'{company["name"]} is hiring a {role["title"]}. {company["blurb"]} '
            f'As our {role["title"]}, you will {role["summary"]} '
            f'This is a {emp.replace("-", " ")}, {loc_type} role based in {location}. '
            f"We care deeply about craft, ownership, and doing right by our users."
        )

        jobs.append({
            "id": f"job-{i + 1:03d}",
            "slug": slug,
            "title": role["title"],
            "company": company["name"],
            "companyDomain": company["domain"],
            "companyBlurb": company["blurb"],
            "location": location,
            "locationType": loc_type,
            "employmentType": emp,
            "experienceLevel": role["level"],
            "category": role["category"],
            "salaryMin": smin,
            "salaryMax": smax,
            "salaryCurrency": currency,
            "salaryPeriod": "year",
            "postedAt": posted,
            "description": description,
            "responsibilities": role["resp"],
            "requirements": role["req"],
            "niceToHave": role.get("nice", []),
            "benefits": benefits,
            "skills": role["skills"],
            "applyUrl": None,
            "contactEmail": f'talent@{company["domain"]}',
            "verified": True,
            "featured": i in (0, 4, 10, 12, 18),
        })

    # Append scam demos with slug + postedAt.
    for j, sp in enumerate(SCAM_POSTINGS):
        sp = dict(sp)
        sp["slug"] = slugify(f'{sp["title"]}-at-{sp["company"]}')
        sp["postedAt"] = (BASE_DATE - dt.timedelta(days=j)).isoformat()
        sp.setdefault("niceToHave", [])
        sp.setdefault("featured", False)
        jobs.append(sp)

    # Drop keys whose value is None so the JSON contains no nulls — this keeps
    # the TypeScript types clean (optional string fields, never `string | null`).
    return [{k: v for k, v in job.items() if v is not None} for job in jobs]


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate SafeHire seed jobs.")
    parser.add_argument("--check", action="store_true",
                        help="Verify the committed data/jobs.json matches freshly generated output.")
    args = parser.parse_args()

    jobs = build()
    payload = json.dumps(jobs, indent=2, ensure_ascii=False) + "\n"

    if args.check:
        if not DATA.exists():
            print("ERROR: src/data/jobs.json does not exist.", file=sys.stderr)
            return 1
        current = DATA.read_text(encoding="utf-8")
        if current != payload:
            print("ERROR: src/data/jobs.json is out of date. Run: python scripts/generate_jobs.py",
                  file=sys.stderr)
            return 1
        print(f"OK: data/jobs.json is up to date ({len(jobs)} jobs).")
        return 0

    DATA.parent.mkdir(parents=True, exist_ok=True)
    DATA.write_text(payload, encoding="utf-8")
    print(f"Wrote {len(jobs)} jobs to {DATA.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
