import rawJobs from "@/data/jobs.json";
import { assessJob } from "./scam";
import type {
  EmploymentType,
  ExperienceLevel,
  Job,
  JobCategory,
  LocationType,
  RiskLevel,
} from "./types";

export interface JobWithRisk extends Job {
  risk: {
    level: RiskLevel;
    score: number;
    signals: number;
  };
}

/** All jobs, each enriched with a trust & safety assessment (computed once). */
export const jobs: JobWithRisk[] = (rawJobs as unknown as Job[]).map((job) => {
  const a = assessJob(job);
  return { ...job, risk: { level: a.level, score: a.score, signals: a.signals.length } };
});

export function getAllJobs(): JobWithRisk[] {
  return jobs;
}

export function getJobBySlug(slug: string): JobWithRisk | undefined {
  return jobs.find((j) => j.slug === slug);
}

export function getFeaturedJobs(limit = 4): JobWithRisk[] {
  return jobs.filter((j) => j.featured && j.verified).slice(0, limit);
}

export function getRelatedJobs(job: Job, limit = 3): JobWithRisk[] {
  return jobs
    .filter((j) => j.slug !== job.slug && j.verified)
    .map((j) => {
      let score = 0;
      if (j.category === job.category) score += 3;
      if (j.experienceLevel === job.experienceLevel) score += 1;
      const shared = j.skills.filter((s) => job.skills.includes(s)).length;
      score += shared;
      return { j, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.j);
}

export interface JobStats {
  total: number;
  companies: number;
  verified: number;
  remote: number;
  categories: number;
  flagged: number;
}

export function getStats(): JobStats {
  return {
    total: jobs.length,
    companies: new Set(jobs.map((j) => j.company)).size,
    verified: jobs.filter((j) => j.verified).length,
    remote: jobs.filter((j) => j.locationType === "remote").length,
    categories: new Set(jobs.map((j) => j.category)).size,
    flagged: jobs.filter((j) => j.risk.level !== "clear").length,
  };
}

export interface Facet<T extends string> {
  value: T;
  count: number;
}

function facet<T extends string>(values: T[]): Facet<T>[] {
  const map = new Map<T, number>();
  for (const v of values) map.set(v, (map.get(v) ?? 0) + 1);
  return Array.from(map.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

export interface Facets {
  categories: Facet<JobCategory>[];
  employmentTypes: Facet<EmploymentType>[];
  experienceLevels: Facet<ExperienceLevel>[];
  locationTypes: Facet<LocationType>[];
  topSkills: Facet<string>[];
}

export function getFacets(): Facets {
  return {
    categories: facet(jobs.map((j) => j.category)),
    employmentTypes: facet(jobs.map((j) => j.employmentType)),
    experienceLevels: facet(jobs.map((j) => j.experienceLevel)),
    locationTypes: facet(jobs.map((j) => j.locationType)),
    topSkills: facet(jobs.flatMap((j) => j.skills)).slice(0, 16),
  };
}

// ---------- Client-side filtering ----------

export type SortKey = "relevance" | "newest" | "salary-desc" | "salary-asc";

export interface JobFilters {
  q: string;
  categories: JobCategory[];
  employmentTypes: EmploymentType[];
  experienceLevels: ExperienceLevel[];
  locationTypes: LocationType[];
  skills: string[];
  verifiedOnly: boolean;
  hideFlagged: boolean;
  minSalary: number; // annualised, in the job's own currency bucket
  sort: SortKey;
}

export const DEFAULT_FILTERS: JobFilters = {
  q: "",
  categories: [],
  employmentTypes: [],
  experienceLevels: [],
  locationTypes: [],
  skills: [],
  verifiedOnly: false,
  hideFlagged: false,
  minSalary: 0,
  sort: "relevance",
};

function annualUsdish(job: Job): number {
  // Rough normalization so sorting/among mixed currencies is sane.
  const max = job.salaryMax ?? job.salaryMin ?? 0;
  if (!max) return 0;
  const perYear =
    job.salaryPeriod === "month" ? max * 12 : job.salaryPeriod === "hour" ? max * 2080 : max;
  return job.salaryCurrency === "INR" ? perYear / 83 : perYear;
}

function matchScore(job: Job, terms: string[]): number {
  if (terms.length === 0) return 0;
  const hay = [
    job.title,
    job.company,
    job.category,
    job.location,
    job.skills.join(" "),
    job.description,
  ]
    .join(" ")
    .toLowerCase();
  let score = 0;
  for (const t of terms) {
    if (!t) continue;
    if (job.title.toLowerCase().includes(t)) score += 5;
    if (job.company.toLowerCase().includes(t)) score += 3;
    if (job.skills.some((s) => s.toLowerCase().includes(t))) score += 3;
    if (hay.includes(t)) score += 1;
  }
  return score;
}

export function filterJobs(source: JobWithRisk[], f: JobFilters): JobWithRisk[] {
  const terms = f.q.trim().toLowerCase().split(/\s+/).filter(Boolean);

  let result = source.filter((job) => {
    if (f.verifiedOnly && !job.verified) return false;
    if (f.hideFlagged && job.risk.level !== "clear") return false;
    if (f.categories.length && !f.categories.includes(job.category)) return false;
    if (f.employmentTypes.length && !f.employmentTypes.includes(job.employmentType))
      return false;
    if (f.experienceLevels.length && !f.experienceLevels.includes(job.experienceLevel))
      return false;
    if (f.locationTypes.length && !f.locationTypes.includes(job.locationType)) return false;
    if (f.skills.length && !f.skills.every((s) => job.skills.includes(s))) return false;
    if (f.minSalary > 0 && annualUsdish(job) < f.minSalary) return false;
    if (terms.length && matchScore(job, terms) === 0) return false;
    return true;
  });

  const byDate = (a: Job, b: Job) =>
    new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();

  switch (f.sort) {
    case "newest":
      result = result.sort(byDate);
      break;
    case "salary-desc":
      result = result.sort((a, b) => annualUsdish(b) - annualUsdish(a));
      break;
    case "salary-asc":
      result = result.sort((a, b) => annualUsdish(a) - annualUsdish(b));
      break;
    case "relevance":
    default:
      if (terms.length) {
        result = result.sort(
          (a, b) => matchScore(b, terms) - matchScore(a, terms) || byDate(a, b),
        );
      } else {
        // No query: featured & verified first, then newest.
        result = result.sort((a, b) => {
          const fa = a.featured ? 1 : 0;
          const fb = b.featured ? 1 : 0;
          return fb - fa || byDate(a, b);
        });
      }
      break;
  }

  return result;
}

export function countActiveFilters(f: JobFilters): number {
  return (
    f.categories.length +
    f.employmentTypes.length +
    f.experienceLevels.length +
    f.locationTypes.length +
    f.skills.length +
    (f.verifiedOnly ? 1 : 0) +
    (f.hideFlagged ? 1 : 0) +
    (f.minSalary > 0 ? 1 : 0) +
    (f.q.trim() ? 1 : 0)
  );
}
