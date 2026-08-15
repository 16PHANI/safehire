import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Clock,
  Check,
  Building2,
  Send,
  OctagonAlert,
  Sparkles,
} from "lucide-react";
import { CompanyAvatar } from "@/components/company-avatar";
import { RiskBadge } from "@/components/risk-badge";
import { SaveButton } from "@/components/save-button";
import { ReportDialog } from "@/components/report-dialog";
import { ScamAnalysis } from "@/components/scam-analysis";
import { JobCard } from "@/components/job-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";
import { getAllJobs, getJobBySlug, getRelatedJobs } from "@/lib/jobs";
import { assessJob } from "@/lib/scam";
import { formatSalary, timeAgo } from "@/lib/utils";
import {
  EMPLOYMENT_LABEL,
  EXPERIENCE_LABEL,
  LOCATION_LABEL,
} from "@/lib/labels";

export function generateStaticParams() {
  return getAllJobs().map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) return { title: "Job not found" };
  return {
    title: `${job.title} at ${job.company}`,
    description: `${job.title} — ${EMPLOYMENT_LABEL[job.employmentType]}, ${LOCATION_LABEL[job.locationType]} in ${job.location}. ${job.companyBlurb ?? ""}`.trim(),
  };
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  if (!items?.length) return null;
  return (
    <div>
      <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3 text-sm text-foreground/85">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              strokeWidth={2}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = getJobBySlug(slug);
  if (!job) notFound();

  const assessment = assessJob(job);
  const related = getRelatedJobs(job);
  const salary = formatSalary(
    job.salaryMin,
    job.salaryMax,
    job.salaryCurrency,
    job.salaryPeriod,
  );
  const isHighRisk = assessment.level === "high-risk";
  const applyHref =
    job.applyUrl ||
    `mailto:${job.contactEmail ?? "talent@example.com"}?subject=${encodeURIComponent(
      `Application: ${job.title}`,
    )}`;

  // JSON-LD structured data (only for verified, legitimate postings).
  const jsonLd =
    job.verified && !isHighRisk
      ? {
          "@context": "https://schema.org/",
          "@type": "JobPosting",
          title: job.title,
          description: job.description,
          datePosted: job.postedAt,
          employmentType: job.employmentType.toUpperCase().replace("-", "_"),
          hiringOrganization: {
            "@type": "Organization",
            name: job.company,
            sameAs: job.companyDomain ? `https://${job.companyDomain}` : undefined,
          },
          jobLocation: {
            "@type": "Place",
            address: { "@type": "PostalAddress", addressLocality: job.location },
          },
          ...(job.salaryMin && job.salaryMax
            ? {
                baseSalary: {
                  "@type": "MonetaryAmount",
                  currency: job.salaryCurrency ?? "USD",
                  value: {
                    "@type": "QuantitativeValue",
                    minValue: job.salaryMin,
                    maxValue: job.salaryMax,
                    unitText: (job.salaryPeriod ?? "year").toUpperCase(),
                  },
                },
              }
            : {}),
        }
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
        Back to all jobs
      </Link>

      {/* High-risk alert */}
      {isHighRisk && (
        <div className="mt-6 flex flex-col gap-3 rounded-3xl border border-danger/30 bg-danger/[0.06] p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-danger/15 text-danger animate-pulse-ring">
              <OctagonAlert className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <p className="font-display font-semibold text-danger">
                This posting shows strong signs of a scam
              </p>
              <p className="text-sm text-foreground/70">
                Do not pay any fee or share bank, card, or ID details. Report it
                to help protect others.
              </p>
            </div>
          </div>
          <div className="sm:ml-auto">
            <ReportDialog
              jobId={job.id}
              jobTitle={job.title}
              company={job.company}
              trigger={
                <Button variant="danger" size="sm">
                  <OctagonAlert className="h-4 w-4" strokeWidth={1.75} />
                  Report scam
                </Button>
              }
            />
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Main */}
        <div>
          <Reveal>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
              <div className="flex items-start gap-4">
                <CompanyAvatar name={job.company} size={60} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskBadge level={assessment.level} full />
                    {job.featured && (
                      <Badge variant="default">
                        <Sparkles className="h-3 w-3" strokeWidth={2} />
                        Featured
                      </Badge>
                    )}
                  </div>
                  <h1 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                    {job.title}
                  </h1>
                  <p className="mt-1.5 text-muted-foreground">
                    {job.company}
                    {job.companyDomain && (
                      <span className="text-muted-foreground/60">
                        {" "}
                        · {job.companyDomain}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" strokeWidth={1.75} />
                  {job.location} · {LOCATION_LABEL[job.locationType]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4" strokeWidth={1.75} />
                  {EMPLOYMENT_LABEL[job.employmentType]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" strokeWidth={1.75} />
                  Posted {timeAgo(job.postedAt)}
                </span>
              </div>

              {salary && (
                <p className="mt-4 font-mono text-lg font-medium">{salary}</p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {isHighRisk ? (
                  <Button variant="subtle" disabled className="cursor-not-allowed">
                    Applying is not recommended
                  </Button>
                ) : (
                  <Button asChild>
                    <a href={applyHref}>
                      <Send className="h-4 w-4" strokeWidth={1.75} />
                      Apply now
                    </a>
                  </Button>
                )}
                <SaveButton jobId={job.id} withLabel />
                <ReportDialog
                  jobId={job.id}
                  jobTitle={job.title}
                  company={job.company}
                />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="mt-6 space-y-8 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
              <div>
                <h2 className="font-display text-lg font-semibold tracking-tight">
                  About the role
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-foreground/85">
                  {job.description}
                </p>
              </div>
              <ListBlock title="What you'll do" items={job.responsibilities} />
              <ListBlock title="What we're looking for" items={job.requirements} />
              {job.niceToHave && job.niceToHave.length > 0 && (
                <ListBlock title="Nice to have" items={job.niceToHave} />
              )}
              <ListBlock title="Benefits & perks" items={job.benefits} />

              <div>
                <h2 className="font-display text-lg font-semibold tracking-tight">
                  Skills
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {job.skills.map((s) => (
                    <Badge key={s} variant="secondary">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <ScamAnalysis assessment={assessment} />

          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <Building2 className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-medium">{job.company}</p>
                <p className="text-xs text-muted-foreground">
                  {job.verified ? "Verified employer" : "Unverified"}
                </p>
              </div>
            </div>
            {job.companyBlurb && (
              <p className="mt-4 text-sm text-muted-foreground">
                {job.companyBlurb}
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-xl font-semibold tracking-tight">
            Similar roles
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r, i) => (
              <JobCard key={r.id} job={r} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
