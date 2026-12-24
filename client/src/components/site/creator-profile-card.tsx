
import Image from "next/image";
import { Github, Linkedin, MapPin, ShieldCheck } from "lucide-react";
import { creatorProfile } from "@/lib/creator-profile";

export default function CreatorProfileCard() {
  return (
    <section
      aria-label="EcoCollect AI creator profile"
      className="w-full max-w-xl overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm"
    >
      <div className="h-2 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500" />

      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="relative mx-auto size-24 shrink-0 overflow-hidden rounded-2xl border-2 border-emerald-100 shadow-sm sm:mx-0 sm:size-28">
          <Image
            src={creatorProfile.image}
            alt={creatorProfile.name}
            fill
            sizes="112px"
            className="object-cover"
          />
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            <ShieldCheck size={13} />
            Creator
          </div>

          <h3 className="text-lg font-extrabold text-slate-900">
            {creatorProfile.name}
          </h3>

          <p className="mt-1 text-sm font-medium text-emerald-700">
            {creatorProfile.role}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {creatorProfile.designation}
          </p>

          <p className="mt-2 flex items-center justify-center gap-1 text-xs text-slate-500 sm:justify-start">
            <MapPin size={13} />
            {creatorProfile.location}
          </p>

          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            <a
              href={creatorProfile.socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              <Linkedin size={14} />
              LinkedIn
            </a>

            <a
              href={creatorProfile.socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              <Github size={14} />
              GitHub
            </a>
          </div>
        </div>
      </div>

      <p className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-center text-xs leading-5 text-slate-500 sm:text-left">
        {creatorProfile.about}
      </p>
    </section>
  );
}
