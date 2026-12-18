import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(({ className, children, ...props }, ref) => <div className="relative">
  <select ref={ref} className={cn("h-11 w-full appearance-none rounded-xl border border-border bg-white px-4 pr-10 text-sm text-foreground shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 disabled:opacity-50 dark:bg-[hsl(var(--surface))]", className)} {...props}>{children}</select>
  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
</div>);
Select.displayName = "Select";
