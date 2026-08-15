import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Banknote,
  Landmark,
  Fingerprint,
  MessageCircle,
  MailWarning,
  Gauge,
  Timer,
  FileWarning,
  ScanSearch,
  Flag,
  Mail,
  Check,
  X,
  ArrowRight,
} from "lucide-react";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { SAFETY_PROMISES, RED_FLAGS } from "@/lib/scam";

export const metadata: Metadata = {
  title: "Trust & Safety center",
  description:
    "How SafeHire protects you from recruitment scams: what we'll never do, how to spot job-scam red flags, how our detector works, and how to report suspicious postings.",
};

const RED_FLAG_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  banknote: Banknote,
  landmark: Landmark,
  "id-card": Fingerprint,
  "message-circle": MessageCircle,
  "mail-warning": MailWarning,
  gauge: Gauge,
  timer: Timer,
  "file-warning": FileWarning,
};

const DOS = [
  "Verify the company on its official website and LinkedIn.",
  "Keep all conversation on official, company-domain email.",
  "Ask detailed questions — real recruiters can answer them.",
  "Take your time; a real offer won't vanish in an hour.",
];

const DONTS = [
  "Never pay a fee to apply, train, or “reserve a seat”.",
  "Never share bank, card, UPI, gift-card, or crypto details.",
  "Never send ID scans (SSN, Aadhaar, passport) during screening.",
  "Never deposit a check and wire part of it back.",
];

export default function SafetyPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      {/* Hero */}
      <Reveal>
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-success" strokeWidth={2} />
            Trust &amp; Safety
          </span>
          <h1 className="mt-6 text-balance font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Your safety comes first
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-muted-foreground sm:text-lg">
            Job scams cost people hundreds of millions every year. SafeHire is
            built to change that — every posting is scanned, every risk is
            explained, and reporting takes one tap.
          </p>
        </div>
      </Reveal>

      {/* Promises */}
      <section className="mt-16">
        <Reveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            What SafeHire will never do
          </h2>
          <p className="mt-2 text-muted-foreground">
            Neither will any honest employer. If a &ldquo;recruiter&rdquo; does any
            of these, walk away.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {SAFETY_PROMISES.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.06}>
              <div className="flex h-full gap-4 rounded-3xl border border-border bg-card p-6 shadow-soft">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-success/10 text-success">
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="font-display font-semibold">{p.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{p.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Red flags */}
      <section id="red-flags" className="mt-20 scroll-mt-24">
        <Reveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            How to spot a job scam
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            These are the warning signs consumer-protection agencies see most
            often. Our detector looks for every one of them automatically.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RED_FLAGS.map((flag, i) => {
            const Icon = RED_FLAG_ICONS[flag.icon] ?? Flag;
            return (
              <Reveal key={flag.title} delay={(i % 4) * 0.05}>
                <div className="flex h-full flex-col rounded-3xl border border-border bg-card p-5 shadow-soft">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10 text-warning">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold">{flag.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {flag.body}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* How the scanner works */}
      <section className="mt-20">
        <Reveal>
          <div className="overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-primary/[0.07] via-transparent to-accent/[0.07] p-6 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  <ScanSearch className="h-3.5 w-3.5" strokeWidth={2} />
                  Under the hood
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">
                  A transparent detector, not a black box
                </h2>
                <p className="mt-3 text-muted-foreground">
                  Every posting is scored by a rule engine mapped to documented
                  fraud patterns. When a signal fires, we show you the exact words
                  that triggered it and explain why it matters — so you learn to
                  spot scams yourself, not just trust a label.
                </p>
                <ul className="mt-5 space-y-2.5">
                  {[
                    "12+ documented fraud signals across 7 categories",
                    "Every flag cites the exact evidence from the posting",
                    "Verified employers pass an extra manual review",
                    "The same engine runs in the app and in our CI pipeline",
                  ].map((item) => (
                    <li key={item} className="flex gap-3 text-sm text-foreground/85">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-border bg-card p-5 shadow-lift">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  Example — flagged posting
                </p>
                <div className="mt-3 rounded-2xl bg-muted/50 p-4 font-mono text-xs leading-relaxed text-muted-foreground">
                  &ldquo;…pay a small{" "}
                  <span className="rounded bg-danger/15 px-1 text-danger">
                    registration fee
                  </span>{" "}
                  to start. Send your{" "}
                  <span className="rounded bg-danger/15 px-1 text-danger">
                    bank account details
                  </span>{" "}
                  and contact us on{" "}
                  <span className="rounded bg-warning/20 px-1 text-warning">
                    WhatsApp
                  </span>
                  . No interview, guaranteed income.&rdquo;
                </div>
                <div className="mt-4 flex items-center justify-between rounded-2xl bg-danger/[0.06] px-4 py-3">
                  <span className="text-sm font-medium text-danger">
                    High risk · likely scam
                  </span>
                  <span className="font-display text-xl font-semibold text-danger">
                    100<span className="text-xs font-normal">/100</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Do / Don't */}
      <section className="mt-20 grid gap-4 md:grid-cols-2">
        <Reveal>
          <div className="h-full rounded-3xl border border-success/20 bg-success/[0.04] p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-success">
              <Check className="h-5 w-5" strokeWidth={2} />
              Do
            </h3>
            <ul className="mt-4 space-y-3">
              {DOS.map((d) => (
                <li key={d} className="flex gap-3 text-sm text-foreground/85">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" strokeWidth={2} />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <div className="h-full rounded-3xl border border-danger/20 bg-danger/[0.04] p-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-danger">
              <X className="h-5 w-5" strokeWidth={2} />
              Don&apos;t
            </h3>
            <ul className="mt-4 space-y-3">
              {DONTS.map((d) => (
                <li key={d} className="flex gap-3 text-sm text-foreground/85">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-danger" strokeWidth={2} />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* Report */}
      <section id="report" className="mt-20 scroll-mt-24">
        <Reveal>
          <div className="rounded-[2rem] border border-border bg-card p-6 text-center shadow-soft sm:p-12">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Flag className="h-6 w-6" strokeWidth={1.75} />
            </span>
            <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight">
              Something feel off? Report it.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Open any job and tap{" "}
              <span className="font-medium text-foreground">Report this job</span>{" "}
              — it takes seconds and helps protect the whole community. If a
              recruiter asked you for money, stop all contact and report it
              immediately.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button asChild>
                <Link href="/#board">
                  Browse jobs
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <a href="mailto:safety@safehire.example?subject=Reporting%20a%20suspicious%20job">
                  <Mail className="h-4 w-4" strokeWidth={1.75} />
                  Email our safety team
                </a>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
