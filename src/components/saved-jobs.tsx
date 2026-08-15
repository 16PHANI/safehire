"use client";

import * as React from "react";

const STORAGE_KEY = "safehire:saved-jobs";

interface SavedJobsContext {
  ids: string[];
  ready: boolean;
  isSaved: (id: string) => boolean;
  toggle: (id: string) => void;
  clear: () => void;
}

const Ctx = React.createContext<SavedJobsContext | null>(null);

export function SavedJobsProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = React.useState<string[]>([]);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setIds(JSON.parse(raw));
    } catch {
      /* ignore malformed storage */
    }
    setReady(true);
  }, []);

  const persist = React.useCallback((next: string[]) => {
    setIds(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage may be unavailable */
    }
  }, []);

  const toggle = React.useCallback(
    (id: string) => {
      setIds((prev) => {
        const next = prev.includes(id)
          ? prev.filter((x) => x !== id)
          : [id, ...prev];
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    },
    [],
  );

  const clear = React.useCallback(() => persist([]), [persist]);

  const value = React.useMemo<SavedJobsContext>(
    () => ({ ids, ready, isSaved: (id) => ids.includes(id), toggle, clear }),
    [ids, ready, toggle, clear],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSavedJobs(): SavedJobsContext {
  const ctx = React.useContext(Ctx);
  if (!ctx) {
    throw new Error("useSavedJobs must be used within a SavedJobsProvider");
  }
  return ctx;
}
