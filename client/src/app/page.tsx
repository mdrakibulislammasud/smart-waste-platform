
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  Truck,
  Wallet,
  Users,
  Sprout,
  Globe2,
} from "lucide-react";

import { CategoryBrowser } from "@/components/categories/category-browser";

const services = [
  {
    icon: Truck,
    title: "Doorstep collection",
    text: "Schedule a convenient pickup and let our collection team handle the heavy lifting.",
  },
  {
    icon: Recycle,
    title: "Responsible sorting",
    text: "Materials are sorted by type so reusable resources can return to the circular economy.",
  },
  {
    icon: Wallet,
    title: "Transparent pricing",
    text: "See category rates upfront and receive a final charge based on verified collected weight.",
  },
];

const steps = [
  {
    n: "01",
    title: "Choose your materials",
    text: "Explore accepted waste categories and prepare the items you want collected.",
  },
  {
    n: "02",
    title: "Request a pickup",
    text: "Share your address, area and preferred collection time in a few simple steps.",
  },
  {
    n: "03",
    title: "We collect & weigh",
    text: "Our operator visits, verifies the actual weight and sorts recyclable materials.",
  },
  {
    n: "04",
    title: "Track the impact",
    text: "Complete payment securely and follow your request through to processing.",
  },
];

const benefits = [
  {
    icon: Users,
    title: "Community first",
    text: "Designed around local needs",
  },
  {
    icon: Wallet,
    title: "Clear pricing",
    text: "Rates visible before booking",
  },
  {
    icon: ShieldCheck,
    title: "Accountable",
    text: "Recorded collection updates",
  },
  {
    icon: Globe2,
    title: "Circular thinking",
    text: "Recover value from resources",
  },
];

