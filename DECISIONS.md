# Engineering decisions & trade-offs

A short record of the choices that shaped SafeHire — the *why*, the alternatives I weighed, and what I'd revisit at scale. (Kept deliberately honest; a job board is simple, the interesting decisions are around trust & safety and reliability.)

---

### 1. A trust & safety layer as the core feature — not a filter

**Decision:** Build scam detection into every screen and make it the product's identity.
**Why:** Job scams cost people hundreds of millions a year, and most boards leave applicants to fend for themselves. It's the highest-leverage, most human feature a job board can add, and it demonstrates product judgment rather than just CRUD.
**Trade-off:** More surface area than a plain board — but that surface *is* the point.

### 2. A transparent rule engine — not an LLM classifier

**Decision:** Detect fraud with an explicit, weighted rule set (`src/lib/scam.ts`).
**Why:** Three reasons. (a) **Explainability** — I can show the user the exact phrase that triggered a flag and *why* it matters, which teaches them to spot scams themselves. (b) **Determinism** — same input, same output, testable in CI, no latency or cost. (c) **No hallucinations** on a safety-critical decision.
**Alternative considered:** An LLM/embedding classifier. Better recall on novel phrasing, but opaque, non-deterministic, and slower.
**At scale:** I'd keep the rule engine as a fast, explainable first pass and add an ML model as a second signal, with the rules as guardrails.

### 3. One engine, three runtimes

**Decision:** Write the detector once in TypeScript and mirror it in Python (`scripts/scam_scan.py`).
**Why:** The TS version runs server-side (SSG), client-side (live "Post a job" preview), and the Python port powers the data pipeline and CI gate — so the dataset can be validated with the *same* logic that ships to users.
**Trade-off:** Two implementations to keep in sync. Mitigated by unit tests on both and a shared, documented rule table.

### 4. Static dataset — no runtime database

**Decision:** Ship the job data as a generated, committed JSON file imported at build time.
**Why:** The assignment penalizes broken links harshly ("any broken link = immediate rejection"). A static import removes an entire class of runtime failure (DB down, cold connection, env misconfig), makes every page prerender, and keeps the Vercel deploy trivially reliable and fast.
**Trade-off:** Not write-scalable. For a real product I'd move to Postgres + a search index (e.g., Postgres FTS or Typesense) behind the same data-access API in `src/lib/jobs.ts`, which is the seam I designed for exactly this.

### 5. Deterministic Python generator for seed data

**Decision:** Generate the dataset from curated building blocks with a fixed seed, and gate it in CI (`--check` + `validate_jobs.py`).
**Why:** Reproducible data reviewable in diffs, and a CI guarantee that every verified posting is clean and every fraud demo is caught. It also demonstrates real Python (relevant to the role) doing real work.

### 6. Client-side filtering

**Decision:** Filter/sort the ~35 postings in the browser.
**Why:** Instant, zero round-trips, dead simple, and correct for this dataset size.
**At scale:** Beyond a few hundred postings this moves server-side (or to a search service) with URL-synced filters; the `filterJobs` contract stays the same.

### 7. Tailwind tokens over a component-library theme

**Decision:** Hand-rolled HSL design tokens + shadcn-style primitives on Radix.
**Why:** Full control of the visual language and accessibility, no heavyweight dependency, and a coherent light/dark system driven by CSS variables.

### 8. Deploy via GitHub Actions, with Git-integration as a fallback

**Decision:** CI/CD pipeline deploys to Vercel with the Vercel CLI after the quality gate passes; document the zero-config Git integration as an alternative.
**Why:** The assignment explicitly asks to "deploy via the CI/CD pipeline," so that's the primary path — but I documented the simpler integration so the demo is never blocked on secret setup.

---

### What I'd do next (with more time)

- URL-synced filter state (shareable searches) and pagination.
- Persist reports to a database and add a moderation queue.
- An ML second-opinion classifier feeding the same risk score.
- Playwright end-to-end tests for the apply/report/post flows.
- Real employer accounts and auth.
