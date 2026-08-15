import type {
  RiskLevel,
  ScamAssessment,
  ScamCategory,
  ScamSeverity,
  ScamSignal,
  ScanInput,
  Job,
} from "./types";

/**
 * SafeHire scam-detection engine.
 * -------------------------------
 * A transparent, rule-based classifier that scores a job posting for
 * recruitment-fraud signals. Every rule maps to a documented red flag
 * from consumer-protection guidance (US FTC, LinkedIn & Indeed safety
 * centers). Unlike a black-box model, each hit returns the exact snippet
 * that triggered it and a plain-language explanation — so the job seeker
 * learns *why* something is risky, not just that it is.
 *
 * The same rule set is mirrored in `scripts/scam_scan.py` so the data
 * pipeline (and CI) can validate the seed dataset with identical logic.
 */

const SEVERITY_WEIGHT: Record<ScamSeverity, number> = {
  low: 8,
  medium: 18,
  high: 34,
};

/** Free / consumer email providers — not used by real corporate recruiters. */
const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "ymail.com",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "aol.com",
  "icloud.com",
  "protonmail.com",
  "proton.me",
  "rediffmail.com",
  "mail.com",
  "gmx.com",
  "zoho.com",
]);

interface Rule {
  id: string;
  category: ScamCategory;
  label: string;
  explanation: string;
  severity: ScamSeverity;
  pattern: RegExp;
}

/**
 * Pattern rules. Patterns are intentionally specific to keep false
 * positives low on legitimate postings (which routinely mention "salary",
 * "benefits", "equity", etc. without being scams).
 */
