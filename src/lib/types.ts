export type LocationType = "remote" | "hybrid" | "onsite";

export type EmploymentType =
  | "full-time"
  | "part-time"
  | "contract"
  | "internship"
  | "temporary";

export type ExperienceLevel =
  | "internship"
  | "entry"
  | "mid"
  | "senior"
  | "lead";

export type SalaryPeriod = "year" | "month" | "hour";

export type JobCategory =
  | "Engineering"
  | "Design"
  | "Product"
  | "Data & AI"
  | "Marketing"
  | "Sales"
  | "Customer Support"
  | "Operations"
  | "Finance";

export interface Job {
  id: string;
  slug: string;
  title: string;
  company: string;
  companyDomain?: string;
  companyBlurb?: string;
  location: string;
  locationType: LocationType;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  category: JobCategory;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  salaryPeriod?: SalaryPeriod;
  postedAt: string; // ISO date
  description: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave?: string[];
  benefits: string[];
  skills: string[];
  applyUrl?: string;
  contactEmail?: string;
  /** Manually verified employer (passed identity + domain checks). */
  verified: boolean;
  featured?: boolean;
}

// ---------- Trust & Safety types ----------

export type ScamSeverity = "low" | "medium" | "high";

export type ScamCategory =
  | "payment"
  | "financial-data"
  | "identity"
  | "contact"
  | "compensation"
  | "urgency"
  | "process";

export interface ScamSignal {
  id: string;
  category: ScamCategory;
  label: string;
  /** Plain-language explanation shown to the job seeker. */
  explanation: string;
  severity: ScamSeverity;
  /** Snippet(s) of the posting that triggered this signal. */
  evidence: string[];
}

export type RiskLevel = "clear" | "caution" | "high-risk";

export interface ScamAssessment {
  score: number; // 0–100 (higher = riskier)
  level: RiskLevel;
  signals: ScamSignal[];
  /** One-line human summary. */
  summary: string;
  scannedAt?: string;
}

export interface ScanInput {
  title?: string;
  company?: string;
  companyDomain?: string;
  description?: string;
  responsibilities?: string[];
  requirements?: string[];
  benefits?: string[];
  contactEmail?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  salaryPeriod?: SalaryPeriod;
  experienceLevel?: ExperienceLevel;
  verified?: boolean;
}
