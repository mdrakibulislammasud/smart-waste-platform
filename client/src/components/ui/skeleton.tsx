import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-lg bg-slate-200/80", className)} {...props}/>;
}
export function DashboardSkeleton() {
  return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-label="Loading dashboard" aria-busy="true">
    <div className="flex flex-wrap items-end justify-between gap-4"><div className="space-y-3"><Skeleton className="h-3 w-32"/><Skeleton className="h-9 w-64"/><Skeleton className="h-4 w-80 max-w-[80vw]"/></div><Skeleton className="h-11 w-36 rounded-xl"/></div>
    <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({length:6},(_,i)=><div key={i} className="rounded-2xl border bg-white p-5"><Skeleton className="h-4 w-28"/><Skeleton className="mt-5 h-8 w-24"/></div>)}</div>
    <div className="mt-7 rounded-2xl border bg-white p-5"><Skeleton className="h-5 w-48"/>{Array.from({length:4},(_,i)=><Skeleton key={i} className="mt-5 h-12 w-full"/>)}</div>
  </div>;
}
export function TableSkeleton() {
  return <div className="overflow-hidden rounded-2xl border bg-white p-4" aria-label="Loading table" aria-busy="true">{Array.from({length:6},(_,i)=><div key={i} className="flex gap-3 border-b py-4 last:border-0"><Skeleton className="h-4 w-1/4"/><Skeleton className="h-4 flex-1"/><Skeleton className="h-4 w-20"/></div>)}</div>;
}
export function FormSkeleton() {
  return <div className="rounded-2xl border bg-white p-5" aria-label="Loading form" aria-busy="true">{Array.from({length:4},(_,i)=><div key={i} className="mb-5"><Skeleton className="mb-2 h-4 w-28"/><Skeleton className="h-11 w-full rounded-xl"/></div>)}<Skeleton className="h-11 w-36 rounded-xl"/></div>;
}