export default function HomePage() {
  return (
    <main className="overflow-hidden">
      {/* 1. Hero */}
      <section className="relative isolate overflow-hidden bg-[#f2f8f1]">
        <div
          aria-hidden="true"
          className="absolute -right-40 -top-44 -z-10 size-[36rem] rounded-full bg-emerald-200/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-56 -left-40 -z-10 size-[30rem] rounded-full bg-lime-100/70 blur-3xl"
        />

        <div className="container-page grid min-h-[680px] items-center gap-14 py-16 sm:py-20 lg:grid-cols-[1.02fr_.98fr] lg:gap-10 lg:py-24">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-800/10 bg-white/85 px-4 py-2 text-xs font-bold text-emerald-900 shadow-sm shadow-emerald-950/5">
              <span className="grid size-6 place-items-center rounded-full bg-emerald-100 text-emerald-800">
                <Sparkles size={13} />
              </span>
              Smarter waste collection starts here
            </span>

            <h1 className="mt-7 max-w-[720px] text-[2.65rem] font-black leading-[1.04] tracking-[-.055em] text-[#102b20] sm:text-6xl lg:text-[4.55rem]">
              A cleaner city
              <br />
              starts with <span className="text-emerald-700">you.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              We make waste collection simple. Book a doorstep pickup, sort
              responsibly and give recyclable materials a better next life—all
              through one easy-to-use platform.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/sign-up"
                className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-emerald-700 px-7 py-4 text-sm font-extrabold text-white shadow-xl shadow-emerald-900/15 transition duration-200 hover:-translate-y-1 hover:bg-emerald-800 hover:shadow-2xl hover:shadow-emerald-900/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25"
              >
                Request Waste Pickup
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/services"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-emerald-900/15 bg-white/90 px-7 py-4 text-sm font-extrabold text-emerald-950 transition duration-200 hover:-translate-y-1 hover:border-emerald-700/30 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20"
              >
                Explore Services
                <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-emerald-900/10 pt-6 text-xs font-semibold text-slate-600 sm:mt-12">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-700" />
                Verified collection
              </span>
              <span className="inline-flex items-center gap-2">
                <Recycle size={16} className="text-emerald-700" />
                Responsible recycling
              </span>
              <span className="inline-flex items-center gap-2">
                <Leaf size={16} className="text-emerald-700" />
                Cleaner communities
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[590px] lg:justify-self-end">
            <div
              aria-hidden="true"
              className="absolute -inset-5 rounded-[2.8rem] bg-gradient-to-br from-emerald-200/70 via-lime-100/50 to-transparent blur-2xl"
            />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white p-2.5 shadow-[0_28px_80px_-30px_rgba(6,78,59,0.35)] sm:rounded-[2.5rem] sm:p-3">
              <div className="relative overflow-hidden rounded-[1.5rem] sm:rounded-[2rem]">
                <img
                  src="/images/hero-recycling.webp"
                  alt="Recyclable materials being sorted for responsible waste management"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="h-[330px] w-full object-cover sm:h-[470px] lg:h-[500px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#092c20]/75 via-[#092c20]/5 to-transparent" />

                <div className="absolute bottom-5 left-5 right-5 text-white sm:bottom-8 sm:left-8 sm:right-8">
                  <p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-100">
                    Small actions. Lasting impact.
                  </p>
                  <p className="mt-2 max-w-sm text-2xl font-black leading-tight tracking-tight sm:text-3xl">
                    Make every pickup count.
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -left-5 top-10 hidden max-w-[205px] rounded-2xl border border-white/80 bg-white/95 p-4 shadow-xl shadow-emerald-950/10 backdrop-blur sm:block lg:-left-10">
              <span className="grid size-9 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
                <Truck size={19} />
              </span>
              <p className="mt-3 text-xs font-semibold text-slate-500">
                Collection made easy
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#102b20]">
                From your doorstep to a better tomorrow.
              </p>
            </div>

            <div className="absolute -bottom-5 right-4 flex items-center gap-3 rounded-2xl border border-white/80 bg-white p-3.5 shadow-xl shadow-emerald-950/10 sm:right-8 sm:p-4">
              <span className="grid size-11 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
                <Sprout size={23} />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  Your waste, reimagined
                </p>
                <p className="text-sm font-extrabold text-emerald-900">
                  Give it a second life
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust strip */}
      <section className="border-y bg-white">
        <div className="container-page grid gap-6 py-8 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
              <Clock3 />
            </span>

            <div>
              <p className="font-bold">Convenient scheduling</p>
              <p className="text-xs text-slate-500">
                Choose a time that works
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
              <ShieldCheck />
            </span>

            <div>
              <p className="font-bold">Verified collection</p>
              <p className="text-xs text-slate-500">
                Transparent weighing process
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
              <Recycle />
            </span>

            <div>
              <p className="font-bold">Responsible recycling</p>
              <p className="text-xs text-slate-500">
                Resources kept in circulation
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Services */}
      <section className="section-pad">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">What we do</p>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
              A better waste journey,{" "}
              <span className="text-emerald-700">
                from start to finish.
              </span>
            </h2>

            <p className="mt-5 leading-7 text-slate-500">
              Simple, dependable services that help households and communities
              make responsible waste management part of everyday life.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {services.map(({ icon: Icon, title, text }, index) => (
              <div
                key={title}
                className="rounded-[1.7rem] border bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/5 sm:p-8"
              >
                <span className="grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-800">
                  <Icon size={25} />
                </span>

                <p className="mt-7 text-xs font-bold text-emerald-700">
                  0{index + 1}
                </p>

                <h3 className="mt-2 text-xl font-extrabold">{title}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {text}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-emerald-600"
            >
              Discover all services
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Categories */}
      <section className="section-pad bg-[#f5f9f4]">
        <div className="container-page">
          <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">Know what goes where</p>

              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
                Give useful materials{" "}
                <span className="text-emerald-700">
                  another chance.
                </span>
              </h2>

              <p className="mt-4 leading-7 text-slate-500">
                Explore the active waste categories accepted by our collection
                service.
              </p>
            </div>

            <Link
              href="/waste-categories"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-emerald-600"
            >
              All waste categories
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <CategoryBrowser compact />
        </div>
      </section>

      {/* 5. How it works */}
      <section id="how-it-works" className="section-pad scroll-mt-24">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Four simple steps</p>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
              From your doorstep to{" "}
              <span className="text-emerald-700">
                a new purpose.
              </span>
            </h2>

            <p className="mt-4 leading-7 text-slate-500">
              A clear process keeps collection convenient and every handoff
              accountable.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div
                key={step.n}
                className="relative rounded-3xl bg-emerald-50/70 p-6 sm:p-7"
              >
                <span className="text-4xl font-black tracking-tighter text-emerald-200">
                  {step.n}
                </span>

                <h3 className="mt-7 text-lg font-extrabold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {step.text}
                </p>

                {index !== 3 && (
                  <ArrowRight className="absolute right-5 top-8 hidden text-emerald-300 lg:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. About Us / Why choose */}
      <section
        id="about-us"
        className="section-pad scroll-mt-24 bg-[#102b20] text-white"
      >
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.22em] text-emerald-300">
              Why EcoCycle
            </p>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
              Good systems make{" "}
              <span className="text-emerald-300">
                good habits easier.
              </span>
            </h2>

            <p className="mt-5 max-w-xl leading-8 text-emerald-100/65">
              We bring structure and visibility to collection, so people know
              what happens next and operators have the information they need to
              do the job well.
            </p>

            <Link
              href="/services"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3.5 text-sm font-bold text-emerald-950 transition hover:bg-emerald-300"
            >
              Explore our approach
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {benefits.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="rounded-3xl border border-white/10 bg-white/[.06] p-6"
              >
                <Icon className="text-emerald-300" size={25} />

                <h3 className="mt-7 font-bold">{title}</h3>

                <p className="mt-2 text-xs leading-5 text-emerald-100/55">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Impact */}
      <section className="section-pad">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr]">
          <div className="overflow-hidden rounded-[2rem]">
            <img
              src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1100&q=85"
              alt="Green forest and nature"
              loading="lazy"
              decoding="async"
              className="h-[280px] w-full object-cover sm:h-[370px]"
            />
          </div>

          <div>
            <p className="eyebrow">A shared responsibility</p>

            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              The future is not disposable.
            </h2>

            <p className="mt-5 leading-8 text-slate-500">
              When waste is separated and handled thoughtfully, materials can
              be recovered, communities stay cleaner and fewer useful resources
              are lost. One pickup is a small action. A community of better
              habits can make a meaningful difference.
            </p>

            <div className="mt-7 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4">
              <Leaf className="shrink-0 text-emerald-800" />

              <p className="text-sm font-semibold text-emerald-950">
                Start with what you can sort today. We’ll help with the next
                step.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Call to action */}
      <section className="pb-16 sm:pb-20">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[2rem] bg-emerald-700 px-6 py-14 text-center text-white sm:rounded-[2.5rem] sm:px-14">
            <div className="absolute -left-12 -top-24 size-64 rounded-full border-[40px] border-white/5" />

            <div className="absolute -bottom-32 -right-10 size-80 rounded-full border-[55px] border-white/5" />

            <div className="relative mx-auto max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.22em] text-emerald-200">
                Ready to make a difference?
              </p>

              <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
                Let’s make your next pickup count.
              </h2>

              <p className="mt-5 leading-7 text-emerald-100/80">
                Create your account and take the first step towards cleaner,
                more responsible collection.
              </p>

              <Link
                href="/sign-up"
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-extrabold text-emerald-800 transition hover:-translate-y-1"
              >
                Get started today
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
