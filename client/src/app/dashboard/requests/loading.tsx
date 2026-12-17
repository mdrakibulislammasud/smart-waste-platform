import { TableSkeleton } from "@/components/ui/skeleton";
export default function Loading() { return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><div className="mb-6 h-8 w-64 animate-pulse rounded bg-slate-200"/><TableSkeleton/></main>; }
