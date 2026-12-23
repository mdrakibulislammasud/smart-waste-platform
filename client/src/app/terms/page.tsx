import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  FileText,
  Leaf,
  ShieldCheck,
} from "lucide-react";

const sections = [
  { id: "acceptance", title: "Acceptance of Terms" },
  { id: "account", title: "Account Responsibilities" },
  { id: "collection", title: "Collection Requests" },
  { id: "scheduling", title: "Pickup Scheduling" },
  { id: "fees", title: "Weights and Collection Fees" },
  { id: "payments", title: "Payments" },
  { id: "safety", title: "Waste Handling and Safety" },
  { id: "cancellation", title: "Request Cancellation" },
  { id: "availability", title: "Service Availability" },
  { id: "changes", title: "Changes to These Terms" },
];

const sectionClass = "scroll-mt-28 border-b border-slate-200 py-8 last:border-0";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#102b20] text-white">
        <div className="pointer-events-none absolute -right-24 -top-32 size-80 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 size-80 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="container-page relative py-14 sm:py-20">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-emerald-100/70 transition-colors hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <div className="mt-10 flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <Leaf size={17} />
            EcoCollect Policies
          </div>

          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Terms &amp; Conditions
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-emerald-50/75 sm:text-base">
            Please read these terms carefully before using EcoCollect.
            They explain the responsibilities and guidelines that apply
            when requesting and managing waste collection services.
          </p>

          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-emerald-100/80">
            <CalendarDays size={15} />
            Last updated: December 18, 2026
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container-page py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">

          {/* Table of Contents */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center gap-2">
              <FileText size={18} className="text-emerald-700" />
              <h2 className="font-bold text-slate-900">
                On This Page
              </h2>
            </div>

            <nav aria-label="Terms and conditions sections" className="mt-5">
              <ul className="space-y-3">
                {sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="group flex items-start gap-3 text-sm leading-5 text-slate-600 transition-colors hover:text-emerald-700"
                    >
                      <span className="text-xs font-semibold text-slate-400 group-hover:text-emerald-700">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Terms Content */}
          <article className="min-w-0 rounded-2xl border border-slate-200 bg-white px-5 py-7 shadow-sm sm:px-8 sm:py-10 lg:px-10">

            {/* Introduction */}
            <div className="rounded-xl bg-emerald-50 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={22}
                  className="mt-0.5 shrink-0 text-emerald-700"
                />
                <div>
                  <h2 className="font-bold text-slate-900">
                    Welcome to EcoCollect
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    EcoCollect is a smart waste collection and recycling
                    platform designed to connect customers with organized
                    waste collection services. By accessing or using the
                    platform, you agree to follow the terms described below.
                  </p>
                </div>
              </div>
            </div>

            <section id="acceptance" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                01. Acceptance of Terms
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                By creating an account or using EcoCollect, you acknowledge
                that you have read and understood these Terms &amp; Conditions.
                If you do not agree with these terms, please do not use the
                platform.
              </p>
            </section>

            <section id="account" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                02. Account Responsibilities
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Users must provide accurate and up-to-date information when
                registering and using EcoCollect. You are responsible for
                keeping your login credentials secure and for activities
                performed through your account.
              </p>
              <ul className="mt-4 space-y-3">
                {[
                  "Provide accurate personal and contact information.",
                  "Keep your password and account credentials confidential.",
                  "Do not misuse the platform or interfere with its operations.",
                  "Use the platform only for lawful purposes.",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                  >
                    <CheckCircle2
                      size={17}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section id="collection" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                03. Collection Requests
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Customers may submit waste collection requests by selecting
                available waste categories, entering estimated quantities,
                and providing pickup information.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Submitting a request does not guarantee collection. Each
                request must be reviewed and approved through the platform
                before the collection process is confirmed.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Customers must provide a correct pickup address, accessible
                location details, and accurate information about the waste
                they wish to submit.
              </p>
            </section>

            <section id="scheduling" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                04. Pickup Scheduling
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Preferred pickup dates and time slots are requests rather
                than guaranteed appointments. The confirmed pickup schedule
                is managed through the platform by the assigned Operator.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Customers should ensure that the collection location is
                accessible at the confirmed pickup time.
              </p>
            </section>

            <section id="fees" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                05. Weights and Collection Fees
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Estimated waste quantities are used for initial planning
                and estimated fee calculation. They do not represent the
                final collected weight.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                The final collection fee is calculated using the actual
                weight recorded by the Operator and the saved price per
                kilogram for each selected waste category.
              </p>
              <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/70 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Final Fee Calculation
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  Actual Collected Weight × Saved Price per KG
                </p>
              </div>
            </section>

            <section id="payments" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                06. Payments
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Payments are handled through the payment gateway configured
                on EcoCollect. A payment is considered successful only after
                the backend verifies the transaction with the gateway.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Failed, cancelled, or unverified transactions do not count
                as completed payments. Customers can review their available
                payment records through their account.
              </p>
            </section>

            <section id="safety" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                07. Waste Handling and Safety
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Customers must provide truthful information about the
                materials included in a collection request. Waste collection
                is subject to the categories accepted by EcoCollect and
                applicable safety requirements.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Hazardous, restricted, or regulated materials may require
                separate authorized handling and may not be accepted through
                ordinary collection services.
              </p>
            </section>

            <section id="cancellation" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                08. Request Cancellation
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Customers may cancel a collection request only while its
                status is REQUESTED, APPROVED, or SCHEDULED, subject to
                the cancellation functionality available in their account.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Once collection has started, customers cannot directly
                cancel the request through the platform.
              </p>
            </section>

            <section id="availability" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                09. Service Availability
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Collection services depend on active service areas,
                available waste categories, Operator scheduling, and
                operational capacity. The availability of a service may
                vary depending on these conditions.
              </p>
            </section>

            <section id="changes" className={sectionClass}>
              <h2 className="text-xl font-bold text-slate-900">
                10. Changes to These Terms
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                EcoCollect may update these Terms &amp; Conditions when
                necessary to reflect changes in platform functionality,
                services, or operational requirements. Updated terms will
                be published on this page with a revised update date.
              </p>
            </section>

            {/* Closing Note */}
            <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <Leaf
                  size={21}
                  className="mt-0.5 shrink-0 text-emerald-700"
                />
                <div>
                  <h2 className="font-bold text-slate-900">
                    Thank you for choosing EcoCollect
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Together, we can encourage responsible waste
                    management, support recycling, and build cleaner
                    communities.
                  </p>
                </div>
              </div>
            </div>

            {/* Back Link */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-emerald-700"
              >
                <ArrowLeft size={16} />
                Back to Home
              </Link>

              <Link
                href="/privacy-policy"
                className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800"
              >
                Privacy Policy
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}