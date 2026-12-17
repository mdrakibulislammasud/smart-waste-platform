import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
export default function NotFound() {
  return <main className="grid min-h-[65vh] place-items-center px-4 py-16"><div className="max-w-lg text-center"><span className="mx-auto grid size-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-700"><SearchX size={30}/></span><p className="mt-6 text-sm font-bold uppercase tracking-[.2em] text-emerald-700">Error 404</p><h1 className="mt-2 text-3xl font-extrabold text-slate-950">Page not found</h1><p className="mt-3 text-slate-600">The page may have moved, or the link may be incorrect.</p><Link href="/" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white"><ArrowLeft size={16}/> Back to home</Link></div></main>;
}
