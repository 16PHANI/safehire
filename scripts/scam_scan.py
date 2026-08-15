#!/usr/bin/env python3
"""
scam_scan.py — Python port of the SafeHire scam-detection engine.

Mirrors ``src/lib/scam.ts`` so the data pipeline and CI can score postings
with the same rules that run in the browser. Rule-based and fully
explainable: every hit returns the matched snippet and a plain-language
reason.

Usage:
    python scripts/scam_scan.py "some job description text ..."
    echo "text" | python scripts/scam_scan.py
"""
from __future__ import annotations

import json
import re
import sys
from dataclasses import dataclass, field, asdict

for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass

SEVERITY_WEIGHT = {"low": 8, "medium": 18, "high": 34}

FREE_EMAIL_DOMAINS = {
    "gmail.com", "yahoo.com", "ymail.com", "hotmail.com", "outlook.com",
    "live.com", "aol.com", "icloud.com", "protonmail.com", "proton.me",
    "rediffmail.com", "mail.com", "gmx.com", "zoho.com",
}


@dataclass
class Rule:
    id: str
    category: str
    label: str
    explanation: str
    severity: str
    pattern: str


RULES = [
    Rule("upfront-payment", "payment", "Asks you to pay money upfront",
         "Legitimate employers never charge you to get a job. Registration, training, "
         "onboarding or 'starter-kit' fees are the clearest sign of a scam.", "high",
         r"\b(registration|processing|application|training|onboarding|security|refundable)\s+(fee|deposit|charge)"
         r"|pay(ing)?\s+(a\s+)?(fee|deposit|money|amount|₹|rs\.?|\$)"
         r"|pay\s+to\s+(start|join|apply|get\s+started)"
         r"|buy\s+(your\s+own\s+)?(starter\s*kit|equipment\s+first)"
         r"|purchase\s+(the\s+)?(training|kit|materials)\s+(package|first)"),
    Rule("financial-details", "financial-data", "Requests bank / card / crypto details",
         "Never share bank, card, UPI or crypto details before a signed offer and official "
         "payroll onboarding. Scammers use these to steal money directly.", "high",
         r"\b(bank\s+(account|details|login)|routing\s+number|account\s+number|upi\s+id|credit\s+card"
         r"|debit\s+card|\bcvv\b|net\s?banking|gift\s?card|crypto(currency)?|bitcoin|\busdt\b|wallet\s+address)\b"),
    Rule("check-overpayment", "payment", "Fake-check / overpayment scheme",
         "Being asked to deposit a check and forward part of it, or handle an 'overpayment', "
         "is classic fraud. The check bounces and you owe the bank.", "high",
         r"\b(deposit\s+(the\s+)?(check|cheque)|overpayment|wire\s+(the\s+)?(money|funds|difference|remainder)"
         r"|forward\s+(the\s+)?(payment|funds|money)|send\s+back\s+the\s+(rest|balance|difference))\b"),
    Rule("sensitive-id", "identity", "Wants sensitive ID before hiring",
         "Government IDs (SSN, Aadhaar, PAN, passport scans) are only needed after you accept "
         "an offer, through secure HR systems — never during screening.", "high",
         r"\b(social\s+security(\s+number)?|\bssn\b|aadha?ar(\s+(number|card))?|pan\s+card"
         r"|passport\s+(number|copy|scan)|driver'?s?\s+licen[cs]e)\b"),
    Rule("off-platform", "contact", "Pushes you to WhatsApp / Telegram",
         "Moving early to a personal WhatsApp/Telegram/Signal number avoids oversight and lets "
         "scammers pressure you privately.", "medium",
         r"\b(whats\s?app|telegram|signal\s+app|skype)\b[^.]{0,40}\b(chat|number|\+?\d|dm|message|contact|handle|id)\b"
         r"|\b(text|dm|message|reach)\s+(me|us)\s+on\s+(whats\s?app|telegram|signal)"
         r"|contact\s+(via|on)\s+(whats\s?app|telegram)"),
    Rule("unrealistic-pay", "compensation", "Unrealistic pay for little work",
         "Pay far above market for entry-level or 'no-experience' remote work is bait.", "medium",
         r"(\$|₹|rs\.?\s?)\s?\d{2,}[,\d]*\s*(\/|per\s+)?(day|hour|hr|week)\b[^.]{0,60}\b(no\s+experience|from\s+home|part[\s-]?time|easy|guaranteed)"
         r"|earn\s+(up\s+to\s+)?(\$|₹)\s?\d{3,}[^.]{0,40}\b(from\s+home|daily|weekly)"
         r"|guaranteed\s+(income|salary|earnings|\$\d)"),
    Rule("no-vetting", "process", "No real interview / instant offer",
         "Real roles involve screening. 'Hired on the spot' or an instant offer skips vetting.", "medium",
         r"\b(no\s+interview(\s+(needed|required))?|hired\s+on\s+the\s+spot|instant\s+(hiring|offer|joining)"
         r"|immediate\s+joining\s+without\s+interview|100%\s+(placement|guaranteed\s+job)|guaranteed\s+(placement|job\s+offer))\b"),
    Rule("known-scam-role", "process", "Matches a known scam job type",
         "Reshipping, money-transfer/'payment processing' agents, mystery shopping, and pay-per-task "
         "'earn from home' schemes are almost always fraud.", "medium",
         r"\b(re-?shipp?ing|package\s+(forwarding|handling)\s+agent|money\s+(transfer|mule)\s+agent"
         r"|payment\s+processing\s+agent|mystery\s+shopper|envelope\s+stuffing"
         r"|(data\s+entry|task)\s+(job\s+)?with\s+daily\s+(payout|payment))\b"),
    Rule("high-pressure", "urgency", "High-pressure urgency",
         "Artificial urgency is designed to stop you thinking critically. Honest employers give you time.", "low",
         r"\b(apply\s+within\s+\d+\s+(hours?|hrs?|minutes?)|limited\s+(slots?|seats?)\s+(available|left)"
         r"|act\s+now|hurry\s+up|don'?t\s+miss\s+(this|out)|respond\s+(immediately|asap)\s+to\s+(secure|confirm)"
         r"|last\s+(date|chance)\s+to\s+apply)\b"),
    Rule("free-email-contact-text", "contact", "Corporate role, personal email",
         "Real corporate recruiters email from name@company.com, not a free Gmail/Yahoo account.", "low",
         r"\b[a-z0-9._%+-]+@(gmail|yahoo|ymail|hotmail|outlook|live|aol|icloud|protonmail|proton|rediffmail)\.[a-z.]{2,}\b"),
]


