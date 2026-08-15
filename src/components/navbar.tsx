"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Menu, Plus, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useSavedJobs } from "@/components/saved-jobs";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Find jobs" },
  { href: "/safety", label: "Trust & Safety" },
  { href: "/post", label: "Post a job" },
  { href: "/docs", label: "Docs" },
];

export function Navbar() {
  const pathname = usePathname();
  const { ids, ready } = useSavedJobs();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-3 sm:pt-4">
        <nav className="flex w-full items-center justify-between gap-2 rounded-full border border-border/70 bg-background/70 py-2 pl-4 pr-2 shadow-soft backdrop-blur-xl">
          <Link href="/" className="shrink-0" aria-label="SafeHire home">
            <Logo />
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {isActive(link.href) && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-full bg-muted"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/saved"
              aria-label="Saved jobs"
              className="relative hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-background/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              <Bookmark className="h-4 w-4" strokeWidth={1.75} />
              {ready && ids.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {ids.length}
                </span>
              )}
            </Link>
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <Button asChild size="sm" className="hidden md:inline-flex">
              <Link href="/post">
                <Plus className="h-4 w-4" strokeWidth={2} />
                Post a job
              </Link>
            </Button>

            {/* Mobile toggle */}
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/60 text-foreground md:hidden"
            >
              {open ? (
                <X className="h-5 w-5" strokeWidth={1.75} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile overlay menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-0 z-30 bg-background/90 backdrop-blur-xl md:hidden"
          >
            <div className="flex h-full flex-col gap-2 px-6 pb-10 pt-28">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * i + 0.05, ease: [0.32, 0.72, 0, 1] }}
                >
                  <Link
                    href={link.href}
                    className={cn(
                      "block border-b border-border py-4 font-display text-2xl font-medium",
                      isActive(link.href) ? "text-primary" : "text-foreground",
                    )}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 * NAV_LINKS.length + 0.05 }}
                className="mt-6 flex items-center gap-3"
              >
                <Button asChild className="flex-1">
                  <Link href="/post">
                    <Plus className="h-4 w-4" strokeWidth={2} />
                    Post a job
                  </Link>
                </Button>
                <Link
                  href="/saved"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium"
                >
                  <Bookmark className="h-4 w-4" strokeWidth={1.75} />
                  Saved{ready && ids.length > 0 ? ` (${ids.length})` : ""}
                </Link>
                <ThemeToggle />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
