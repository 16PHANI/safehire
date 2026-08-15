<div align="center">

# 🛡️ SafeHire

### The job board that scans every posting for scams — so you can apply with confidence.

A modern, full-stack job board with a **trust & safety engine built into its core**. Every listing is automatically scored against 12+ documented recruitment-fraud signals, given a plain-English risk verdict, and made reportable in one tap.

[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2f27ce)](.github/workflows/ci-cd.yml)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](https://www.typescriptlang.org)
[![Deployed on Vercel](https://img.shields.io/badge/Vercel-live-black)](https://vercel.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

</div>

---

## Live links

| Resource | URL |
| --- | --- |
| **Live demo (Vercel)** | `https://<your-project>.vercel.app` |
| **GitHub repository** | `https://github.com/<your-username>/safehire` |
| **Documentation** | In-app at `/docs` · plus [`DOCUMENTATION.md`](DOCUMENTATION.md) |

> Replace the placeholders above once you deploy (see [Deployment](#-deployment)).

---

## Why SafeHire?

Job scams cost people **hundreds of millions of dollars a year**. Fake recruiters ask for “registration fees”, bank details, or ID documents — and most job boards leave applicants to spot the danger alone.

SafeHire is different. It’s a complete job board — search, filters, detail pages, saved jobs, employer posting — with a transparent scam-detection layer wired into every screen. The guiding principle: **the most valuable feature a job board can offer is protecting the person on the other side of the screen.**

If a recruiter ever asks you for money, SafeHire’s answer is unambiguous: **don’t pay — report it.**

---

## Features

| Area | Features |
| --- | --- |
| **Discovery** | Instant keyword search (deep-linkable via `?q=`), faceted filters (category, work style, employment type, experience, salary) with live counts, sort by relevance/newest/salary, removable filter chips, empty states |
| **Job pages** | Statically generated detail pages, full role content, related roles, working apply action, JSON-LD `JobPosting` schema for SEO |
| **🛡️ Trust & Safety** | Automatic scam scanning of every posting, explainable risk badges (Verified / Caution / High-risk), a detailed scan panel citing the exact evidence, high-risk warning + disabled apply, one-tap **Report a job**, a dedicated **Safety center** |
| **Employers** | **Post a job** form that runs the scam scan **live as you type** and blocks fraudulent postings at the source |
| **Personal** | Save/bookmark jobs (persisted on-device), a saved-jobs page with live navbar count |
| **Polish** | Dark/light mode, fully responsive, keyboard-accessible, `prefers-reduced-motion` support, custom motion, security headers, sitemap & robots |

Full, feature-by-feature documentation lives in [`DOCUMENTATION.md`](DOCUMENTATION.md) and at `/docs` in the running app.

---

## The scam-detection engine

The heart of the product is a **transparent, rule-based classifier** — not a black box.

- **`src/lib/scam.ts`** scores each posting against documented red flags (grounded in US FTC, LinkedIn and Indeed safety guidance) across **7 categories**:
  `payment` · `financial-data` · `identity` · `contact` · `compensation` · `urgency` · `process`
- Plus **structural checks**: free-email contact domains, company/contact domain mismatches, and salary outliers.
- Every hit returns **the exact snippet that triggered it** and a plain-language reason.

| Verdict | Score | Meaning |
| --- | --- | --- |
| 🟢 **Verified · Safe** | `< 22` | No common scam signals |
| 🟡 **Caution** | `22–54` | Verify before applying |
| 🔴 **High risk** | `≥ 55` or 2+ serious signals | Likely a scam — do not pay or share details |

The **same logic is mirrored in Python** (`scripts/scam_scan.py`) and runs in CI to guarantee the seed dataset stays clean.

---

## Tech stack

- **Framework:** [Next.js 15](https://nextjs.org) (App Router) · React 19 · TypeScript (strict)
- **Styling:** Tailwind CSS with an HSL design-token system · dark mode via `next-themes`
- **UI:** shadcn-style primitives on [Radix UI](https://www.radix-ui.com) · [Framer Motion](https://www.framer.com/motion/) · [Lucide](https://lucide.dev) icons · Geist & Sora fonts
- **Validation:** [Zod](https://zod.dev)
- **Data pipeline & CI gate:** Python 3.12
- **CI/CD:** GitHub Actions → **Vercel**

---

## Project structure

```
safehire/
├── .github/workflows/ci-cd.yml   # CI (lint, typecheck, python gate, build) + CD (Vercel)
├── scripts/                      # Python data pipeline + tests
│   ├── generate_jobs.py          #   deterministically builds the dataset
│   ├── scam_scan.py              #   Python port of the detector (+ CLI)
│   ├── validate_jobs.py          #   CI quality gate (schema + safety invariants)
│   └── test_scam.py              #   unit tests (scam engine + dataset invariants)
├── src/
│   ├── app/                      # App Router: pages + API routes
│   │   ├── page.tsx              #   home (hero + live job board)
│   │   ├── jobs/[slug]/          #   job detail (SSG + JSON-LD)
│   │   ├── safety/               #   Trust & Safety center
│   │   ├── post/                 #   Post a job (live scam scan)
│   │   ├── saved/ · docs/ · about/
│   │   └── api/                  #   /api/jobs · /api/scam-check · /api/report
│   ├── components/               # UI primitives + feature components
│   ├── data/jobs.json            # generated seed dataset (committed)
│   └── lib/                      # scam engine, data access, types, utils
├── next.config.mjs · tailwind.config.ts · tsconfig.json
└── package.json
```

---

## Getting started

**Prerequisites:** Node.js ≥ 18.18 (20 recommended), [pnpm](https://pnpm.io) 9, and Python 3.12 (only needed to regenerate/validate data).

```bash
# 1. Install dependencies
pnpm install

# 2. Start the dev server
pnpm dev
```

Open **http://localhost:3000**.

### All scripts

```bash
pnpm dev            # start the dev server
pnpm build          # production build
pnpm start          # serve the production build
pnpm lint           # ESLint
pnpm typecheck      # TypeScript (tsc --noEmit)
pnpm test           # unit tests — scam engine + dataset (Python)
pnpm data:validate  # Python: validate the dataset + safety invariants
pnpm data:generate  # Python: regenerate src/data/jobs.json
```

---

## Testing & verification

SafeHire is guarded by five independent gates — the same ones CI runs:

```bash
python scripts/test_scam.py       # 1. 13 unit tests — scam engine + dataset invariants
pnpm typecheck                    # 2. strict types, no errors
pnpm lint                         # 3. no lint errors
python scripts/validate_jobs.py   # 4. dataset schema + every verified job is
                                  #    "clear" and every fraud demo is "high-risk"
pnpm build                        # 5. clean production build (all pages prerender)
```

The scam engine — the one piece of safety-critical logic — has a dedicated unit
suite (`scripts/test_scam.py`) covering each signal, the scoring thresholds,
evidence extraction, and dataset invariants.

Try the detector from the command line:

```bash
python scripts/scam_scan.py "Pay a registration fee to start. Send your bank details on WhatsApp."
# -> level: high-risk, score: 100, with explained signals
```

Or via the running API:

```bash
curl -X POST http://localhost:3000/api/scam-check \
  -H "content-type: application/json" \
  -d '{"description":"Earn $500/day from home, no experience, pay a small fee first."}'
```

---

## Deployment

The assignment’s intended path is **deploy via the CI/CD pipeline**. `.github/workflows/ci-cd.yml` builds & tests on every push/PR, then deploys to Vercel production when `main` passes.

### One-time setup

1. **Create the Vercel project** (once), then grab the IDs:
   ```bash
   npm i -g vercel
   vercel link          # links this folder to a Vercel project
   cat .vercel/project.json   # shows "orgId" and "projectId"
   ```
2. **Create a Vercel token:** Vercel → Account Settings → Tokens.
3. **Add three GitHub repository secrets** (Repo → Settings → Secrets and variables → Actions → *Secrets*):
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`
4. **Enable the deploy job**: add a repository *variable* (same page → *Variables* tab) `DEPLOY_VIA_ACTIONS` = `true`. (The deploy job is opt-in so CI stays green when you use the Git integration instead.)

Now every push to `main` runs CI and, on success, deploys to production automatically.

### Alternative: Vercel Git integration (zero-config)

Prefer not to manage tokens? Import the GitHub repo at **vercel.com/new** — Vercel auto-detects Next.js and deploys on every push. (The `deploy` job in the workflow simply becomes redundant; CI still runs.)

> Step-by-step commands for pushing to GitHub and deploying are in [`SUBMISSION.md`](SUBMISSION.md).

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional | Canonical URL for metadata, Open Graph, sitemap & robots. Falls back to `VERCEL_URL`, then `localhost`. |

See [`.env.example`](.env.example).

---

## Design & engineering decisions

The *why* behind the architecture — the rule engine vs. an LLM, the static
dataset, mirroring the detector in Python, and what I'd change at scale — is
written up in [`DECISIONS.md`](DECISIONS.md).

## Notes

SafeHire is a portfolio project. All companies and postings are **fictional**; the three intentionally-fraudulent demo listings exist only to demonstrate the detection engine in action.

## License

[MIT](LICENSE) © Boyinapalli Phani Shankar
