"use client";

import Link from "next/link";
import { Bookmark, ArrowRight, Trash2 } from "lucide-react";
import { JobCard } from "@/components/job-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSavedJobs } from "@/components/saved-jobs";
import { getAllJobs } from "@/lib/jobs";

export function SavedJobsList() {
  const { ids, ready, clear } = useSavedJobs();
  const all = getAllJobs();
  const saved = ids
    .map((id) => all.find((j) => j.id === id))
    .filter((j): j is NonNullable<typeof j> => Boolean(j));

  if (!ready) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-56 rounded-3xl" />
        ))}
      </div>
    );
  }

  if (saved.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-muted/30 px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
          <Bookmark className="h-7 w-7 text-muted-foreground" strokeWidth={1.5} />
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold">
          No saved jobs yet
        </h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Tap the bookmark on any role to save it here for later. Your saved jobs
          stay on this device.
        </p>
        <Button asChild className="mt-5">
          <Link href="/#board">
            Browse jobs
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{saved.length}</span>{" "}
          saved {saved.length === 1 ? "role" : "roles"}
        </p>
        <Button variant="ghost" size="sm" onClick={clear}>
          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
          Clear all
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {saved.map((job, i) => (
          <JobCard key={job.id} job={job} index={i} />
        ))}
      </div>
    </div>
  );
}