const RULES: Rule[] = [
  {
    id: "upfront-payment",
    category: "payment",
    label: "Asks you to pay money upfront",
    explanation:
      "Legitimate employers never charge you to get a job. Registration, training, onboarding, or ‘starter-kit’ fees are the single clearest sign of a scam.",
    severity: "high",
    pattern:
      /\b(registration|processing|application|training|onboarding|security|refundable)\s+(fee|deposit|charge)|pay(ing)?\s+(a\s+)?(fee|deposit|money|amount|₹|rs\.?|\$)|pay\s+to\s+(start|join|apply|get\s+started)|buy\s+(your\s+own\s+)?(starter\s*kit|equipment\s+first)|purchase\s+(the\s+)?(training|kit|materials)\s+(package|first)/i,
  },
  {
    id: "financial-details",
    category: "financial-data",
    label: "Requests bank / card / crypto details",
    explanation:
      "You should never share bank account, card, UPI, or crypto-wallet details before you have a signed offer and are onboarded through official payroll. Scammers use these to steal money directly.",
    severity: "high",
    pattern:
      /\b(bank\s+(account|details|login)|routing\s+number|account\s+number|upi\s+id|credit\s+card|debit\s+card|\bcvv\b|net\s?banking|gift\s?card|crypto(currency)?|bitcoin|\busdt\b|wallet\s+address)\b/i,
  },
  {
    id: "check-overpayment",
    category: "payment",
    label: "Fake-check / overpayment scheme",
    explanation:
      "Being asked to deposit a check and forward part of it, or to receive an ‘overpayment’ and wire the difference, is a classic fraud. The check bounces and you owe the bank the full amount.",
    severity: "high",
    pattern:
      /\b(deposit\s+(the\s+)?(check|cheque)|overpayment|wire\s+(the\s+)?(money|funds|difference|remainder)|forward\s+(the\s+)?(payment|funds|money)|send\s+back\s+the\s+(rest|balance|difference))\b/i,
  },
  {
    id: "sensitive-id",
    category: "identity",
    label: "Wants sensitive ID before hiring",
    explanation:
      "Government IDs (SSN, Aadhaar, PAN, passport scans) are only needed after you accept an offer, through a secure HR system — never over email or chat during screening.",
    severity: "high",
    pattern:
      /\b(social\s+security(\s+number)?|\bssn\b|aadha?ar(\s+(number|card))?|pan\s+card|passport\s+(number|copy|scan)|driver'?s?\s+licen[cs]e)\b/i,
  },
  {
    id: "off-platform",
    category: "contact",
    label: "Pushes you to WhatsApp / Telegram",
    explanation:
      "Moving the conversation to a personal WhatsApp, Telegram, or Signal number early is a way to avoid oversight and pressure you privately. Keep hiring conversations on official channels.",
    severity: "medium",
    pattern:
      /\b(whats\s?app|telegram|signal\s+app|skype)\b[^.]{0,40}\b(chat|number|\+?\d|dm|message|contact|handle|id)\b|\b(text|dm|message|reach)\s+(me|us)\s+on\s+(whats\s?app|telegram|signal)|contact\s+(via|on)\s+(whats\s?app|telegram)/i,
  },
  {
    id: "unrealistic-pay",
    category: "compensation",
    label: "Unrealistic pay for little work",
    explanation:
      "Pay that is far above market for entry-level or ‘no-experience’ remote work (e.g. ‘$500/day from home’) is bait. If it sounds too good to be true, it usually is.",
    severity: "medium",
    pattern:
      /(\$|₹|rs\.?\s?)\s?\d{2,}[,\d]*\s*(\/|per\s+)?(day|hour|hr|week)\b[^.]{0,60}\b(no\s+experience|from\s+home|part[\s-]?time|easy|guaranteed)|earn\s+(up\s+to\s+)?(\$|₹)\s?\d{3,}[^.]{0,40}\b(from\s+home|daily|weekly)|guaranteed\s+(income|salary|earnings|\$\d)/i,
  },
  {
    id: "no-vetting",
    category: "process",
    label: "No real interview / instant offer",
    explanation:
      "Real roles involve screening. ‘Hired on the spot’, ‘no interview needed’, or an offer within minutes of contact skips the vetting a genuine employer requires.",
    severity: "medium",
    pattern:
      /\b(no\s+interview(\s+(needed|required))?|hired\s+on\s+the\s+spot|instant\s+(hiring|offer|joining)|immediate\s+joining\s+without\s+interview|100%\s+(placement|guaranteed\s+job)|guaranteed\s+(placement|job\s+offer))\b/i,
  },
  {
    id: "known-scam-role",
    category: "process",
    label: "Matches a known scam job type",
    explanation:
      "Certain ‘roles’ are almost always fraudulent: reshipping/package-forwarding, money-transfer or ‘payment processing’ agents, mystery shopping with upfront funds, and pay-per-task ‘earn from home’ schemes.",
    severity: "medium",
    pattern:
      /\b(re-?shipp?ing|package\s+(forwarding|handling)\s+agent|money\s+(transfer|mule)\s+agent|payment\s+processing\s+agent|mystery\s+shopper|envelope\s+stuffing|(data\s+entry|task)\s+(job\s+)?with\s+daily\s+(payout|payment))\b/i,
  },
  {
    id: "high-pressure",
    category: "urgency",
    label: "High-pressure urgency",
    explanation:
      "Artificial urgency — ‘apply within 2 hours’, ‘limited slots’, ‘reply now or lose the offer’ — is designed to stop you thinking critically. Honest employers give you time.",
    severity: "low",
    pattern:
      /\b(apply\s+within\s+\d+\s+(hours?|hrs?|minutes?)|limited\s+(slots?|seats?)\s+(available|left)|act\s+now|hurry\s+up|don'?t\s+miss\s+(this|out)|respond\s+(immediately|asap)\s+to\s+(secure|confirm)|last\s+(date|chance)\s+to\s+apply)\b/i,
  },
  {
    id: "free-email-contact-text",
    category: "contact",
    label: "Corporate role, personal email",
    explanation:
      "A recruiter for a real company uses a company email address (name@company.com), not a free Gmail/Yahoo/Outlook account. A personal address for a corporate role is a warning sign.",
    severity: "low",
    pattern:
      /\b[a-z0-9._%+-]+@(gmail|yahoo|ymail|hotmail|outlook|live|aol|icloud|protonmail|proton|rediffmail)\.[a-z.]{2,}\b/i,
  },
];

function collectText(input: ScanInput): string {
  return [
    input.title,
    input.company,
    input.description,
    ...(input.responsibilities ?? []),
    ...(input.requirements ?? []),
    ...(input.benefits ?? []),
    input.contactEmail,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Extract a short snippet of matched text with surrounding context. */
function snippet(text: string, match: RegExpMatchArray): string {
  const idx = match.index ?? 0;
  const start = Math.max(0, idx - 24);
  const end = Math.min(text.length, idx + match[0].length + 24);
  let s = text.slice(start, end).replace(/\s+/g, " ").trim();
  if (start > 0) s = "…" + s;
  if (end < text.length) s = s + "…";
  return s;
}

function levelFromScore(score: number): RiskLevel {
  if (score >= 55) return "high-risk";
  if (score >= 22) return "caution";
  return "clear";
}

function summarize(level: RiskLevel, signals: ScamSignal[]): string {
  if (level === "high-risk") {
    return `High risk — ${signals.length} serious warning sign${
      signals.length === 1 ? "" : "s"
    } detected. Do not send money or personal details.`;
  }
  if (level === "caution") {
    return `Proceed with caution — ${signals.length} thing${
      signals.length === 1 ? "" : "s"
    } to verify before you apply.`;
  }
  return "No common scam signals detected. Still, always verify before sharing personal information.";
}

/** Core scan over arbitrary posting fields. */
export function assessText(input: ScanInput): ScamAssessment {
  const text = collectText(input);
  const found = new Map<string, ScamSignal>();

  for (const rule of RULES) {
    const re = new RegExp(rule.pattern.source, rule.pattern.flags.includes("g") ? rule.pattern.flags : rule.pattern.flags + "g");
    const evidence: string[] = [];
    let m: RegExpExecArray | null;
    let guard = 0;
    while ((m = re.exec(text)) !== null && guard < 5) {
      guard++;
      evidence.push(snippet(text, m));
      if (m.index === re.lastIndex) re.lastIndex++;
    }
    if (evidence.length > 0) {
      found.set(rule.id, {
        id: rule.id,
        category: rule.category,
        label: rule.label,
        explanation: rule.explanation,
        severity: rule.severity,
        evidence: Array.from(new Set(evidence)).slice(0, 3),
      });
    }
  }

  // Structural check: contact email uses a free provider.
  const email = input.contactEmail?.trim().toLowerCase();
  if (email && email.includes("@")) {
    const domain = email.split("@")[1];
    if (domain && FREE_EMAIL_DOMAINS.has(domain) && !found.has("free-email-contact-text")) {
      found.set("free-email-domain", {
        id: "free-email-domain",
        category: "contact",
        label: "Corporate role, personal email",
        explanation:
          "The contact address uses a free email provider rather than a company domain. Real corporate recruiters email from name@company.com.",
        severity: "low",
        evidence: [email],
      });
    }
    // Domain mismatch: contact domain differs from stated company domain.
    if (input.companyDomain && domain && !FREE_EMAIL_DOMAINS.has(domain)) {
      const claimed = input.companyDomain.replace(/^https?:\/\//, "").replace(/\/.*$/, "").toLowerCase();
      if (claimed && domain !== claimed && !domain.endsWith("." + claimed) && !claimed.endsWith("." + domain)) {
        found.set("domain-mismatch", {
          id: "domain-mismatch",
          category: "contact",
          label: "Contact domain ≠ company domain",
          explanation: `The contact email (@${domain}) doesn't match the company's stated website (${claimed}). Impersonation scams often use a lookalike or unrelated domain.`,
          severity: "medium",
          evidence: [`@${domain} vs ${claimed}`],
        });
      }
    }
  }

  // Structural check: salary sanity (absurd pay for entry-level).
  if (input.salaryMax && input.experienceLevel) {
    const perYear =
      input.salaryPeriod === "month"
        ? input.salaryMax * 12
        : input.salaryPeriod === "hour"
          ? input.salaryMax * 2080
          : input.salaryMax;
    const isUsd = !input.salaryCurrency || input.salaryCurrency === "USD";
    const ceiling = isUsd ? 400_000 : 40_000_000; // INR ceiling ~4Cr
    if (
      (input.experienceLevel === "entry" || input.experienceLevel === "internship") &&
      perYear > ceiling
    ) {
      found.set("salary-outlier", {
        id: "salary-outlier",
        category: "compensation",
        label: "Pay wildly above market",
        explanation:
          "The advertised pay is far above the market rate for this experience level. Inflated compensation is used to lure applicants into scams.",
        severity: "medium",
        evidence: [`~${Math.round(perYear).toLocaleString()} ${input.salaryCurrency ?? "USD"}/yr for ${input.experienceLevel}`],
      });
    }
  }

  const signals = Array.from(found.values()).sort(
    (a, b) => SEVERITY_WEIGHT[b.severity] - SEVERITY_WEIGHT[a.severity],
  );

  let score = signals.reduce((sum, s) => sum + SEVERITY_WEIGHT[s.severity], 0);

  // Two or more HIGH-severity hits => definitively a scam.
  const highs = signals.filter((s) => s.severity === "high").length;
  if (highs >= 2) score = Math.max(score, 70);

  // Verified employers earned trust through manual review — soften low noise.
  if (input.verified && highs === 0) score = Math.max(0, score - 16);

  score = Math.min(100, score);
  const level = levelFromScore(score);

  return {
    score,
    level,
    signals,
    summary: summarize(level, signals),
  };
}

/** Convenience wrapper for a full Job record. */
export function assessJob(job: Job): ScamAssessment {
  return assessText({
    title: job.title,
    company: job.company,
    companyDomain: job.companyDomain,
    description: job.description,
    responsibilities: job.responsibilities,
    requirements: job.requirements,
    benefits: job.benefits,
    contactEmail: job.contactEmail,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryCurrency: job.salaryCurrency,
    salaryPeriod: job.salaryPeriod,
    experienceLevel: job.experienceLevel,
    verified: job.verified,
  });
}

// ---------- Educational content (used by the /safety center) ----------

export interface SafetyPromise {
  title: string;
  body: string;
}

/** What SafeHire (and any honest employer) will NEVER do. */
export const SAFETY_PROMISES: SafetyPromise[] = [
  {
    title: "We’ll never ask you to pay",
    body: "No registration, training, onboarding, equipment, or ‘security deposit’ fees — ever. Paying to get a job is always a scam.",
  },
  {
    title: "We’ll never ask for financial details",
    body: "No bank logins, card numbers, UPI IDs, gift cards, or crypto. Payroll details are collected only after a signed offer, through official HR systems.",
  },
  {
    title: "We’ll never rush you",
    body: "No ‘reply in 2 hours or lose the offer’. Genuine hiring gives you time to research, ask questions, and decide.",
  },
  {
    title: "We keep it on the record",
    body: "Real recruiters use a company email and official channels — not a personal WhatsApp, Telegram, or Gmail account.",
  },
];

export interface RedFlag {
  icon: string;
  title: string;
  body: string;
}

/** The red-flag checklist shown to job seekers (grounded in FTC guidance). */
export const RED_FLAGS: RedFlag[] = [
  {
    icon: "banknote",
    title: "Requests for money",
    body: "Any fee to apply, train, or ‘reserve your seat’. Honest employers pay you — you never pay them.",
  },
  {
    icon: "landmark",
    title: "Bank or payment info",
    body: "Asking for account, card, UPI, gift-card, or crypto details before you’re hired and onboarded.",
  },
  {
    icon: "id-card",
    title: "Sensitive ID too early",
    body: "SSN, Aadhaar, PAN, or passport scans during screening — before any real offer exists.",
  },
  {
    icon: "message-circle",
    title: "Move to WhatsApp/Telegram",
    body: "Being pushed off official channels onto a personal chat number early in the process.",
  },
  {
    icon: "mail-warning",
    title: "Personal email domain",
    body: "A ‘recruiter’ for a big company writing from a free Gmail/Yahoo address instead of a company domain.",
  },
  {
    icon: "gauge",
    title: "Too good to be true pay",
    body: "High pay for little or no experience, ‘earn $500/day from home’, or guaranteed income.",
  },
  {
    icon: "timer",
    title: "Artificial urgency",
    body: "Pressure to act ‘right now’, limited-slot claims, or an offer before any interview.",
  },
  {
    icon: "file-warning",
    title: "Fake checks / overpayment",
    body: "Deposit a check and wire back part of it, or handle payments for others. The check bounces; you’re liable.",
  },
];

export const SEVERITY_LABEL: Record<ScamSeverity, string> = {
  low: "Minor",
  medium: "Notable",
  high: "Serious",
};