@dataclass
class Signal:
    id: str
    category: str
    label: str
    explanation: str
    severity: str
    evidence: list = field(default_factory=list)


def _snippet(text: str, start: int, length: int) -> str:
    a = max(0, start - 24)
    b = min(len(text), start + length + 24)
    s = re.sub(r"\s+", " ", text[a:b]).strip()
    if a > 0:
        s = "…" + s
    if b < len(text):
        s = s + "…"
    return s


def assess(inp: dict) -> dict:
    """inp keys: title, company, companyDomain, description, responsibilities,
    requirements, benefits, contactEmail, salaryMin, salaryMax, salaryCurrency,
    salaryPeriod, experienceLevel, verified."""
    parts = [inp.get("title"), inp.get("company"), inp.get("description")]
    for key in ("responsibilities", "requirements", "benefits"):
        parts.extend(inp.get(key) or [])
    parts.append(inp.get("contactEmail"))
    text = "\n".join(p for p in parts if p)

    found: dict[str, Signal] = {}
    for rule in RULES:
        evidence = []
        for m in re.finditer(rule.pattern, text, re.IGNORECASE):
            evidence.append(_snippet(text, m.start(), len(m.group(0))))
            if len(evidence) >= 3:
                break
        if evidence:
            found[rule.id] = Signal(rule.id, rule.category, rule.label,
                                    rule.explanation, rule.severity,
                                    list(dict.fromkeys(evidence))[:3])

    email = (inp.get("contactEmail") or "").strip().lower()
    if "@" in email:
        domain = email.split("@", 1)[1]
        if domain in FREE_EMAIL_DOMAINS and "free-email-contact-text" not in found:
            found["free-email-domain"] = Signal(
                "free-email-domain", "contact", "Corporate role, personal email",
                "The contact address uses a free email provider rather than a company domain.",
                "low", [email])
        claimed = re.sub(r"^https?://", "", inp.get("companyDomain") or "").split("/")[0].lower()
        if claimed and domain not in FREE_EMAIL_DOMAINS and domain != claimed \
                and not domain.endswith("." + claimed) and not claimed.endswith("." + domain):
            found["domain-mismatch"] = Signal(
                "domain-mismatch", "contact", "Contact domain ≠ company domain",
                f"The contact email (@{domain}) doesn't match the company website ({claimed}).",
                "medium", [f"@{domain} vs {claimed}"])

    smax = inp.get("salaryMax")
    level = inp.get("experienceLevel")
    if smax and level in ("entry", "internship"):
        period = inp.get("salaryPeriod")
        per_year = smax * 12 if period == "month" else smax * 2080 if period == "hour" else smax
        is_usd = inp.get("salaryCurrency", "USD") == "USD"
        ceiling = 400_000 if is_usd else 40_000_000
        if per_year > ceiling:
            found["salary-outlier"] = Signal(
                "salary-outlier", "compensation", "Pay wildly above market",
                "The advertised pay is far above market rate for this experience level.",
                "medium", [f"~{round(per_year):,} {inp.get('salaryCurrency', 'USD')}/yr for {level}"])

    signals = sorted(found.values(), key=lambda s: SEVERITY_WEIGHT[s.severity], reverse=True)
    score = sum(SEVERITY_WEIGHT[s.severity] for s in signals)
    highs = sum(1 for s in signals if s.severity == "high")
    if highs >= 2:
        score = max(score, 70)
    if inp.get("verified") and highs == 0:
        score = max(0, score - 16)
    score = min(100, score)

    level_out = "high-risk" if score >= 55 else "caution" if score >= 22 else "clear"
    return {
        "score": score,
        "level": level_out,
        "signals": [asdict(s) for s in signals],
    }


def main() -> int:
    if len(sys.argv) > 1:
        text = " ".join(sys.argv[1:])
    else:
        text = sys.stdin.read()
    result = assess({"description": text})
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
