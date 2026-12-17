import { Skeleton, TableSkeleton } from "@/components/ui/skeleton";
export default function Loading() { return <main className="mx-auto min-h-[65vh] max-w-4xl px-4 py-10 sm:px-6"><Skeleton className="h-9 w-56"/><Skeleton className="mt-3 h-4 w-80 max-w-full"/><Skeleton className="mt-7 h-12 w-full"/><div className="mt-5"><TableSkeleton /></div></main>; }

