import type { Metadata } from "next";
import Link from "next/link";
import { Braces, Terminal, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Complete feature documentation for SafeHire — the job board, its trust & safety scam-detection engine, the API, architecture, data pipeline, and deployment.",
};

interface Section {
  id: string;
  title: string;
  body: React.ReactNode;
}

const CodeBlock = ({ children }: { children: React.ReactNode }) => (
  <pre className="mt-3 overflow-x-auto rounded-2xl border border-border bg-muted/50 p-4 text-xs leading-relaxed">
    <code className="font-mono text-foreground/85">{children}</code>
  </pre>
);

const Feature = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-border bg-card p-5">
    <h3 className="font-display text-base font-semibold">{title}</h3>
    <div className="mt-2 text-sm text-muted-foreground">{children}</div>
  </div>
);

const SECTIONS: Section[] = [
  {
    id: "overview",
    title: "Overview",
    body: (
      <>
        <p>
          <strong>SafeHire</strong> is a modern job board with a trust &amp; safety
          layer built into its core. Beyond browsing and applying, every posting
          is automatically scanned for recruitment-fraud signals and given a
          plain-English safety verdict. The goal: help job seekers apply with
          confidence and never fall for a scam.
        </p>
        <p className="mt-3">
          It&apos;s a full-stack Next.js 15 app (App Router, React 19, TypeScript,
          Tailwind) backed by a Python data pipeline, deployed to Vercel via a
          GitHub Actions CI/CD pipeline.
        </p>
      </>
    ),
  },
  {
    id: "job-discovery",
    title: "Job discovery",
    body: (
      <div className="grid gap-3 sm:grid-cols-2">
        <Feature title="Search">
          Instant keyword search across title, company, skills, category, and
          description with relevance ranking. Deep-linkable via{" "}
          <code className="rounded bg-muted px-1">?q=</code> and reachable from the
          hero and navbar.
        </Feature>
        <Feature title="Faceted filters">
          Filter by category, work style (remote/hybrid/on-site), employment type,
          experience level, and minimum salary — each facet shows live counts.
          Two safety toggles: “Verified employers only” and “Hide flagged jobs”.
        </Feature>
        <Feature title="Sorting">
          Sort by relevance, newest, or salary (high→low / low→high). Salaries are
          normalized across currencies and pay periods for fair comparison.
        </Feature>
        <Feature title="Active filter chips">
          Every applied filter appears as a removable chip; “Clear all” resets in
          one click. Empty states guide the user back to results.
        </Feature>
        <Feature title="Job detail pages">
          Statically generated pages per role with full description,
          responsibilities, requirements, benefits, skills, related roles, and a
          working “Apply” action.
        </Feature>
        <Feature title="Saved jobs">
          Bookmark any role; saved jobs persist in <code className="rounded bg-muted px-1">localStorage</code>{" "}
          and appear on a dedicated page with a live count in the navbar.
        </Feature>
      </div>
    ),
  },
  {
    id: "trust-safety",
    title: "Trust & Safety (flagship)",
    body: (
      <>
        <p>
          The heart of SafeHire. A transparent, rule-based engine (
          <code className="rounded bg-muted px-1">src/lib/scam.ts</code>) scores
          every posting against <strong>12+ documented fraud signals</strong>{" "}
          across 7 categories: payment requests, financial-data requests, sensitive
          ID requests, off-platform contact, unrealistic compensation, high-pressure
          urgency, and suspicious process. It also runs structural checks
          (free-email contact domains, company/contact domain mismatches, and
          salary outliers).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-success/20 bg-success/[0.05] p-4">
            <p className="text-sm font-semibold text-success">Verified · Safe</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Score &lt; 22. No common scam signals.
            </p>
          </div>
          <div className="rounded-2xl border border-warning/25 bg-warning/[0.05] p-4">
            <p className="text-sm font-semibold text-warning">Caution</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Score 22–54. Verify before applying.
            </p>
          </div>
          <div className="rounded-2xl border border-danger/25 bg-danger/[0.05] p-4">
            <p className="text-sm font-semibold text-danger">High risk</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Score ≥ 55, or 2+ serious signals.
            </p>
          </div>
        </div>
        <p className="mt-4">
          Crucially, the engine is <strong>explainable</strong>: each flag returns
          the exact snippet that triggered it and a plain-language reason, shown in
          the <em>Trust &amp; safety scan</em> panel on every job. High-risk roles
          get a prominent warning and their “Apply” action is disabled.
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Risk badges appear on every card and detail page.</li>
          <li>
            The <Link href="/safety" className="text-primary hover:underline">Safety center</Link>{" "}
            teaches users the same red flags, grounded in FTC / LinkedIn / Indeed
            guidance.
          </li>
          <li>
            <strong>Report a job</strong> opens a modal that posts to{" "}
            <code className="rounded bg-muted px-1">/api/report</code>, with an
            email-support fallback.
          </li>
          <li>
            <strong>Post a job</strong> runs the same scan live as you type and
            blocks postings that show strong fraud signals — stopping scams at the
            source.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "api",
    title: "API reference",
    body: (
      <>
        <p>Three JSON endpoints back the app:</p>
        <div className="mt-4 space-y-4">
          <div>
            <p className="font-mono text-sm">
              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-primary">GET</span>{" "}
              /api/jobs?q=python&amp;verified=true
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Returns all postings (with risk assessments), optionally filtered.
            </p>
          </div>
          <div>
            <p className="font-mono text-sm">
              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-primary">POST</span>{" "}
              /api/scam-check
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Scores arbitrary posting text and returns the full assessment.
            </p>
            <CodeBlock>{`curl -X POST /api/scam-check \\
  -H "content-type: application/json" \\
  -d '{"description":"Pay a registration fee to start. Send bank details."}'`}</CodeBlock>
          </div>
          <div>
            <p className="font-mono text-sm">
              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-primary">POST</span>{" "}
              /api/report
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Accepts a validated trust &amp; safety report (Zod-validated) and logs
              it server-side.
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "architecture",
    title: "Architecture & stack",
    body: (
      <>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Framework:</strong> Next.js 15 (App Router), React 19, TypeScript (strict).</li>
          <li><strong>Styling:</strong> Tailwind CSS with an HSL design-token system, dark mode via <code className="rounded bg-muted px-1">next-themes</code>.</li>
          <li><strong>UI:</strong> shadcn-style primitives on Radix, Framer Motion, Lucide icons, Geist &amp; Sora fonts.</li>
          <li><strong>Data:</strong> a static, build-time JSON dataset (no runtime DB) so every deploy is fast and reliable.</li>
          <li><strong>Detection engine:</strong> pure, isomorphic TypeScript — runs on the server (SSG), on the client (live preview), and is mirrored in Python for CI.</li>
        </ul>
      </>
    ),
  },
  {
    id: "data-pipeline",
    title: "Python data pipeline",
    body: (
      <>
        <p>
          The dataset is produced and guarded by Python, which also runs in CI:
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            <code className="rounded bg-muted px-1">scripts/generate_jobs.py</code> —
            deterministically composes the seed dataset from curated building
            blocks.
          </li>
          <li>
            <code className="rounded bg-muted px-1">scripts/scam_scan.py</code> — a
            Python port of the detection engine (with a CLI).
          </li>
          <li>
            <code className="rounded bg-muted px-1">scripts/validate_jobs.py</code> —
            the CI quality gate: validates schema + invariants and asserts every
            verified posting is clear and every fraud demo is caught.
          </li>
        </ul>
        <CodeBlock>{`python scripts/generate_jobs.py     # build the dataset
python scripts/validate_jobs.py     # CI gate (schema + safety invariants)
python scripts/scam_scan.py "text"  # score arbitrary text`}</CodeBlock>
      </>
    ),
  },
  {
    id: "cicd",
    title: "CI/CD & deployment",
    body: (
      <>
        <p>
          GitHub Actions runs two workflows. <strong>CI</strong> installs
          dependencies, validates the dataset with Python, type-checks, lints, and
          builds on every push and PR. <strong>Deploy</strong> ships to Vercel
          production on pushes to <code className="rounded bg-muted px-1">main</code>{" "}
          using the Vercel CLI.
        </p>
        <p className="mt-3">
          Full run/test/deploy instructions live in the project{" "}
          <code className="rounded bg-muted px-1">README.md</code>.
        </p>
      </>
    ),
  },
  {
    id: "a11y",
    title: "Accessibility & performance",
    body: (
      <ul className="list-disc space-y-1 pl-5">
        <li>Keyboard-navigable, focus-visible rings, skip-to-content link, ARIA labels.</li>
        <li>Respects <code className="rounded bg-muted px-1">prefers-reduced-motion</code> (all motion disabled).</li>
        <li>Animations use only transform/opacity; blur limited to fixed layers.</li>
        <li>Statically generated pages, next/font, security headers, and semantic HTML + JSON-LD for SEO.</li>
      </ul>
    ),
  },
];

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          <Braces className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
          Documentation
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Feature documentation
        </h1>
        <p className="mt-3 text-muted-foreground">
          Everything SafeHire does, and how it&apos;s built — from the job board to
          the scam-detection engine, the API, the data pipeline, and deployment.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[220px_1fr]">
        {/* TOC */}
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              On this page
            </p>
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {s.title}
              </a>
            ))}
            <a
              href="https://nextjs.org/docs"
              target="_blank"
              rel="noreferrer"
              className="mt-2 flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Next.js docs
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </a>
          </nav>
        </aside>

        {/* Content */}
        <div className="min-w-0 space-y-14">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight">
                {s.title}
              </h2>
              <div className="mt-4 leading-relaxed text-foreground/90">
                {s.body}
              </div>
            </section>
          ))}

          <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
            <Terminal className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} />
            <p>
              Prefer the terminal? The full setup, test, and deploy guide is in the
              repository <code className="rounded bg-muted px-1">README.md</code>{" "}
              and <code className="rounded bg-muted px-1">DOCUMENTATION.md</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
