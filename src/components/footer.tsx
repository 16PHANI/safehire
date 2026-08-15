import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/", label: "Find jobs" },
      { href: "/post", label: "Post a job" },
      { href: "/saved", label: "Saved jobs" },
      { href: "/docs", label: "Documentation" },
    ],
  },
  {
    title: "Trust & Safety",
    links: [
      { href: "/safety", label: "Safety center" },
      { href: "/safety#red-flags", label: "Spot a scam" },
      { href: "/safety#report", label: "Report a job" },
      { href: "/about", label: "About SafeHire" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              A modern job board with a built-in trust &amp; safety layer that
              flags recruitment scams before they reach you.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success ring-1 ring-inset ring-success/20">
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
              Every posting is scanned for fraud signals
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-foreground">{col.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} SafeHire. A portfolio project — companies
            and postings are fictional.
          </p>
          <p>
            Built with Next.js, TypeScript &amp; a Python data pipeline.
          </p>
        </div>
      </div>
    </footer>
  );
}
