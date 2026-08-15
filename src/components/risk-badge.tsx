import { ShieldCheck, ShieldAlert, OctagonAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { RISK_STYLE } from "@/lib/labels";
import type { RiskLevel } from "@/lib/types";

const ICON = {
  clear: ShieldCheck,
  caution: ShieldAlert,
  "high-risk": OctagonAlert,
} as const;

export function RiskBadge({
  level,
  full = false,
  className,
}: {
  level: RiskLevel;
  full?: boolean;
  className?: string;
}) {
  const style = RISK_STYLE[level];
  const Icon = ICON[level];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        style.badge,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      {full ? style.label : style.short}
    </span>
  );
}
