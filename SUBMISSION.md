# SafeHire — Submission Guide

Everything you need to run, test, push to GitHub, and deploy to Vercel — in order.

---

## 0. Prerequisites (install once)

- **Node.js 20** (or ≥ 18.18) — <https://nodejs.org>
- **pnpm 9** — `npm install -g pnpm`
- **Git** — <https://git-scm.com>
- **Python 3.12** — only needed to regenerate/validate the dataset
- A **GitHub** account and a **Vercel** account (free tiers are fine)

---

## 1. Run & test locally

```bash
pnpm install        # install dependencies
pnpm dev            # http://localhost:3000
```

Verify the four quality gates (these are exactly what CI runs):

```bash
pnpm typecheck
pnpm lint
python scripts/validate_jobs.py
pnpm build
```

All four should pass with no errors.

---

## 2. Push to GitHub

Create an **empty** repository on GitHub named `safehire` (no README/gitignore — this project already has them). Then, from the project folder:

```bash
git init
git add .
git commit -m "feat: SafeHire — job board with built-in scam detection"
git branch -M main
git remote add origin https://github.com/<your-username>/safehire.git
git push -u origin main
```

> After the first push, the **CI/CD** workflow runs automatically (Actions tab): install → Python data validation → typecheck → lint → build.

---

## 3. Deploy to Vercel

Pick **one** of the two paths.

### Path A — Vercel Git integration (simplest, recommended)

1. Go to <https://vercel.com/new>.
2. **Import** your `safehire` GitHub repo.
3. Framework preset auto-detects **Next.js**. Leave defaults. Click **Deploy**.
4. (Optional) Add env var `NEXT_PUBLIC_SITE_URL = https://<your-project>.vercel.app`.
5. Every future push to `main` redeploys automatically.

### Path B — Deploy through the CI/CD pipeline (what the workflow does)

1. Link the project once and read its IDs:
   ```bash
   npm i -g vercel
   vercel link
   cat .vercel/project.json    # copy "orgId" and "projectId"
   ```
2. Create a token: **Vercel → Account Settings → Tokens**.
3. In GitHub: **Repo → Settings → Secrets and variables → Actions → New repository secret**, add:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`
4. Push to `main` (or re-run the workflow). After CI passes, the `deploy` job ships to Vercel **production** and prints the URL.

---

## 4. Verify the deployment (do not skip)

Open your live URL and confirm **every link works** — broken links fail the assessment:

- [ ] `/` — home loads, search & filters work
- [ ] `/jobs/<any-slug>` — a job detail page loads
- [ ] a **flagged** job shows the high-risk warning + disabled apply
- [ ] `/safety`, `/post`, `/saved`, `/docs`, `/about` all load
- [ ] `/api/jobs` returns JSON
- [ ] toggle dark mode; test on mobile width

---

## 5. Submit these three links

| Deliverable | Link |
| --- | --- |
| **GitHub repository** | `https://github.com/<your-username>/safehire` |
| **Vercel live demo** | `https://<your-project>.vercel.app` |
| **Documentation** | `https://<your-project>.vercel.app/docs` (also `DOCUMENTATION.md` in the repo) |

---

## ⚠️ A word on the assessment itself

While building this, note that the invitation email shows several classic **recruitment-scam markers** (sender domain differs from the CC’d domains, extreme urgency, a “Reply All” instruction). This project’s entire theme — *never pay, always verify, report anything suspicious* — is the right instinct to carry into any real hiring process. **Never send money or financial details to a prospective employer, and verify the company through official channels before sharing personal information.**
