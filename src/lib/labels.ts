import type {
  EmploymentType,
  ExperienceLevel,
  LocationType,
  RiskLevel,
} from "./types";

export const EMPLOYMENT_LABEL: Record<EmploymentType, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  internship: "Internship",
  temporary: "Temporary",
};

export const EXPERIENCE_LABEL: Record<ExperienceLevel, string> = {
  internship: "Internship",
  entry: "Entry level",
  mid: "Mid level",
  senior: "Senior",
  lead: "Lead / Staff",
};

export const LOCATION_LABEL: Record<LocationType, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "On-site",
};

export interface RiskStyle {
  label: string;
  short: string;
  /** Tailwind classes for a soft badge. */
  badge: string;
  /** Tailwind text color. */
  text: string;
  /** Tailwind ring/border color. */
  ring: string;
  dot: string;
}

export const RISK_STYLE: Record<RiskLevel, RiskStyle> = {
  clear: {
    label: "Verified · Safe to apply",
    short: "Verified",
    badge: "bg-success/10 text-success ring-1 ring-success/20",
    text: "text-success",
    ring: "ring-success/30",
    dot: "bg-success",
  },
  caution: {
    label: "Verify before applying",
    short: "Caution",
    badge: "bg-warning/10 text-warning ring-1 ring-warning/25",
    text: "text-warning",
    ring: "ring-warning/40",
    dot: "bg-warning",
  },
  "high-risk": {
    label: "High risk · Likely scam",
    short: "High risk",
    badge: "bg-danger/10 text-danger ring-1 ring-danger/25",
    text: "text-danger",
    ring: "ring-danger/40",
    dot: "bg-danger",
  },
};
