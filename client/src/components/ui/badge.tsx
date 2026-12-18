import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const badgeVariants = cva("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide", { variants: { variant: {
  default: "bg-muted text-foreground", success: "bg-success/10 text-success dark:bg-success/15 dark:text-success",
  warning: "bg-warning/10 text-warning dark:bg-warning/15 dark:text-warning", danger: "bg-danger/10 text-danger dark:bg-danger/15 dark:text-danger",
  info: "bg-info/10 text-info dark:bg-info/15 dark:text-info", outline: "border border-border text-foreground",
}, }, defaultVariants: { variant: "default" } });
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}
export function Badge({ className, variant, ...props }: BadgeProps) { return <span className={cn(badgeVariants({ variant }), className)} {...props} />; }
