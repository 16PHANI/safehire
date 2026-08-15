import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Sparkles, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { getStats } from "@/lib/jobs";

export const metadata: Metadata = {
  title: "About",
  description:
    "About SafeHire — why a trust-first job board matters, and how this project is built.",
};

const STACK = [
  "Next.js 15 (App Router)",
  "React 19 + TypeScript",
  "Tailwind CSS",
  "Radix UI + shadcn-style components",
  "Framer Motion",
  "Python data pipeline",
  "GitHub Actions CI/CD",
  "Vercel",
];

export default function AboutPage() {
  const stats = getStats();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <Reveal>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
          About the project
        </span>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          A job board that has your back
        </h1>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="mt-6 space-y-4 text-foreground/85">
          <p>
            Job scams are an epidemic. People lose hundreds of millions of dollars
            a year to fake recruiters who ask for “registration fees”, bank
            details, or ID documents — and the platforms they use rarely warn them
            in time.
          </p>
          <p>
            <strong>SafeHire</strong> flips that. It&apos;s a fully-featured job
            board — search, filters, detail pages, saved jobs, employer posting —
            with a trust &amp; safety engine wired into its core. Every one of the{" "}
            {stats.total} postings is scanned for recruitment-fraud signals, given
            a clear risk verdict, and made reportable in one tap.
          </p>
          <p>
            The guiding principle came from a simple, human observation: the best
            feature a job board can offer isn&apos;t another filter — it&apos;s
            protecting the person on the other side of the screen. So if a
            recruiter ever asks you for money, SafeHire&apos;s answer is
            unambiguous: <strong>don&apos;t pay — report it.</strong>
          </p>
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-soft">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <ShieldCheck className="h-5 w-5 text-success" strokeWidth={1.75} />
            Built with
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {STACK.map((s) => (
              <span
                key={s}
                className="rounded-full border border-border bg-background/50 px-3 py-1 text-xs text-muted-foreground"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.15}>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/#board">
              Explore jobs
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/docs">Read the docs</Link>
          </Button>
        </div>
      </Reveal>

      <p className="mt-12 text-xs text-muted-foreground">
        SafeHire is a portfolio project. All companies, postings, and the three
        intentionally-fraudulent demo listings are fictional and exist only to
        demonstrate the detection engine.
      </p>
    </div>
  );
}
