import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
export function ErrorState({ title = "Something went wrong", description = "We couldn't load this information. Please try again.", onRetry, retryLabel = "Try again", icon }: { title?: string; description?: string; onRetry?: () => void; retryLabel?: string; icon?: ReactNode }) {
  return <div role="alert" className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-danger/20 bg-danger/5 px-6 py-10 text-center dark:border-danger/30 dark:bg-danger/10">
    <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-danger/10 text-danger dark:bg-danger/20">{icon ?? <AlertCircle className="size-5" />}</div>
    <h3 className="font-display text-lg font-semibold">{title}</h3><p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
    {onRetry && <Button className="mt-5" size="sm" variant="outline" onClick={onRetry}>{retryLabel}</Button>}
  </div>;
}
