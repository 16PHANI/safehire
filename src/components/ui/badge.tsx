import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary/10 text-primary ring-1 ring-inset ring-primary/15",
        secondary: "bg-secondary text-secondary-foreground",
        muted: "bg-muted text-muted-foreground ring-1 ring-inset ring-border",
        outline: "text-foreground ring-1 ring-inset ring-border",
        success: "bg-success/10 text-success ring-1 ring-inset ring-success/20",
        warning: "bg-warning/10 text-warning ring-1 ring-inset ring-warning/25",
        danger: "bg-danger/10 text-danger ring-1 ring-inset ring-danger/25",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
