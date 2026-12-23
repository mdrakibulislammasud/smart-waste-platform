"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

export function FloatingAssistant() {
  const pathname = usePathname();
  if (pathname === "/chat") return null;
  return (
    <Link href="/chat" aria-label="Open EcoCollect waste management assistant" title="Ask the EcoCollect assistant" className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-[60] grid size-14 place-items-center rounded-full bg-emerald-700 text-white shadow-xl shadow-emerald-950/25 transition hover:-translate-y-1 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 sm:bottom-6 sm:right-6">
      <MessageCircle size={23} aria-hidden="true" />
    </Link>
  );
}
