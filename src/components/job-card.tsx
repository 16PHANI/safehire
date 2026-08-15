import Link from "next/link";
import { MapPin, Briefcase, ArrowUpRight } from "lucide-react";
import { CompanyAvatar } from "@/components/company-avatar";
import { RiskBadge } from "@/components/risk-badge";
import { SaveButton } from "@/components/save-button";
import { Badge } from "@/components/ui/badge";
import { cn, formatSalary, timeAgo } from "@/lib/utils";
import {
  EMPLOYMENT_LABEL,
  EXPERIENCE_LABEL,
  LOCATION_LABEL,
} from "@/lib/labels";
import type { JobWithRisk } from "@/lib/jobs";

export function JobCard({ job, index = 0 }: { job: JobWithRisk; index?: number }) {
  const salary = formatSalary(
    job.salaryMin,
    job.salaryMax,
    job.salaryCurrency,
    job.salaryPeriod,
  );

  return (
    <article
      className={cn(
        "group relative rounded-3xl bg-gradient-to-b from-border/60 to-border/20 p-px transition-transform duration-500 ease-spring hover:-translate-y-1",
      )}
    >
      <div className="relative flex h-full flex-col gap-4 overflow-hidden rounded-[calc(1.5rem-1px)] bg-card p-5 shadow-soft transition-shadow duration-500 ease-spring group-hover:shadow-lift">
        {/* full-card link overlay (keeps bookmark separately clickable) */}
        <Link
          href={`/jobs/${job.slug}`}
          aria-label={`View ${job.title} at ${job.company}`}
          className="absolute inset-0 z-10 rounded-[calc(1.5rem-1px)]"
        />

        {/* header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <CompanyAvatar name={job.company} size={44} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {job.company}
              </p>
              <p className="text-xs text-muted-foreground">
                {timeAgo(job.postedAt)}
              </p>
            </div>
          </div>
          <div className="relative z-20">
            <SaveButton jobId={job.id} />
          </div>
        </div>

        {/* title */}
        <div>
          <h3 className="font-display text-lg font-semibold leading-snug tracking-tight text-foreground">
            <span className="bg-gradient-to-r from-foreground to-foreground bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 ease-spring group-hover:bg-[length:100%_1px]">
              {job.title}
            </span>
          </h3>
        </div>

        {/* meta */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5" strokeWidth={1.75} />
            {EMPLOYMENT_LABEL[job.employmentType]}
          </span>
        </div>

        {/* badges */}
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary">{LOCATION_LABEL[job.locationType]}</Badge>
          <Badge variant="muted">{EXPERIENCE_LABEL[job.experienceLevel]}</Badge>
          {job.skills.slice(0, 2).map((s) => (
            <Badge key={s} variant="outline">
              {s}
            </Badge>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div>
            {salary ? (
              <p className="font-mono text-sm font-medium text-foreground">
                {salary}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Salary undisclosed</p>
            )}
            <div className="mt-2">
              <RiskBadge level={job.risk.level} />
            </div>
          </div>
          <span className="relative z-0 inline-flex h-9 w-9 items-center justify-center rounded-full bg-muted text-muted-foreground transition-all duration-500 ease-spring group-hover:bg-primary group-hover:text-primary-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </span>
        </div>
      </div>
    </article>
  );
}
