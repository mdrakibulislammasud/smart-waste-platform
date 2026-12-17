"use client";
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en"><body className="grid min-h-screen place-items-center bg-slate-50 px-4"><main className="max-w-md rounded-3xl border bg-white p-8 text-center shadow-sm"><p className="text-xs font-bold uppercase tracking-[.2em] text-rose-600">Error 500</p><h1 className="mt-3 text-2xl font-extrabold text-slate-950">Something went wrong</h1><p className="mt-2 text-sm leading-6 text-slate-600">An unexpected error occurred. Please try again.</p><button onClick={() => reset()} className="mt-6 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white">Try again</button></main></body></html>;
}
