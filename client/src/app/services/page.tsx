
import Link from "next/link";
import { RequestCollectionCTA } from "@/components/site/request-collection-cta";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  ClipboardCheck,
  Recycle,
  Scale,
  Truck,
  Wallet,
  ShieldCheck,
  Leaf,
} from "lucide-react";

import { CategoryBrowser } from "@/components/categories/category-browser";

const offerings = [
  {
    icon: CalendarClock,
    title: "Flexible pickup scheduling",
    description:
      "Submit a collection request with your address, service area and preferred date and time. Your request stays visible as it moves through the collection process.",
  },
  {
    icon: Truck,
    title: "Doorstep waste collection",
    description:
      "An assigned operator coordinates the visit and records collection details, so you know when your materials have been picked up.",
  },
  {
    icon: Scale,
    title: "Verified weight & fair charges",
    description:
      "Estimated quantities help plan a pickup. Final collection charges are calculated using actual recorded weights and saved category rates.",
  },
  {
    icon: Recycle,
    title: "Material sorting & processing",
    description:
      "Collected materials can be separated into recyclable and non-recyclable portions, with processing progress recorded for each category item.",
  },
  {
    icon: Wallet,
    title: "Secure payment tracking",
    description:
      "Review the final amount after collection and follow payment status through the platform.",
  },
  {
    icon: ClipboardCheck,
    title: "Request history & updates",
    description:
      "Keep track of request status changes and important collection milestones from your account.",
  },
];

const steps = [
  {
    number: "01",
    title: "Prepare",
    description: "Check which waste categories are active and accepted.",
  },
  {
    number: "02",
    title: "Request",
    description: "Choose your area, address and preferred collection slot.",
  },
  {
    number: "03",
    title: "Confirm",
    description: "The operator records actual weight and collection details.",
  },
  {
    number: "04",
    title: "Complete",
    description: "Pay the confirmed fee and follow processing progress.",
  },
];

export default function ServicesPage() {
  return (
    <main className="overflow-hidden">
      {/* Hero */}
      <section className="bg-[#f2f8f1] py-16 sm:py-20 lg:py-28">
        <div className="container-page">
          <p className="eyebrow">Our services</p>

          <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            Waste collection,{" "}
            <span className="text-emerald-700">
              made more thoughtful.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:mt-6 sm:text-lg sm:leading-8">
            From booking a pickup to tracking processing, EcoCollect brings
            the essential steps of responsible waste collection into one
            clear experience.
          </p>

          <RequestCollectionCTA
            className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 sm:mt-8 sm:px-7"
          >
            Request a collection
            <ArrowRight size={17} />
          </RequestCollectionCTA>
        </div>
      </section>

      {/* Service offerings */}
      <section className="section-pad">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">A connected service</p>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Everything around a better pickup.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              A practical service journey that helps customers and
              collection teams stay on the same page.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
            {offerings.map(({ icon: Icon, title, description }, index) => (
              <article
                key={title}
                className="rounded-3xl border border-emerald-950/5 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/5 sm:rounded-[1.7rem] sm:p-7"
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-800">
                  <Icon size={23} />
                </span>

                <p className="mt-5 text-xs font-bold text-emerald-700 sm:mt-6">
                  SERVICE 0{index + 1}
                </p>

                <h3 className="mt-2 text-lg font-extrabold sm:text-xl">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic waste categories */}
      <section className="bg-[#f5f9f4] py-16 sm:py-20">
        <div className="container-page">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800">
              <Leaf size={24} />
            </span>

            <p className="eyebrow mt-5">Accepted materials</p>

            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
              What can we collect?
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              Explore the active waste categories currently available
              for collection. Category information and pricing are
              managed through the platform.
            </p>
          </div>

          <CategoryBrowser compact />

          <div className="mt-8 text-center">
            <Link
              href="/waste-categories"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-emerald-800/20 bg-white px-6 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
            >
              View all waste categories
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-24 bg-white py-16 sm:py-20"
      >
        <div className="container-page grid gap-9 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div>
            <p className="eyebrow">How it works</p>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Four steps. One cleaner routine.
            </h2>

            <p className="mt-5 text-sm leading-7 text-slate-500 sm:text-base">
              Start with a customer account to request and manage your
              collections.
            </p>

            <Link
              href="/waste-categories"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 transition hover:gap-3 sm:mt-7"
            >
              See accepted categories
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {steps.map((step) => (
              <article
                key={step.number}
                className="rounded-3xl border border-emerald-950/5 bg-[#f8fbf7] p-5 sm:p-6"
              >
                <span className="text-3xl font-black text-emerald-200">
                  {step.number}
                </span>

                <h3 className="mt-4 font-extrabold">
                  {step.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-page py-14 sm:py-20">
        <div className="flex flex-col items-start justify-between gap-7 rounded-3xl bg-[#102b20] p-6 text-white sm:rounded-[2rem] sm:p-9 lg:flex-row lg:items-center lg:p-12">
          <div>
            <ShieldCheck className="text-emerald-300" size={28} />

            <h2 className="mt-4 text-2xl font-black sm:text-3xl">
              Ready to arrange a pickup?
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-100/65">
              Create an account to request a collection and follow its
              progress.
            </p>
          </div>

          <RequestCollectionCTA
            className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 py-3.5 text-sm font-extrabold text-emerald-950 transition hover:bg-emerald-300 sm:w-auto"
          >
            Get started
            <ArrowRight size={16} />
          </RequestCollectionCTA>
        </div>
      </section>
    </main>
  );
}
