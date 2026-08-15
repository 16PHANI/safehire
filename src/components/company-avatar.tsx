import { cn, hueFromString, initials } from "@/lib/utils";

export function CompanyAvatar({
  name,
  className,
  size = 44,
}: {
  name: string;
  className?: string;
  size?: number;
}) {
  const hue = hueFromString(name);
  return (
    <div
      className={cn(
        "relative flex shrink-0 select-none items-center justify-center rounded-2xl font-display font-semibold text-white shadow-soft bezel-highlight",
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        background: `linear-gradient(135deg, hsl(${hue} 68% 56%), hsl(${(hue + 38) % 360} 70% 44%))`,
      }}
      aria-hidden
    >
      {initials(name)}
    </div>
  );
}
