import * as React from "react";
import { cn } from "@/lib/utils";
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, type = "text", ...props }, ref) => <input ref={ref} type={type} className={cn("flex h-11 w-full rounded-xl border border-border bg-white px-4 py-2 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[hsl(var(--surface))]", className)} {...props} />);
Input.displayName = "Input";
