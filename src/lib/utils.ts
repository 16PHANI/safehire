import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes with conflict resolution. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a compact salary range, e.g. "₹18L–28L / yr" or "$120k–160k / yr". */
export function formatSalary(
  min?: number,
  max?: number,
  currency = "USD",
  period: "year" | "month" | "hour" = "year",
): string | null {
  if (!min && !max) return null;

  const symbol =
    currency === "INR" ? "₹" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : "$";

  const compact = (n: number): string => {
    if (currency === "INR") {
      if (n >= 1_00_00_000) return `${round(n / 1_00_00_000)}Cr`;
      if (n >= 1_00_000) return `${round(n / 1_00_000)}L`;
      if (n >= 1_000) return `${round(n / 1_000)}k`;
      return `${n}`;
    }
    if (n >= 1_000_000) return `${round(n / 1_000_000)}M`;
    if (n >= 1_000) return `${round(n / 1_000)}k`;
    return `${n}`;
  };

  const per = period === "year" ? "yr" : period === "month" ? "mo" : "hr";
  const range =
    min && max
      ? `${compact(min)}–${compact(max)}`
      : compact((min ?? max) as number);

  return `${symbol}${range} / ${per}`;
}

function round(n: number): string {
  return (Math.round(n * 10) / 10).toString().replace(/\.0$/, "");
}

/** Human "time ago" string from an ISO date. */
export function timeAgo(iso: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime();
  const diff = Math.max(0, now.getTime() - then);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

/** Deterministic hue from a string — used for company avatar colors. */
export function hueFromString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

/** Initials for a company/person name (max 2 chars). */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Title-case a slug or kebab string. */
export function titleCase(str: string): string {
  return str
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Debounce a function. */
export function debounce<T extends (...args: never[]) => void>(
  fn: T,
  wait = 250,
): (...args: Parameters<T>) => void {
  let t: ReturnType<typeof setTimeout> | undefined;
  return (...args: Parameters<T>) => {
    if (t) clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}
