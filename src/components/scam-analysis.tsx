import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { RISK_STYLE } from "@/lib/labels";
import { SEVERITY_LABEL } from "@/lib/scam";
import { RiskBadge } from "@/components/risk-badge";
import type { ScamAssessment, ScamSeverity } from "@/lib/types";

const SEVERITY_DOT: Record<ScamSeverity, string> = {
  high: "bg-danger",
  medium: "bg-warning",
  low: "bg-muted-foreground",
};

export function ScamAnalysis({
  assessment,
  className,
  title = "Trust & safety scan",
}: {
  assessment: ScamAssessment;
  className?: string;
  title?: string;
}) {
  const style = RISK_STYLE[assessment.level];

  return (
    <div
      className={cn(
        "rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {title}
          </p>
          <div className="mt-2">
            <RiskBadge level={assessment.level} full />
          </div>
        </div>
        <div className="text-right">
          <p className={cn("font-display text-2xl font-semibold tabular-nums", style.text)}>
            {assessment.score}
            <span className="text-sm font-normal text-muted-foreground">/100</span>
          </p>
          <p className="text-[11px] text-muted-foreground">risk score</p>
        </div>
      </div>

      {/* score meter */}
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", style.dot)}
          style={{ width: `${Math.max(4, assessment.score)}%` }}
        />
      </div>

      <p className="mt-4 text-sm text-muted-foreground">{assessment.summary}</p>

      {assessment.signals.length === 0 ? (
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-success/[0.07] p-4 ring-1 ring-inset ring-success/15">
          <ShieldCheck className="h-5 w-5 shrink-0 text-success" strokeWidth={2} />
          <p className="text-sm text-foreground/80">
            No common scam signals were detected. Always verify the employer and
            never share money or financial details.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {assessment.signals.map((signal) => (
            <li
              key={signal.id}
              className="rounded-2xl border border-border bg-background/40 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "h-2 w-2 shrink-0 rounded-full",
                      SEVERITY_DOT[signal.severity],
                    )}
                  />
                  <span className="text-sm font-medium text-foreground">
                    {signal.label}
                  </span>
                </div>
                <span className="shrink-0 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  {SEVERITY_LABEL[signal.severity]}
                </span>
              </div>
              <p className="mt-2 pl-[18px] text-sm text-muted-foreground">
                {signal.explanation}
              </p>
              {signal.evidence.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 pl-[18px]">
                  {signal.evidence.map((ev, i) => (
                    <code
                      key={i}
                      className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
                    >
                      {ev}
                    </code>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
