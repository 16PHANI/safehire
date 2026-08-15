"use client";

import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSavedJobs } from "@/components/saved-jobs";

export function SaveButton({
  jobId,
  withLabel = false,
  className,
}: {
  jobId: string;
  withLabel?: boolean;
  className?: string;
}) {
  const { isSaved, toggle } = useSavedJobs();
  const saved = isSaved(jobId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved jobs" : "Save this job"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(jobId);
      }}
      className={cn(
        "inline-flex items-center gap-2 rounded-full transition-all duration-300 ease-spring active:scale-95",
        withLabel
          ? "h-11 border border-border bg-background/60 px-5 text-sm font-medium hover:bg-muted"
          : "h-9 w-9 justify-center border border-border bg-background/70 backdrop-blur hover:bg-muted",
        saved && "border-primary/30 text-primary",
        className,
      )}
    >
      <Bookmark
        className={cn("h-4 w-4 transition-all", saved && "fill-primary text-primary")}
        strokeWidth={1.75}
      />
      {withLabel && <span>{saved ? "Saved" : "Save job"}</span>}
    </button>
  );
}
