# SafeHire — Feature Documentation

This document describes **every feature** in the SafeHire job board, how it works, and where it lives in the codebase. A live, browsable version is available at **`/docs`** in the running app.

- [1. Job discovery](#1-job-discovery)
- [2. Job detail pages](#2-job-detail-pages)
- [3. Trust & Safety — scam detection (flagship)](#3-trust--safety--scam-detection-flagship)
- [4. Report a job](#4-report-a-job)
- [5. Safety center](#5-safety-center)
- [6. Post a job (live scanning)](#6-post-a-job-live-scanning)
- [7. Saved jobs](#7-saved-jobs)
- [8. Theming & dark mode](#8-theming--dark-mode)
- [9. Accessibility](#9-accessibility)
- [10. Performance & SEO](#10-performance--seo)
- [11. API reference](#11-api-reference)
- [12. Data model & pipeline](#12-data-model--pipeline)
- [13. Architecture](#13-architecture)

---

## 1. Job discovery

The home page (`src/app/page.tsx`) hosts the full board (`src/components/board/job-board.tsx`).

### Search
- Case-insensitive keyword search across **title, company, skills, category, location and description**.
- **Relevance ranking**: title matches weigh highest, then company, then skills, then any body match (`matchScore` in `src/lib/jobs.ts`).
- **Deep-linkable**: `/?q=python` pre-loads the query. The hero search and navbar route here; the board is re-keyed on the query so navigation applies cleanly.

### Filters (faceted, with live counts)
| Filter | Values |
| --- | --- |
| Category | Engineering, Design, Product, Data & AI, Marketing, Sales, Customer Support, Operations, Finance |
| Work style | Remote, Hybrid, On-site |
| Employment type | Full-time, Part-time, Contract, Internship, Temporary |
| Experience | Internship, Entry, Mid, Senior, Lead/Staff |
| Minimum salary | Any, $60k+, $100k+, $150k+, $200k+ (normalized across currencies) |

Two **safety toggles**: *Verified employers only* and *Hide flagged jobs*.

### Sort
Relevance · Newest · Salary (high→low) · Salary (low→high). Salaries are normalized to an annual, single-currency figure (`annualUsdish`) for fair sorting.

### UX details
- Every active filter shows as a **removable chip**; **Clear all** resets everything.
- Result count (“12 roles · filtered from 35”).
- **Empty state** with a reset action when nothing matches.
- Desktop: sticky sidebar of filters. Mobile: a **Filters** dialog with an active-filter count badge.

---

## 2. Job detail pages

`src/app/jobs/[slug]/page.tsx` — **statically generated** (`generateStaticParams`) for every posting.

- Company avatar, title, company + domain, location/work-style, employment type, posted-time, salary.
- Sections: **About the role**, **What you’ll do**, **What we’re looking for**, **Nice to have**, **Benefits & perks**, **Skills**.
- **Trust & safety scan** panel in the sidebar (see §3) + a company card.
- **Apply** action (opens `applyUrl` or a pre-filled `mailto:` to the employer). For **high-risk** postings, Apply is disabled and replaced with a prominent scam warning + **Report scam** button.
- **Related roles** by shared category/experience/skills.
- **JSON-LD `JobPosting`** structured data is emitted for verified, non-flagged roles (great for SEO; scam demos are intentionally excluded).
- Per-page `generateMetadata` for title/description.

---

## 3. Trust & Safety — scam detection (flagship)

**Engine:** `src/lib/scam.ts` (TypeScript, isomorphic) · mirrored in `scripts/scam_scan.py` (Python).

### How it scores
Each posting’s text (title, company, description, responsibilities, requirements, benefits, contact email) is run through a set of **weighted rules**. Severity weights: `low = 8`, `medium = 18`, `high = 34`. Scores are capped at 100.

- **2+ high-severity hits** ⇒ score floored to 70 (definitively risky).
- **Verified employers** with zero high hits get a small trust reduction (−16) to suppress noise.

### Signal categories & example rules
| Category | Detects |
| --- | --- |
| `payment` | Registration/training/onboarding fees, “pay to start”, fake-check / overpayment schemes |
| `financial-data` | Bank/card/UPI/CVV, gift cards, crypto/wallet requests |
| `identity` | SSN, Aadhaar, PAN, passport scans requested during screening |
| `contact` | Push to WhatsApp/Telegram/Signal; free-email contact; **company/contact domain mismatch** |
| `compensation` | Unrealistic pay for no experience; guaranteed income; salary outliers vs. experience level |
| `urgency` | “Apply within 2 hours”, limited slots, respond-ASAP pressure |
| `process` | No interview / instant offer; known scam roles (reshipping, money-transfer agent, mystery shopper) |

### Verdicts
| Level | Score | Badge |
| --- | --- | --- |
| `clear` | `< 22` | 🟢 Verified · Safe to apply |
| `caution` | `22–54` | 🟡 Verify before applying |
| `high-risk` | `≥ 55` | 🔴 High risk · Likely scam |

### Explainability
The scan is **transparent**. `ScamAnalysis` (`src/components/scam-analysis.tsx`) renders:
- the numeric score + a colored meter,
- each triggered signal with a **plain-language explanation**, and
- the **exact snippet(s)** from the posting that fired the rule.

Risk badges (`src/components/risk-badge.tsx`) appear on **every card and detail page**.

---

## 4. Report a job

`src/components/report-dialog.tsx` → posts to `src/app/api/report/route.ts`.

- Accessible Radix dialog with a reason selector, optional details, and optional email.
- Submissions are **Zod-validated** server-side and logged (visible in Vercel function logs); the handler is where you’d persist to a DB / notify the team in production.
- Includes an **“Email support instead”** fallback (`mailto:`) and a success confirmation state.
- Reachable from every job (and prominently on high-risk postings).

> This directly implements the core idea: **if a recruiter asks for money, don’t pay — report it.**

---

## 5. Safety center

`src/app/safety/page.tsx` — the education hub.

- **What SafeHire will never do** (never charge you, never ask for financial details, never rush you, always on-record).
- **How to spot a job scam** — an 8-point red-flag grid grounded in FTC / LinkedIn / Indeed guidance.
- **How our detector works** — a transparent explanation with a live, highlighted example.
- **Do / Don’t** checklists.
- **Report** section (`#report`) with clear next steps.

The educational content is sourced from `SAFETY_PROMISES` and `RED_FLAGS` in `src/lib/scam.ts`, so the app and docs stay in sync.

---

## 6. Post a job (live scanning)

`src/app/post/page.tsx` + `src/components/post-job-form.tsx`.

- A full employer posting form (role basics, classification, salary, details).
- As you type, the **same detection engine** scans the draft and renders exactly what applicants would see (`ScamAnalysis` in “live preview” mode).
- On submit, postings that trigger **high-risk** are **blocked**; clean postings pass the safety check. This stops fraud **at the source**.

---

## 7. Saved jobs

`src/components/saved-jobs.tsx` (context) · `src/components/save-button.tsx` · `src/app/saved/page.tsx`.

- Bookmark any role; saved IDs persist in `localStorage`.
- A **context provider** keeps the navbar badge count in sync everywhere.
- The saved page lists your shortlist with a **Clear all** action and a friendly empty state.

---

## 8. Theming & dark mode

- HSL **design tokens** in `src/app/globals.css` for light and dark, wired into Tailwind (`tailwind.config.ts`).
- `next-themes` toggle (`src/components/theme-toggle.tsx`) with no hydration flash.
- Palette: an indigo primary (`#2f27ce`) with a vivid accent (`#433bff`), plus semantic success/warning/danger used by the risk system.

---

## 9. Accessibility

- Keyboard-navigable throughout; visible focus rings; **skip-to-content** link.
- ARIA labels on icon buttons, `aria-pressed` on toggles, semantic landmarks.
- Full **`prefers-reduced-motion`** support (all animation disabled).
- Sufficient color contrast in both themes.

---

## 10. Performance & SEO

- **Static generation** for the home board data and all job pages.
- `next/font` (Geist + Sora) — no layout shift, no external requests.
- Animations use only `transform`/`opacity`; `backdrop-blur` limited to fixed layers.
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) in `next.config.mjs`.
- `sitemap.xml`, `robots.txt`, per-page metadata, Open Graph, and JSON-LD `JobPosting`.

---

## 11. API reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/jobs?q=&verified=` | All postings (with risk assessments), optionally filtered. |
| `POST` | `/api/scam-check` | Score arbitrary posting fields; returns the full assessment. |
| `GET` | `/api/scam-check?q=text` | Quick scan of a text string. |
| `POST` | `/api/report` | Submit a validated trust & safety report. |

Example:
```bash
curl -X POST http://localhost:3000/api/scam-check \
  -H "content-type: application/json" \
  -d '{"title":"Data entry","description":"Pay a registration fee. Send bank details."}'
```

---

## 12. Data model & pipeline

- **Type:** `Job` in `src/lib/types.ts`.
- **Dataset:** `src/data/jobs.json` — **generated** and committed.
- **Pipeline (Python 3.12):**
  - `scripts/generate_jobs.py` — deterministically composes ~32 realistic verified postings from curated companies/roles/locations, plus 3 fraud demos. `--check` verifies the committed file is in sync.
  - `scripts/scam_scan.py` — Python port of the detector (importable + CLI).
  - `scripts/validate_jobs.py` — **CI gate**: schema validation, uniqueness, salary sanity, and safety invariants (every verified job is `clear`; every fraud demo is `high-risk`).

---

## 13. Architecture

```
Browser ──► Next.js App Router (RSC + client components)
                │
                ├─ src/data/jobs.json  (build-time import, no runtime DB)
                ├─ src/lib/scam.ts     (isomorphic detection engine)
                └─ /api/*              (route handlers: jobs, scam-check, report)

CI/CD:  GitHub Actions ─► [pnpm install → python validate → typecheck → lint → build] ─► Vercel deploy
```

Design choices that matter:
- **No runtime database** — the dataset is a static import, so every deploy is fast and every link is reliable (broken links = instant rejection for this assignment).
- **One engine, three homes** — the detector runs server-side (SSG), client-side (live preview), and in Python (CI), guaranteeing consistent behavior.
