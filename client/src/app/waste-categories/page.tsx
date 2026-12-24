
import { ArrowRight, Leaf, Recycle } from "lucide-react";
import { CategoryBrowser } from "@/components/categories/category-browser";
import { RequestCollectionCTA } from "@/components/site/request-collection-cta";

export default async function WasteCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const params = await searchParams;
  const focusId = typeof params.category === "string" ? params.category : undefined;

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#f2f8f1] py-20 sm:py-24">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-lime-200/30 blur-3xl" />

        <div className="container-page relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/80 px-4 py-2 text-xs font-bold text-emerald-800 shadow-sm">
            <Leaf size={15} />
            A greener future starts with us
          </div>

          <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.08] tracking-tight text-slate-900 sm:text-6xl">
            Every Waste Has a{" "}
            <span className="text-emerald-700">Better Way.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
            Not all waste belongs in the bin. Discover the materials we collect,
            learn how to sort them properly, and take a simple step towards a
            cleaner and more sustainable tomorrow.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <RequestCollectionCTA className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition hover:-translate-y-0.5 hover:bg-emerald-800">
              Request a Pickup
              <ArrowRight size={16} />
            </RequestCollectionCTA>

            <a
              href="#explore-categories"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-white px-6 py-3.5 text-sm font-bold text-emerald-800 transition hover:border-emerald-700 hover:bg-emerald-50"
            >
              Explore Materials
              <Recycle size={16} />
            </a>
          </div>

          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-emerald-900/10 pt-6 text-sm font-medium text-slate-600">
            <span className="flex items-center gap-2">
              <Leaf size={16} className="text-emerald-700" />
              Responsible Collection
            </span>
            <span className="flex items-center gap-2">
              <Recycle size={16} className="text-emerald-700" />
              Smarter Recycling
            </span>
            <span className="flex items-center gap-2">
              <ArrowRight size={16} className="text-emerald-700" />
              A Cleaner Community
            </span>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="explore-categories" className="section-pad scroll-mt-20">
        <div className="container-page">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">What We Collect</p>

              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                Explore Waste Categories
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
                Find out which materials are accepted, what you can include,
                and how much collection costs.
              </p>
            </div>

            <div className="flex w-fit items-center gap-3 rounded-2xl border border-emerald-900/10 bg-emerald-50/70 px-4 py-3">
              <div className="rounded-xl bg-white p-2 text-emerald-700 shadow-sm">
                <Recycle size={22} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Sort. Collect. Recycle.
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Make every material count
                </p>
              </div>
            </div>
          </div>

          <CategoryBrowser focusId={focusId} />
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative overflow-hidden bg-[#f5f9f4] py-16 sm:py-20">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-emerald-200/30 blur-3xl" />

        <div className="container-page relative">
          <div className="flex flex-col items-start justify-between gap-7 rounded-3xl border border-emerald-900/10 bg-white p-7 shadow-sm sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                <Leaf size={14} />
                Be part of the change
              </div>

              <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Ready to give your waste a new purpose?
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-500 sm:text-base">
                Let EcoCollect make responsible waste collection easier.
                Schedule a pickup and take one more step towards a cleaner
                environment.
              </p>
            </div>

            <RequestCollectionCTA className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-700/20 transition hover:-translate-y-0.5 hover:bg-emerald-800">
              Request a Pickup
              <ArrowRight size={16} />
            </RequestCollectionCTA>
          </div>
        </div>
      </section>
    </main>
  );
}
