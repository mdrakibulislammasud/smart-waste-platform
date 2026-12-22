
import { ArrowRight, Recycle } from "lucide-react";
import { CategoryBrowser } from "@/components/categories/category-browser";
import { RequestCollectionCTA } from "@/components/site/request-collection-cta";

export default function WasteCategoriesPage() {
  return (
    <main>
      {/* Hero Section */}
      <section className="bg-[#f2f8f1] py-20 sm:py-24">
        <div className="container-page">
          <p className="eyebrow">Waste categories</p>

          <h1 className="mt-4 max-w-3xl text-5xl font-black tracking-tight sm:text-6xl">
            Know your waste.{" "}
            <span className="text-emerald-700">
              Know its next step.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Explore the materials we accept for collection. Discover
            what can be recycled, learn about each category, and find
            the right way to give your waste a second life.
          </p>

          <div className="mt-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-emerald-900/10 bg-white/80 p-5">
            <span className="mt-0.5 rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <Recycle size={22} />
            </span>

            <div>
              <h2 className="font-bold text-slate-900">
                Every material has a second life.
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                A small effort in sorting waste today can help build
                a cleaner and more sustainable tomorrow.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section-pad">
        <div className="container-page">
          <div className="mb-10 flex items-end justify-between gap-5">
            <div>
              <p className="eyebrow">Accepted materials</p>

              <h2 className="mt-3 text-3xl font-black tracking-tight">
                Explore categories
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Discover accepted materials, their details, and
                available collection rates.
              </p>
            </div>

            <span className="hidden rounded-2xl bg-emerald-50 p-4 text-emerald-800 sm:block">
              <Recycle size={25} />
            </span>
          </div>

          <CategoryBrowser />
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-[#f5f9f4] py-16">
        <div className="container-page flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-black">
              Ready to give your waste a second life?
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Choose your recyclable materials and schedule a pickup
              with EcoCollect. Together, we can make responsible
              waste management easier.
            </p>
          </div>

          <RequestCollectionCTA className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-emerald-800">
            Request a pickup <ArrowRight size={16} />
          </RequestCollectionCTA>
        </div>
      </section>
    </main>
  );
}
