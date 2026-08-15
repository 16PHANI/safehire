"use client";

import * as React from "react";
import Link from "next/link";
import { ShieldCheck, X, ArrowRight } from "lucide-react";

const KEY = "safehire:safety-banner-dismissed";

export function SafetyBanner() {
  const [hidden, setHidden] = React.useState(true);

  React.useEffect(() => {
    setHidden(sessionStorage.getItem(KEY) === "1");
  }, []);

  if (hidden) return null;

  return (
    <div className="relative z-30 border-b border-primary/15 bg-primary/[0.06]">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 text-sm">
        <ShieldCheck
          className="hidden h-4 w-4 shrink-0 text-primary sm:block"
          strokeWidth={2}
        />
        <p className="min-w-0 flex-1 text-foreground/90">
          <span className="font-medium">SafeHire never asks you to pay for a job.</span>{" "}
          <span className="text-muted-foreground">
            Learn how to spot recruitment scams before you apply.
          </span>
        </p>
        <Link
          href="/safety"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium text-primary hover:underline"
        >
          Safety center
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </Link>
        <button
          type="button"
          aria-label="Dismiss safety notice"
          onClick={() => {
            sessionStorage.setItem(KEY, "1");
            setHidden(true);
          }}
          className="shrink-0 rounded-full p-1 text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
