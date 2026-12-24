
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { RequestCollectionCTA } from "@/components/site/request-collection-cta";
import {
  ArrowUpRight,
  Check,
  Leaf,
  LoaderCircle,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

type Category = {
  _id: string;
  name: string;
  description: string;
  image: string;
  acceptedExamples?: string[];
  pricePerKg?: number | null;
};

export function CategoryBrowser({
  compact = false,
  focusId,
}: {
  compact?: boolean;
  focusId?: string;
}) {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Category | null>(null);

  // Fetch active categories from the backend.
  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/categories", {
          signal: controller.signal,
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "Waste categories are temporarily unavailable."
          );
        }

        if (!data || !Array.isArray(data.items)) {
          throw new Error(
            "The collection service returned an unexpected response."
          );
        }

        if (!controller.signal.aborted) {
          setItems(data.items as Category[]);
        }
      } catch (cause: unknown) {
        if (cause instanceof Error && cause.name === "AbortError") {
          return;
        }

        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load waste categories."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, [retryKey]);

  // Search categories by name, description and accepted examples.
  // When a specific category is opened (e.g. from the footer), show only that one.
  const focused = !compact && focusId ? items.find((item) => item._id === focusId) : undefined;

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const base = focused ? [focused] : items;

    if (!normalizedQuery) return base;

    return base.filter((item) => {
      const searchableText = [
        item.name,
        item.description,
        ...(item.acceptedExamples ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [items, query, focused]);

  const shown = compact ? filtered.slice(0, 6) : filtered;

  // Format category price.
  const formatPrice = (value?: number | null) => {
    if (
      value === undefined ||
      value === null ||
      !Number.isFinite(Number(value))
    ) {
      return "Price unavailable";
    }

    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 2,
    }).format(Number(value));
  };

  // Close modal with Escape and prevent background scrolling.
  useEffect(() => {
    if (!selected) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selected]);

  return (
    <>
      {focused && (
        <div className="mx-auto mb-6 flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
          <p className="text-emerald-900">
            Showing only <strong>{focused.name}</strong>
          </p>
          <Link href="/waste-categories" className="font-bold text-emerald-800 underline underline-offset-2">
            Show all categories
          </Link>
        </div>
      )}

      {/* Search */}
      {!compact && (
        <div className="mx-auto mb-10 max-w-xl">
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100">
            <Search className="shrink-0 text-emerald-700" size={19} />

            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search paper, plastic, metal..."
              aria-label="Search waste categories"
              className="w-full bg-transparent text-sm outline-none"
            />

            <span
              aria-live="polite"
              className="whitespace-nowrap text-xs text-slate-400"
            >
              {filtered.length} found
            </span>
          </label>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div
          role="status"
          className="grid min-h-48 place-items-center rounded-3xl border border-emerald-900/10 bg-white/80 p-8"
        >
          <div className="flex items-center gap-3 text-sm font-medium text-emerald-800">
            <LoaderCircle className="animate-spin" size={19} />
            Loading accepted materials...
          </div>
        </div>
      ) : error ? (
        /* Error */
        <div className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-amber-50 text-amber-700">
            <Leaf size={22} />
          </span>

          <h3 className="mt-4 text-lg font-extrabold text-slate-900">
            Categories could not load
          </h3>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setRetryKey((value) => value + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : shown.length === 0 ? (
        /* Empty state */
        <div className="rounded-3xl border border-emerald-900/10 bg-white p-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Leaf size={23} />
          </span>

          <h3 className="mt-4 font-bold text-slate-900">
            {items.length === 0
              ? "No active categories yet"
              : "No matching categories"}
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {items.length === 0
              ? "Please check back soon. Our accepted materials will appear here."
              : "Try another search term to find the material you need."}
          </p>

          {query && items.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-5 text-sm font-bold text-emerald-700 hover:text-emerald-900"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        /* Category cards */
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item, index) => (
            <motion.button
              key={item._id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: index * 0.045 }}
              onClick={() => setSelected(item)}
              aria-label={`View ${item.name} category details`}
              className="group w-full overflow-hidden rounded-[1.6rem] border border-emerald-950/5 bg-white text-left shadow-[0_8px_30px_rgba(15,60,35,.045)] transition hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,60,35,.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-4"
            >
              <div className="relative grid h-52 place-items-center overflow-hidden bg-gradient-to-br from-emerald-50 via-lime-50 to-teal-100">
                <Leaf className="absolute size-28 text-emerald-900/5" />

                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <span className="text-5xl font-black text-emerald-900/15">
                    {item.name.slice(0, 1).toUpperCase()}
                  </span>
                )}

                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 shadow-sm">
                  Accepted material
                </span>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
                    {item.name}
                  </h3>

                  <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                    {formatPrice(item.pricePerKg)} / kg
                  </span>
                </div>

                <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                  {item.description}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 transition group-hover:gap-3">
                  Explore category
                  <ArrowUpRight size={16} />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Compact category section link */}
      {compact && !loading && !error && items.length > 6 && (
        <div className="mt-10 text-center">
          <a
            href="/waste-categories"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-800/20 px-6 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50"
          >
            Explore all categories
            <ArrowUpRight size={16} />
          </a>
        </div>
      )}

      {/* Category details modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="category-title"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              onClick={(event) => event.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] bg-white shadow-2xl"
            >
              <div className="pointer-events-none sticky top-0 z-20 flex justify-end px-4 pt-4">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close category details"
                  className="pointer-events-auto grid size-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-md backdrop-blur transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="relative grid h-64 place-items-center overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-100">
                {selected.image ? (
                  <Image
                    src={selected.image}
                    alt={selected.name}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 672px"
                    className="object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <Leaf size={54} className="text-emerald-800/30" />
                )}
              </div>

              <div className="p-7 sm:p-9">
                <span className="eyebrow">Waste category details</span>

                <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
                  <h2
                    id="category-title"
                    className="text-3xl font-extrabold text-slate-900"
                  >
                    {selected.name}
                  </h2>

                  <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-extrabold text-emerald-800">
                    {formatPrice(selected.pricePerKg)} / kg
                  </span>
                </div>

                <p className="mt-4 leading-7 text-slate-600">
                  {selected.description}
                </p>

                <h3 className="mt-7 font-bold text-slate-900">
                  Examples we accept
                </h3>

                {selected.acceptedExamples?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.acceptedExamples.map((example, index) => (
                      <span
                        key={`${selected._id}-${index}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"
                      >
                        <Check size={13} />
                        {example}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Please contact our team for accepted material examples.
                  </p>
                )}

                <p className="mt-7 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                  Keep materials clean and dry where possible. Final
                  collection weight and charges are confirmed by the
                  collection operator.
                </p>

                <div className="mt-7 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="inline-flex items-center justify-center rounded-full border border-slate-300 px-6 py-3.5 text-sm font-bold text-slate-700 transition hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                  >
                    Continue Browsing
                  </button>

                  <RequestCollectionCTA
                    categoryId={selected._id}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                  >
                    Request Pickup
                    <ArrowUpRight size={16} />
                  </RequestCollectionCTA>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
