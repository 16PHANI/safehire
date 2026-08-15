"use client";

import * as React from "react";
import { CheckCircle2, AlertTriangle, ScanSearch, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScamAnalysis } from "@/components/scam-analysis";
import { assessText } from "@/lib/scam";
import {
  EMPLOYMENT_LABEL,
  EXPERIENCE_LABEL,
  LOCATION_LABEL,
} from "@/lib/labels";
import type {
  EmploymentType,
  ExperienceLevel,
  JobCategory,
  LocationType,
  ScanInput,
} from "@/lib/types";

const CATEGORIES: JobCategory[] = [
  "Engineering",
  "Design",
  "Product",
  "Data & AI",
  "Marketing",
  "Sales",
  "Customer Support",
  "Operations",
  "Finance",
];

const lines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

export function PostJobForm() {
  const [form, setForm] = React.useState({
    title: "",
    company: "",
    companyDomain: "",
    contactEmail: "",
    location: "",
    category: "Engineering" as JobCategory,
    employmentType: "full-time" as EmploymentType,
    experienceLevel: "mid" as ExperienceLevel,
    locationType: "remote" as LocationType,
    salaryMin: "",
    salaryMax: "",
    salaryCurrency: "USD",
    salaryPeriod: "year" as "year" | "month" | "hour",
    description: "",
    requirements: "",
    benefits: "",
    skills: "",
  });
  const [submitted, setSubmitted] = React.useState<null | "ok" | "blocked">(null);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSubmitted(null);
  };

  const scanInput: ScanInput = React.useMemo(
    () => ({
      title: form.title,
      company: form.company,
      companyDomain: form.companyDomain || undefined,
      contactEmail: form.contactEmail || undefined,
      description: form.description,
      requirements: lines(form.requirements),
      benefits: lines(form.benefits),
      salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
      salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
      salaryCurrency: form.salaryCurrency,
      salaryPeriod: form.salaryPeriod,
      experienceLevel: form.experienceLevel,
    }),
    [form],
  );

  const assessment = React.useMemo(() => assessText(scanInput), [scanInput]);
  const hasContent = form.title.trim() || form.description.trim();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(assessment.level === "high-risk" ? "blocked" : "ok");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      {/* Form */}
      <div className="space-y-6">
        {submitted && (
          <div
            className={
              submitted === "ok"
                ? "flex items-start gap-3 rounded-2xl border border-success/25 bg-success/[0.06] p-4"
                : "flex items-start gap-3 rounded-2xl border border-danger/25 bg-danger/[0.06] p-4"
            }
          >
            {submitted === "ok" ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" strokeWidth={2} />
            ) : (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" strokeWidth={2} />
            )}
            <div>
              <p className="font-medium">
                {submitted === "ok"
                  ? "Passed the safety check — ready to publish"
                  : "Blocked — please fix the flagged issues"}
              </p>
              <p className="text-sm text-muted-foreground">
                {submitted === "ok"
                  ? "This is a portfolio demo, so nothing is stored — but your posting cleared every fraud signal and would go live."
                  : "SafeHire won't publish postings that show strong scam signals. Resolve the items in the safety preview and try again."}
              </p>
            </div>
          </div>
        )}

        <fieldset className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-soft">
          <legend className="px-2 font-display text-sm font-semibold">
            Role basics
          </legend>
          <div className="space-y-1.5">
            <Label htmlFor="title">Job title</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
                placeholder="e.g. Northwind Labs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="companyDomain">Company website</Label>
              <Input
                id="companyDomain"
                value={form.companyDomain}
                onChange={(e) => set("companyDomain", e.target.value)}
                placeholder="e.g. northwindlabs.com"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contactEmail">Contact email</Label>
              <Input
                id="contactEmail"
                type="email"
                value={form.contactEmail}
                onChange={(e) => set("contactEmail", e.target.value)}
                placeholder="talent@yourcompany.com"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="e.g. Hyderabad, India"
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-soft">
          <legend className="px-2 font-display text-sm font-semibold">
            Classification
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v as JobCategory)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Work style</Label>
              <Select
                value={form.locationType}
                onValueChange={(v) => set("locationType", v as LocationType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["remote", "hybrid", "onsite"] as LocationType[]).map((l) => (
                    <SelectItem key={l} value={l}>
                      {LOCATION_LABEL[l]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Employment type</Label>
              <Select
                value={form.employmentType}
                onValueChange={(v) => set("employmentType", v as EmploymentType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(
                    [
                      "full-time",
                      "part-time",
                      "contract",
                      "internship",
                      "temporary",
                    ] as EmploymentType[]
                  ).map((e) => (
                    <SelectItem key={e} value={e}>
                      {EMPLOYMENT_LABEL[e]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Experience level</Label>
              <Select
                value={form.experienceLevel}
                onValueChange={(v) => set("experienceLevel", v as ExperienceLevel)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(
                    ["internship", "entry", "mid", "senior", "lead"] as ExperienceLevel[]
                  ).map((x) => (
                    <SelectItem key={x} value={x}>
                      {EXPERIENCE_LABEL[x]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="salaryMin">Salary min</Label>
              <Input
                id="salaryMin"
                inputMode="numeric"
                value={form.salaryMin}
                onChange={(e) => set("salaryMin", e.target.value)}
                placeholder="120000"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="salaryMax">Salary max</Label>
              <Input
                id="salaryMax"
                inputMode="numeric"
                value={form.salaryMax}
                onChange={(e) => set("salaryMax", e.target.value)}
                placeholder="160000"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Currency</Label>
              <Select
                value={form.salaryCurrency}
                onValueChange={(v) => set("salaryCurrency", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["USD", "INR", "EUR", "GBP"].map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Per</Label>
              <Select
                value={form.salaryPeriod}
                onValueChange={(v) =>
                  set("salaryPeriod", v as "year" | "month" | "hour")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["year", "month", "hour"] as const).map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-soft">
          <legend className="px-2 font-display text-sm font-semibold">Details</legend>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Describe the role, your team, and what success looks like."
              className="min-h-[120px]"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="requirements">Requirements (one per line)</Label>
              <Textarea
                id="requirements"
                value={form.requirements}
                onChange={(e) => set("requirements", e.target.value)}
                placeholder={"3+ years with React\nStrong TypeScript"}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="benefits">Benefits (one per line)</Label>
              <Textarea
                id="benefits"
                value={form.benefits}
                onChange={(e) => set("benefits", e.target.value)}
                placeholder={"Health insurance\nRemote stipend"}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="skills">Skills (comma separated)</Label>
            <Input
              id="skills"
              value={form.skills}
              onChange={(e) => set("skills", e.target.value)}
              placeholder="React, TypeScript, Next.js"
            />
          </div>
        </fieldset>

        <Button type="submit" size="lg" className="w-full sm:w-auto">
          <Send className="h-4 w-4" strokeWidth={1.75} />
          Run safety check &amp; publish
        </Button>
      </div>

      {/* Live safety preview */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
          <ScanSearch className="h-4 w-4 text-primary" strokeWidth={1.75} />
          Live safety preview
        </div>
        {hasContent ? (
          <ScamAnalysis
            assessment={assessment}
            title="What applicants will see"
          />
        ) : (
          <div className="rounded-3xl border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            Start filling in the role and we&apos;ll scan it for scam signals in
            real time — exactly what applicants will see before they apply.
          </div>
        )}
        <p className="mt-3 px-1 text-xs text-muted-foreground">
          Postings that trigger strong fraud signals are blocked before they can
          go live. This protects applicants from the source.
        </p>
      </aside>
    </form>
  );
}
