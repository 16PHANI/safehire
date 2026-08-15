"use client";

import * as React from "react";
import {
  Search,
  SlidersHorizontal,
  X,
  ShieldCheck,
  ShieldAlert,
  Inbox,
} from "lucide-react";
import { JobCard } from "@/components/job-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  filterJobs,
  type Facets,
  type JobFilters,
  type JobWithRisk,
  type SortKey,
} from "@/lib/jobs";
import {
  EMPLOYMENT_LABEL,
  EXPERIENCE_LABEL,
  LOCATION_LABEL,
} from "@/lib/labels";
import { cn } from "@/lib/utils";
import type {
  EmploymentType,
  ExperienceLevel,
  JobCategory,
  LocationType,
} from "@/lib/types";

const SORT_LABELS: Record<SortKey, string> = {
  relevance: "Most relevant",
  newest: "Newest first",
  "salary-desc": "Salary: high to low",
  "salary-asc": "Salary: low to high",
};

const SALARY_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "Any salary" },
  { value: 60000, label: "$60k+ / yr" },
  { value: 100000, label: "$100k+ / yr" },
  { value: 150000, label: "$150k+ / yr" },
  { value: 200000, label: "$200k+ / yr" },
];

function toggle<T>(arr: T[], value: T): T[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

function CheckPill({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-all duration-200",
        active
          ? "border-primary/40 bg-primary/10 text-primary"
          : "border-border bg-background/40 text-muted-foreground hover:border-foreground/20 hover:text-foreground",
      )}
    >
      {children}
      {typeof count === "number" && (
        <span className={cn("text-xs", active ? "text-primary/70" : "text-muted-foreground/60")}>
          {count}
        </span>
      )}
    </button>
  );
}

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </h4>
      {children}
    </div>
  );
}

function FiltersPanel({
  filters,
  setFilters,
  facets,
}: {
  filters: JobFilters;
  setFilters: React.Dispatch<React.SetStateAction<JobFilters>>;
  facets: Facets;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background/40 p-4">
        <label className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm font-medium">
            <ShieldCheck className="h-4 w-4 text-success" strokeWidth={2} />
            Verified employers only
          </span>
          <Switch
            checked={filters.verifiedOnly}
            onCheckedChange={(v) =>
              setFilters((f) => ({ ...f, verifiedOnly: v }))
            }
          />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm font-medium">
            <ShieldAlert className="h-4 w-4 text-warning" strokeWidth={2} />
            Hide flagged jobs
          </span>
          <Switch
            checked={filters.hideFlagged}
            onCheckedChange={(v) => setFilters((f) => ({ ...f, hideFlagged: v }))}
          />
        </label>
      </div>

      <FilterSection title="Category">
        <div className="flex flex-wrap gap-2">
          {facets.categories.map((c) => (
            <CheckPill
              key={c.value}
              active={filters.categories.includes(c.value)}
              count={c.count}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  categories: toggle(f.categories, c.value as JobCategory),
                }))
              }
            >
              {c.value}
            </CheckPill>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Work style">
        <div className="flex flex-wrap gap-2">
          {facets.locationTypes.map((l) => (
            <CheckPill
              key={l.value}
              active={filters.locationTypes.includes(l.value)}
              count={l.count}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  locationTypes: toggle(f.locationTypes, l.value as LocationType),
                }))
              }
            >
              {LOCATION_LABEL[l.value]}
            </CheckPill>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Employment type">
        <div className="flex flex-wrap gap-2">
          {facets.employmentTypes.map((e) => (
            <CheckPill
              key={e.value}
              active={filters.employmentTypes.includes(e.value)}
              count={e.count}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  employmentTypes: toggle(
                    f.employmentTypes,
                    e.value as EmploymentType,
                  ),
                }))
              }
            >
              {EMPLOYMENT_LABEL[e.value]}
            </CheckPill>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Experience">
        <div className="flex flex-wrap gap-2">
          {facets.experienceLevels.map((x) => (
            <CheckPill
              key={x.value}
              active={filters.experienceLevels.includes(x.value)}
              count={x.count}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  experienceLevels: toggle(
                    f.experienceLevels,
                    x.value as ExperienceLevel,
                  ),
                }))
              }
            >
              {EXPERIENCE_LABEL[x.value]}
            </CheckPill>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Minimum salary">
        <Select
          value={String(filters.minSalary)}
          onValueChange={(v) =>
            setFilters((f) => ({ ...f, minSalary: Number(v) }))
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SALARY_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={String(o.value)}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterSection>
    </div>
  );
}

