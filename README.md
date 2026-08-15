<div align="center">

# 🛡️ SafeHire

### A job board that scans every posting for scams, so you can apply with confidence.

A modern, full-stack job board with a **trust & safety engine built into its core**. Every listing is automatically scored against 12+ documented recruitment-fraud signals, given a plain-English risk verdict, and made reportable in one tap. 35 seeded roles, a Python data pipeline that guards the data in CI, and 13 unit tests on the detection engine.

[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2f27ce)](.github/workflows/ci-cd.yml)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](https://www.typescriptlang.org)
[![Tests](https://img.shields.io/badge/tests-13%20passing-brightgreen)](scripts/test_scam.py)
[![Vercel](https://img.shields.io/badge/Vercel-live-black)](https://safehire-chi.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

</div>

---

## Live links

| Resource | URL |
| --- | --- |
| **Live demo** | https://safehire-chi.vercel.app |
| **GitHub repository** | https://github.com/16PHANI/safehire |
| **Documentation** | [https://safehire-chi.vercel.app/docs](https://safehire-chi.vercel.app/docs) (also [`DOCUMENTATION.md`](DOCUMENTATION.md) in this repo) |

---

## Why SafeHire?

Job scams cost people **hundreds of millions of dollars a year**. Fake recruiters ask for "registration fees", bank details, or ID documents, and most job boards leave applicants to spot the danger on their own.

SafeHire is different. It is a complete job board (search, filters, detail pages, saved jobs, employer posting) with a transparent scam-detection layer wired into every screen. The guiding principle is simple: **the most valuable feature a job board can offer is protecting the person on the other side of the screen.**

If a recruiter ever asks you for money, SafeHire's answer is unambiguous: **do not pay, report it.**

---

## Features

| Area | What it does |
| --- | --- |
| **Discovery** | Instant keyword search (deep-linkable via `?q=`), faceted filters (category, work style, employment type, experience, salary) with live counts, sort by relevance, newest, or salary, removable filter chips, and empty states. |
| **Job pages** | Statically generated detail pages, full role content, related roles, a working apply action, and JSON-LD `JobPosting` schema for SEO. |
| **Trust & Safety** | Automatic scam scanning of every posting, explainable risk badges (Verified, Caution, High risk), a detailed scan panel that cites the exact evidence, a high-risk warning with apply disabled, one-tap **Report a job**, and a dedicated **Safety center**. |
| **Employers** | A **Post a job** form that runs the scam scan **live as you type** and blocks fraudulent postings at the source. |
| **Personal** | Save and bookmark jobs (persisted on-device) and a saved-jobs page with a live count in the navbar. |
| **Polish** | Dark and light mode, fully responsive, keyboard accessible, `prefers-reduced-motion` support, purposeful motion, security headers, sitemap, and robots. |

Full, feature-by-feature documentation lives at `/docs` in the running app and in [`DOCUMENTATION.md`](DOCUMENTATION.md).

---

## The scam-detection engine

The heart of the product is a **transparent, rule-based classifier**, not a black box.

- **`src/lib/scam.ts`** scores each posting against documented red flags (grounded in US FTC, LinkedIn, and Indeed safety guidance) across **7 categories**: `payment`, `financial-data`, `identity`, `contact`, `compensation`, `urgency`, `process`.
- It adds **structural checks**: free-email contact domains, company/contact domain mismatches, and salary outliers.
- Every hit returns **the exact snippet that triggered it** and a plain-language reason, so the user learns *why* a posting is risky, not just that it is.

| Verdict | Score | Meaning |
| --- | --- | --- |
| 🟢 **Verified** | under 22 | No common scam signals. |
| 🟡 **Caution** | 22 to 54 | Verify before applying. |
| 🔴 **High risk** | 55 and up, or 2+ serious signals | Likely a scam. Do not pay or share details. |

The **same logic is mirrored in Python** (`scripts/scam_scan.py`) and runs in CI, so the app and the data pipeline always agree.

---

## Tech stack

- **Framework:** [Next.js 15](https://nextjs.org) (App Router), React 19, TypeScript (strict).
- **Styling:** Tailwind CSS with an HSL design-token system, dark mode via `next-themes`.
- **UI:** shadcn-style primitives on [Radix UI](https://www.radix-ui.com), [Framer Motion](https://www.framer.com/motion/), [Lucide](https://lucide.dev) icons, Geist and Sora fonts.
- **Validation:** [Zod](https://zod.dev).
- **Data pipeline and CI gate:** Python 3.12.
- **CI/CD:** GitHub Actions and Vercel.

---

## Project structure

```
safehire/
├── .github/workflows/ci-cd.yml   # CI (tests, python gate, typecheck, lint, build) + optional CD
├── scripts/                      # Python data pipeline + tests
│   ├── generate_jobs.py          #   deterministically builds the dataset
│   ├── scam_scan.py              #   Python port of the detector (with a CLI)
│   ├── validate_jobs.py          #   CI quality gate (schema + safety invariants)
│   └── test_scam.py              #   13 unit tests (engine + dataset invariants)
├── src/
│   ├── app/                      # App Router: pages + API routes
│   │   ├── page.tsx              #   home (hero + live job board)
│   │   ├── jobs/[slug]/          #   job detail (SSG + JSON-LD)
│   │   ├── safety/               #   Trust & Safety center
│   │   ├── post/                 #   Post a job (live scam scan)
│   │   ├── saved/, docs/, about/
│   │   └── api/                  #   /api/jobs, /api/scam-check, /api/report
│   ├── components/               # UI primitives + feature components
│   ├── data/jobs.json            # generated seed dataset (committed)
│   └── lib/                      # scam engine, data access, types, utils
├── next.config.mjs, tailwind.config.ts, tsconfig.json
└── package.json
```

---

## Getting started

**Prerequisites:** Node.js 18.18 or newer (20+ recommended), [pnpm](https://pnpm.io) 9, and Python 3.12 (only needed to regenerate or validate the data).

```bash
# 1. Install dependencies
pnpm install

# 2. Start the dev server
pnpm dev
```

Then open the URL your terminal prints, usually **http://localhost:3000** (Next.js picks the next free port, for example 3001, if 3000 is already in use).

### All scripts

```bash
pnpm dev            # start the dev server
pnpm build          # production build
pnpm start          # serve the production build
pnpm lint           # ESLint
pnpm typecheck      # TypeScript (tsc --noEmit)
pnpm test           # unit tests for the scam engine + dataset (Python)
pnpm data:validate  # validate the dataset + safety invariants (Python)
pnpm data:generate  # regenerate src/data/jobs.json (Python)
```

---

## Testing and verification

SafeHire is guarded by five independent gates, the same ones CI runs on every push:

```bash
python scripts/test_scam.py       # 1. 13 unit tests (scam engine + dataset invariants)
pnpm typecheck                    # 2. strict types, no errors
pnpm lint                         # 3. no lint errors
python scripts/validate_jobs.py   # 4. schema + every verified job is "clear"
                                  #    and every fraud demo is caught as "high-risk"
pnpm build                        # 5. clean production build (all pages prerender)
```

The scam engine is the one piece of safety-critical logic, so it has a dedicated unit suite (`scripts/test_scam.py`) covering each signal, the scoring thresholds, evidence extraction, and dataset invariants.

Try the detector from the command line:

```bash
python scripts/scam_scan.py "Pay a registration fee to start. Send your bank details on WhatsApp."
# -> level: high-risk, score: 100, with explained signals
```

Or against the running API:

```bash
curl -X POST http://localhost:3000/api/scam-check \
  -H "content-type: application/json" \
  -d '{"description":"Earn $500/day from home, no experience, pay a small fee first."}'
```

---

## Deployment

SafeHire ships to Vercel. Two paths are supported.

### Recommended: Vercel Git integration

Import the repo at [vercel.com/new](https://vercel.com/new). Vercel auto-detects Next.js and deploys on every push to `main`, with zero tokens to manage. GitHub Actions still runs the full CI (tests, typecheck, lint, build) on every push.

### Optional: deploy from the GitHub Actions pipeline

The workflow already contains a deploy job that ships to Vercel with the Vercel CLI. It is opt-in, so CI stays green by default. To turn it on:

1. Link the project and read its IDs:
   ```bash
   npm i -g vercel
   vercel link
   cat .vercel/project.json   # copy "orgId" and "projectId"
   ```
2. Create a token at Vercel, Account Settings, Tokens.
3. Add three repository **secrets** (Repo, Settings, Secrets and variables, Actions): `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
4. Add one repository **variable** (same page, Variables tab): `DEPLOY_VIA_ACTIONS` = `true`.

Full push-and-deploy commands are in [`SUBMISSION.md`](SUBMISSION.md).

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical URL for metadata, Open Graph, sitemap, and robots. Falls back to `VERCEL_URL`, then `localhost`. |

See [`.env.example`](.env.example). The app ships with **no secrets**: no database, no API keys, no third-party services. That is a deliberate choice, and it is why every deploy is fast and reliable.

---

## Design and engineering decisions

The reasoning behind the architecture (a rule engine instead of an LLM, a static dataset for reliability, mirroring the detector in Python, and what I would change at scale) is written up in [`DECISIONS.md`](DECISIONS.md).

---

## Notes

SafeHire is a portfolio project. All companies and postings are **fictional**. The three intentionally fraudulent demo listings exist only to show the detection engine catching them in real time.

## License

[MIT](LICENSE) © Boyinapalli Phani Shankar
