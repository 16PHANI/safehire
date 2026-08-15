import Link from "next/link";
import {
  ShieldCheck,
  ScanSearch,
  Flag,
  ArrowRight,
  Sparkles,
  Building2,
  Globe2,
  BadgeCheck,
} from "lucide-react";
import { JobBoard } from "@/components/board/job-board";
import { HeroSearch } from "@/components/hero-search";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { getAllJobs, getFacets, getStats } from "@/lib/jobs";

const HOW_IT_WORKS = [
  {
    icon: ScanSearch,
    title: "Every posting is scanned",
    body: "The moment a job appears, our engine checks it against 12+ documented recruitment-fraud signals — payment requests, financial-data asks, off-platform contact, and more.",
  },
  {
    icon: ShieldCheck,
    title: "You see a clear verdict",
    body: "Each role carries a plain-English risk badge — Verified, Caution, or High risk — with the exact evidence that triggered it, so you know why before you apply.",
  },
  {
    icon: Flag,
    title: "Report in one tap",
    body: "Spotted something we missed? Report it and our trust & safety team reviews it fast. If a recruiter ever asks for money, don’t pay — report it.",
  },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const jobs = getAllJobs();
  const facets = getFacets();
  const stats = getStats();
  const initialQuery = sp.q ?? "";

  const statTiles = [
    { icon: Building2, value: stats.companies, label: "companies hiring" },
    { icon: BadgeCheck, value: stats.verified, label: "verified roles" },
    { icon: Globe2, value: stats.remote, label: "remote roles" },
    { icon: ShieldCheck, value: stats.flagged, label: "scams flagged" },
  ];

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-mesh opacity-90" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-dotted opacity-40 [mask-image:radial-gradient(70%_50%_at_50%_0%,black,transparent)]" />

        <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:pt-24">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-primary" strokeWidth={2} />
                Trust-first job board
              </span>
              <h1 className="mt-6 text-balance font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                Find your next role.
                <br />
                <span className="gradient-text">Skip the scams.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">
                SafeHire scans every job for recruitment-fraud signals and shows
                you a clear safety verdict — so you can apply with confidence,
                never pay for a job, and report anything suspicious in one tap.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-9 flex flex-col items-center">
              <HeroSearch initialQuery={initialQuery} />
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button asChild variant="outline" size="sm">
                  <Link href="/safety">
                    <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                    How we protect you
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <Link href="#board">
                    Browse all roles
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>

          {/* stat tiles */}
          <Reveal delay={0.2}>
            <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {statTiles.map((tile) => (
                <div
                  key={tile.label}
                  className="rounded-2xl border border-border bg-card/70 p-4 text-center shadow-soft backdrop-blur"
                >
                  <tile.icon
                    className="mx-auto h-5 w-5 text-primary"
                    strokeWidth={1.75}
                  />
                  <p className="mt-2 font-display text-2xl font-semibold tabular-nums">
                    {tile.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{tile.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="mx-auto max-w-6xl px-4 py-8">
        <Reveal>
          <div className="rounded-[2rem] border border-border bg-gradient-to-b from-secondary/40 to-transparent p-6 sm:p-10">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Protection built into every listing
              </h2>
              <p className="mt-3 text-muted-foreground">
                Most job boards leave you to spot scams alone. SafeHire does the
                checking for you — automatically, transparently, on every single
                posting.
              </p>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {HOW_IT_WORKS.map((item, i) => (
                <Reveal key={item.title} delay={i * 0.08}>
                  <div className="flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-soft">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <item.icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-semibold">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------------- Job board ---------------- */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-col gap-2">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Open roles
          </h2>
          <p className="text-muted-foreground">
            {stats.total} opportunities across {stats.categories} categories —
            each one scanned for your safety.
          </p>
        </div>
        <JobBoard
          key={initialQuery}
          jobs={jobs}
          facets={facets}
          initialFilters={initialQuery ? { q: initialQuery } : undefined}
        />
      </section>
    </>
  );
}