export function JobBoard({
  jobs,
  facets,
  initialFilters,
}: {
  jobs: JobWithRisk[];
  facets: Facets;
  initialFilters?: Partial<JobFilters>;
}) {
  const [filters, setFilters] = React.useState<JobFilters>({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const results = React.useMemo(
    () => filterJobs(jobs, filters),
    [jobs, filters],
  );
  const activeCount = countActiveFilters(filters);

  const clearAll = () => setFilters({ ...DEFAULT_FILTERS });

  return (
    <div id="board" className="scroll-mt-24">
      {/* Search + sort bar */}
      <div className="sticky top-[68px] z-20 -mx-2 mb-6 rounded-3xl border border-border bg-background/80 p-2.5 shadow-soft backdrop-blur-xl sm:mx-0">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.75}
            />
            <Input
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              placeholder="Search role, company, or skill…"
              className="h-11 border-transparent bg-muted/60 pl-10 shadow-none focus-visible:bg-background"
              aria-label="Search jobs"
            />
            {filters.q && (
              <button
                type="button"
                onClick={() => setFilters((f) => ({ ...f, q: "" }))}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile filters trigger */}
            <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="default" className="lg:hidden">
                  <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} />
                  Filters
                  {activeCount > 0 && (
                    <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
                      {activeCount}
                    </span>
                  )}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[85vh] max-w-md overflow-y-auto">
                <DialogTitle>Filters</DialogTitle>
                <div className="mt-4">
                  <FiltersPanel
                    filters={filters}
                    setFilters={setFilters}
                    facets={facets}
                  />
                </div>
                <div className="mt-6 flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={clearAll}>
                    Clear all
                  </Button>
                  <Button className="flex-1" onClick={() => setMobileOpen(false)}>
                    Show {results.length} jobs
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Select
              value={filters.sort}
              onValueChange={(v) =>
                setFilters((f) => ({ ...f, sort: v as SortKey }))
              }
            >
              <SelectTrigger className="h-11 w-full min-w-[168px] border-transparent bg-muted/60 sm:w-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {SORT_LABELS[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-[150px] max-h-[calc(100vh-170px)] overflow-y-auto pr-1">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold">Filters</h3>
              {activeCount > 0 && (
                <button
                  onClick={clearAll}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
            <FiltersPanel
              filters={filters}
              setFilters={setFilters}
              facets={facets}
            />
          </div>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {results.length}
              </span>{" "}
              {results.length === 1 ? "role" : "roles"}
              {activeCount > 0 && (
                <span> · filtered from {jobs.length}</span>
              )}
            </p>
          </div>

          {/* Active filter chips */}
          {activeCount > 0 && (
            <div className="mb-5 flex flex-wrap gap-2">
              {filters.q.trim() && (
                <FilterChip
                  label={`“${filters.q.trim()}”`}
                  onRemove={() => setFilters((f) => ({ ...f, q: "" }))}
                />
              )}
              {filters.verifiedOnly && (
                <FilterChip
                  label="Verified only"
                  onRemove={() =>
                    setFilters((f) => ({ ...f, verifiedOnly: false }))
                  }
                />
              )}
              {filters.hideFlagged && (
                <FilterChip
                  label="Hiding flagged"
                  onRemove={() =>
                    setFilters((f) => ({ ...f, hideFlagged: false }))
                  }
                />
              )}
              {filters.categories.map((c) => (
                <FilterChip
                  key={c}
                  label={c}
                  onRemove={() =>
                    setFilters((f) => ({
                      ...f,
                      categories: f.categories.filter((x) => x !== c),
                    }))
                  }
                />
              ))}
              {filters.locationTypes.map((l) => (
                <FilterChip
                  key={l}
                  label={LOCATION_LABEL[l]}
                  onRemove={() =>
                    setFilters((f) => ({
                      ...f,
                      locationTypes: f.locationTypes.filter((x) => x !== l),
                    }))
                  }
                />
              ))}
              {filters.employmentTypes.map((e) => (
                <FilterChip
                  key={e}
                  label={EMPLOYMENT_LABEL[e]}
                  onRemove={() =>
                    setFilters((f) => ({
                      ...f,
                      employmentTypes: f.employmentTypes.filter((x) => x !== e),
                    }))
                  }
                />
              ))}
              {filters.experienceLevels.map((x) => (
                <FilterChip
                  key={x}
                  label={EXPERIENCE_LABEL[x]}
                  onRemove={() =>
                    setFilters((f) => ({
                      ...f,
                      experienceLevels: f.experienceLevels.filter(
                        (y) => y !== x,
                      ),
                    }))
                  }
                />
              ))}
              {filters.minSalary > 0 && (
                <FilterChip
                  label={
                    SALARY_OPTIONS.find((o) => o.value === filters.minSalary)
                      ?.label ?? "Salary"
                  }
                  onRemove={() => setFilters((f) => ({ ...f, minSalary: 0 }))}
                />
              )}
            </div>
          )}

          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-muted/30 px-6 py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <Inbox className="h-7 w-7 text-muted-foreground" strokeWidth={1.5} />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">
                No roles match your filters
              </h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Try removing a filter or broadening your search to see more
                opportunities.
              </p>
              <Button variant="outline" className="mt-5" onClick={clearAll}>
                Clear all filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {results.map((job, i) => (
                <JobCard key={job.id} job={job} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <Badge variant="muted" className="gap-1 py-1 pl-2.5 pr-1.5">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="rounded-full p-0.5 hover:bg-foreground/10"
      >
        <X className="h-3 w-3" strokeWidth={2} />
      </button>
    </Badge>
  );
}
