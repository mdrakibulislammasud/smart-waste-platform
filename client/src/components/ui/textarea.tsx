import * as React from "react";
import { cn } from "@/lib/utils";
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => <textarea ref={ref} className={cn("min-h-28 w-full resize-y rounded-xl border border-border bg-white px-4 py-3 text-sm text-foreground shadow-sm outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 disabled:opacity-50 dark:bg-[hsl(var(--surface))]", className)} {...props} />);
Textarea.displayName = "Textarea";
