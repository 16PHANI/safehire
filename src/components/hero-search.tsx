"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const POPULAR = ["React", "Python", "Design", "Remote", "Data", "Product"];

export function HeroSearch({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const [q, setQ] = React.useState(initialQuery);

  function go(query: string) {
    const trimmed = query.trim();
    router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}#board` : "/#board");
  }

  return (
    <div className="w-full max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className="group flex items-center gap-2 rounded-full border border-border bg-card/80 p-2 shadow-lift backdrop-blur-xl"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 30+ roles — try “Python” or “Remote”"
            aria-label="Search jobs"
            className="h-11 w-full rounded-full border-0 bg-transparent pl-11 pr-3 text-sm outline-none placeholder:text-muted-foreground/70"
          />
        </div>
        <Button type="submit" className="shrink-0">
          Search
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary-foreground/15 transition-transform duration-300 ease-spring group-focus-within:translate-x-0.5">
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        </Button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Popular:</span>
        {POPULAR.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => {
              setQ(term);
              go(term);
            }}
            className="rounded-full border border-border bg-background/50 px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
