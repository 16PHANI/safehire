#!/usr/bin/env python3
"""
validate_jobs.py — CI quality gate for the SafeHire dataset.

Validates src/data/jobs.json against the schema and a set of business
invariants, then runs the shared scam-detection engine to assert that:

  * every *verified* posting scores as **clear** (no false alarms), and
  * every intentionally fraudulent demo posting is caught as **high-risk**.

Exits non-zero on any failure so the GitHub Actions pipeline blocks a bad
dataset from ever reaching production. Prints a compact summary of the
corpus and the trust & safety coverage.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

# Force UTF-8 output so non-ASCII summary characters render on any console
# (Windows cp1252 in particular). No-op where stdout is already UTF-8.
for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from scam_scan import assess  # noqa: E402

DATA = ROOT / "src" / "data" / "jobs.json"

REQUIRED_FIELDS = {
    "id", "slug", "title", "company", "location", "locationType",
    "employmentType", "experienceLevel", "category", "postedAt",
    "description", "responsibilities", "requirements", "benefits",
    "skills", "verified",
}
LOCATION_TYPES = {"remote", "hybrid", "onsite"}
EMPLOYMENT_TYPES = {"full-time", "part-time", "contract", "internship", "temporary"}
EXPERIENCE_LEVELS = {"internship", "entry", "mid", "senior", "lead"}


def fail(errors: list[str]) -> int:
    print(f"\n✗ Validation FAILED with {len(errors)} error(s):\n", file=sys.stderr)
    for e in errors:
        print(f"  - {e}", file=sys.stderr)
    return 1


def main() -> int:
    if not DATA.exists():
        print("ERROR: src/data/jobs.json not found. Run: python scripts/generate_jobs.py", file=sys.stderr)
        return 1

    try:
        jobs = json.loads(DATA.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        print(f"ERROR: src/data/jobs.json is not valid JSON: {e}", file=sys.stderr)
        return 1

    if not isinstance(jobs, list) or not jobs:
        print("ERROR: src/data/jobs.json must be a non-empty array.", file=sys.stderr)
        return 1

    errors: list[str] = []
    ids: set[str] = set()
    slugs: set[str] = set()
    verified_count = 0
    flagged_demo_count = 0

    for i, job in enumerate(jobs):
        where = f"job[{i}] ({job.get('title', '?')} @ {job.get('company', '?')})"

        missing = REQUIRED_FIELDS - job.keys()
        if missing:
            errors.append(f"{where}: missing fields {sorted(missing)}")
            continue

        if job["id"] in ids:
            errors.append(f"{where}: duplicate id '{job['id']}'")
        ids.add(job["id"])

        if job["slug"] in slugs:
            errors.append(f"{where}: duplicate slug '{job['slug']}'")
        slugs.add(job["slug"])

        if job["locationType"] not in LOCATION_TYPES:
            errors.append(f"{where}: bad locationType '{job['locationType']}'")
        if job["employmentType"] not in EMPLOYMENT_TYPES:
            errors.append(f"{where}: bad employmentType '{job['employmentType']}'")
        if job["experienceLevel"] not in EXPERIENCE_LEVELS:
            errors.append(f"{where}: bad experienceLevel '{job['experienceLevel']}'")

        for list_field in ("responsibilities", "requirements", "benefits", "skills"):
            if not isinstance(job[list_field], list) or not job[list_field]:
                errors.append(f"{where}: '{list_field}' must be a non-empty list")

        smin, smax = job.get("salaryMin"), job.get("salaryMax")
        if smin is not None and smax is not None and smin > smax:
            errors.append(f"{where}: salaryMin ({smin}) > salaryMax ({smax})")

        # --- Trust & safety invariants ---
        result = assess(job)
        if job["verified"]:
            verified_count += 1
            if result["level"] != "clear":
                errors.append(
                    f"{where}: verified posting flagged as '{result['level']}' "
                    f"(score {result['score']}) — signals: "
                    f"{[s['id'] for s in result['signals']]}"
                )
        else:
            # Non-verified demos must be caught by the engine.
            if result["level"] != "high-risk":
                errors.append(
                    f"{where}: fraudulent demo NOT caught (level '{result['level']}', "
                    f"score {result['score']})"
                )
            else:
                flagged_demo_count += 1

    if errors:
        return fail(errors)

    total = len(jobs)
    categories = sorted({j["category"] for j in jobs})
    print("✓ Dataset validation PASSED")
    print("-" * 48)
    print(f"  Total postings        : {total}")
    print(f"  Verified employers    : {verified_count}")
    print(f"  Fraud demos caught    : {flagged_demo_count}/{total - verified_count}")
    print(f"  Unique companies      : {len({j['company'] for j in jobs})}")
    print(f"  Categories            : {len(categories)} ({', '.join(categories)})")
    print(f"  Unique slugs / ids    : {len(slugs)} / {len(ids)}")
    print("-" * 48)
    print("  Trust & safety engine verified against all postings. ✓")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
