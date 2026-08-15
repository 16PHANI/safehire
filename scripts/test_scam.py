#!/usr/bin/env python3
"""
Unit tests for the SafeHire scam-detection engine (scam_scan.py) and the
integrity of the seed dataset.

Run:
    python scripts/test_scam.py            # verbose
    python -m unittest -v scripts.test_scam
"""
from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from scam_scan import assess  # noqa: E402

DATA = ROOT / "src" / "data" / "jobs.json"


def ids(result: dict) -> set[str]:
    return {s["id"] for s in result["signals"]}


class TestScamEngine(unittest.TestCase):
    def test_clean_posting_is_clear(self):
        r = assess({
            "title": "Backend Engineer",
            "company": "Northwind Labs",
            "description": "We're hiring a backend engineer. Competitive salary, "
                           "health insurance, and a great team. Apply via our careers page.",
            "verified": True,
        })
        self.assertEqual(r["level"], "clear")
        self.assertEqual(r["signals"], [])

    def test_registration_fee_is_flagged(self):
        r = assess({"description": "Pay a small registration fee to activate your account."})
        self.assertIn("upfront-payment", ids(r))

    def test_two_high_signals_force_high_risk(self):
        r = assess({
            "description": "Pay a registration fee to start. Then send your bank "
                           "account details to receive payment.",
        })
        self.assertEqual(r["level"], "high-risk")
        self.assertGreaterEqual(r["score"], 70)
        self.assertTrue({"upfront-payment", "financial-details"} <= ids(r))

    def test_off_platform_contact_detected(self):
        r = assess({"description": "Message us on WhatsApp number +1 555 000 to begin."})
        self.assertIn("off-platform", ids(r))

    def test_free_email_domain_detected(self):
        r = assess({"company": "BigCorp", "contactEmail": "recruiter.bigcorp@gmail.com"})
        self.assertTrue(ids(r) & {"free-email-domain", "free-email-contact-text"})

    def test_domain_mismatch_detected(self):
        r = assess({
            "company": "Acme",
            "companyDomain": "acme.com",
            "contactEmail": "hr@totally-different-domain.info",
        })
        self.assertIn("domain-mismatch", ids(r))

    def test_salary_outlier_detected(self):
        r = assess({
            "description": "Entry role.",
            "experienceLevel": "entry",
            "salaryMax": 2000,
            "salaryPeriod": "hour",
            "salaryCurrency": "USD",
        })
        self.assertIn("salary-outlier", ids(r))

    def test_known_scam_role_detected(self):
        r = assess({"title": "Package reshipping agent", "description": "Reship parcels from home."})
        self.assertIn("known-scam-role", ids(r))

    def test_check_overpayment_detected(self):
        r = assess({"description": "Deposit the check, keep 10%, and wire the remainder to us."})
        self.assertIn("check-overpayment", ids(r))

    def test_evidence_is_returned(self):
        r = assess({"description": "Pay a registration fee to start."})
        signal = next(s for s in r["signals"] if s["id"] == "upfront-payment")
        self.assertTrue(signal["evidence"])
        self.assertIn("registration fee", signal["evidence"][0].lower())


class TestDatasetInvariants(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.jobs = json.loads(DATA.read_text(encoding="utf-8"))

    def test_dataset_not_empty(self):
        self.assertGreater(len(self.jobs), 20)

    def test_verified_jobs_are_clear(self):
        for job in self.jobs:
            if job.get("verified"):
                r = assess(job)
                self.assertEqual(
                    r["level"], "clear",
                    msg=f"Verified job flagged: {job['title']} -> {r['level']}",
                )

    def test_fraud_demos_are_high_risk(self):
        demos = [j for j in self.jobs if not j.get("verified")]
        self.assertGreaterEqual(len(demos), 1)
        for job in demos:
            r = assess(job)
            self.assertEqual(
                r["level"], "high-risk",
                msg=f"Fraud demo not caught: {job['title']} -> {r['level']}",
            )


if __name__ == "__main__":
    unittest.main(verbosity=2)
