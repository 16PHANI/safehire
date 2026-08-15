import { cn } from "@/lib/utils";

export function LogoMark({ className, size = 34 }: { className?: string; size?: number }) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden rounded-xl bezel-highlight",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <span className="absolute inset-0 bg-gradient-to-br from-primary to-accent" />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="relative"
        style={{ width: size * 0.6, height: size * 0.6 }}
      >
        <path
          d="M12 2.5 4.5 5.5v5.2c0 4.4 3.1 8.2 7.5 9.3 4.4-1.1 7.5-4.9 7.5-9.3V5.5L12 2.5Z"
          fill="white"
          fillOpacity="0.14"
          stroke="white"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="m8.6 12 2.3 2.3 4.5-4.6"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-lg font-semibold tracking-tight text-foreground">
        Safe<span className="text-primary">Hire</span>
      </span>
    </span>
  );
}
