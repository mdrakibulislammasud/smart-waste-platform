import Link from "next/link";
import { ArrowRight, Leaf, Recycle, ShieldCheck, Truck, Users, Wallet } from "lucide-react";
import { RequestCollectionCTA } from "@/components/site/request-collection-cta";

export const metadata = {
  title: "About Us | EcoCollect",
  description: "Learn how EcoCollect makes waste collection and recycling simple for households and businesses.",
};

const values = [
  { icon: Truck, title: "Convenient collection", text: "Households and businesses request a pickup online and track it from request to recycling." },
  { icon: Recycle, title: "Real recycling", text: "Every kilogram is weighed, sorted into recyclable and non-recyclable material and recorded." },
  { icon: Wallet, title: "Transparent pricing", text: "Admin-defined prices per kilogram are visible before you book. The final fee is based on the weight the operator records." },
  { icon: ShieldCheck, title: "Accountable workflow", text: "Admin approval, operator assignment, verified payment and recycling records keep every handoff visible." },
  { icon: Users, title: "Three clear roles", text: "Customers request, operators collect and process, and admins manage the whole platform." },
  { icon: Leaf, title: "Less improper disposal", text: "Making collection easier encourages recycling and reduces waste dumped in the wrong place." },
];

export default function AboutPage() {
  return (
    <main className="bg-white">
      <section className="section-pad bg-[#f2f8f1]">
        <div className="container-page max-w-4xl">
          <p className="eyebrow">About Us</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-[#102b20] sm:text-5xl">
            Making waste collection and recycling <span className="text-emerald-700">simple for everyone.</span>
          </h1>
          <p className="mt-6 max-w-2xl leading-8 text-slate-600">
            EcoCollect is a Smart Waste Collection &amp; Recycling Platform. Households and businesses request waste collection,
            and a waste management company manages collection, sorting and recycling in one place. Our goal is to make
            collection easier, encourage recycling and reduce improper waste disposal.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <RequestCollectionCTA className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-800">
              Request Waste Pickup <ArrowRight size={17} />
            </RequestCollectionCTA>
            <Link href="/services" className="inline-flex items-center gap-2 rounded-full border border-emerald-700 px-6 py-3.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50">
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-page">
          <h2 className="text-3xl font-black tracking-tight text-[#14291f] sm:text-4xl">What we stand for</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-3xl border border-emerald-950/10 bg-white p-7 shadow-[0_12px_38px_rgba(15,50,30,.05)]">
                <span className="grid size-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><Icon size={21} /></span>
                <h3 className="mt-5 text-lg font-extrabold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
