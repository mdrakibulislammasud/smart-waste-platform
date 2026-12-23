import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  FileText,
  Leaf,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

const sections = [
  {
    id: "information",
    number: "01",
    title: "Information We Collect",
    description:
      "EcoCollect uses information that you provide when creating an account or using the platform.",
    points: [
      "Personal details such as your name and email address.",
      "Phone number and pickup address.",
      "Waste collection requests, selected categories, and estimated quantities.",
      "Payment transaction references and relevant payment status information.",
      "Profile details and communications submitted through the platform.",
    ],
  },
  {
    id: "usage",
    number: "02",
    title: "How We Use Your Information",
    description:
      "The information collected helps EcoCollect operate its waste collection and recycling services.",
    points: [
      "Create and manage user accounts.",
      "Process and coordinate waste collection requests.",
      "Assign collection requests to authorized operators.",
      "Calculate collection fees using applicable category prices and collected quantities.",
      "Send request updates and service notifications.",
      "Provide support and improve platform reliability.",
    ],
  },
  {
    id: "sharing",
    number: "03",
    title: "Information Sharing",
    description:
      "Information is used within the platform to support the collection process.",
    points: [
      "Authorized administrators may access information required to manage platform operations.",
      "Assigned operators may access relevant pickup details to complete their collection tasks.",
      "Payment-related information may be processed by the configured payment gateway.",
      "Information is not intended to be shared with unrelated parties for their own marketing purposes.",
    ],
  },
  {
    id: "payments",
    number: "04",
    title: "Payment Information",
    description:
      "EcoCollect uses a payment gateway to process supported transactions.",
    points: [
      "Transaction references and payment statuses may be stored for verification and record-keeping.",
      "Payment processing is handled through the configured payment gateway.",
      "EcoCollect should not request or store your card password, payment PIN, or one-time password (OTP).",
      "Payment confirmation depends on successful verification of the transaction.",
    ],
  },
  {
    id: "security",
    number: "05",
    title: "Data Security",
    description:
      "We aim to protect account and collection information through appropriate platform security practices.",
    points: [
      "Access to operational information is limited according to user roles.",
      "Users should keep their login credentials confidential.",
      "Users should not share passwords or OTPs with anyone.",
      "No online platform can guarantee absolute security of information.",
    ],
  },
  {
    id: "retention",
    number: "06",
    title: "Data Retention",
    description:
      "Some information may be retained to support the platform's operational and administrative activities.",
    points: [
      "Account information may be maintained while an account is active.",
      "Collection and payment records may be retained for operational, reporting, and audit purposes.",
      "The retention period may depend on platform requirements and applicable obligations.",
    ],
  },
  {
    id: "responsibilities",
    number: "07",
    title: "Your Responsibilities",
    description:
      "You can help protect your information by using the platform responsibly.",
    points: [
      "Provide accurate account and pickup information.",
      "Keep your login credentials secure.",
      "Notify the platform through its configured support channel if you notice suspicious account activity.",
      "Avoid submitting another person's personal information without appropriate permission.",
    ],
  },
  {
    id: "changes",
    number: "08",
    title: "Updates to This Policy",
    description:
      "This Privacy Policy may be updated when platform features, operational processes, or applicable requirements change.",
    points: [
      "Updated content will be published on this page.",
      "The latest revision date will be displayed at the top of the policy.",
      "Users should review this page periodically for relevant changes.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-emerald-100 bg-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-lime-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                <ShieldCheck size={14} />
                EcoCollect Policies
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Privacy{" "}
                <span className="text-emerald-600">Policy.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                Your information matters. Learn how EcoCollect uses and
                protects the information you share while using our waste
                collection and recycling platform.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
                  <CalendarDays size={15} className="text-emerald-600" />
                  Last updated: December 23, 2026
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2">
                  <FileText size={15} className="text-emerald-600" />
                  Privacy information
                </span>
              </div>
            </div>

            <div className="hidden h-40 w-40 shrink-0 items-center justify-center rounded-[2rem] border border-emerald-100 bg-emerald-50 text-emerald-600 shadow-sm md:flex">
              <LockKeyhole size={68} strokeWidth={1.3} />
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
          {/* Table of contents */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              On this page
            </h2>

            <nav className="mt-4 space-y-1">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <span className="text-xs font-bold text-emerald-600">
                    {section.number}
                  </span>
                  <span>{section.title}</span>
                </a>
              ))}
            </nav>

            <div className="mt-6 rounded-xl bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <Leaf size={16} />
                EcoCollect
              </div>
              <p className="mt-2 text-xs leading-6 text-emerald-800/75">
                Building a cleaner and more sustainable future through
                responsible waste management.
              </p>
            </div>
          </aside>

          {/* Policy sections */}
          <div className="min-w-0">
            <div className="mb-8 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={22}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                <div>
                  <h2 className="font-bold text-slate-900">
                    Your privacy at a glance
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    This policy explains what information may be used when
                    you register, request a pickup, make a payment, or
                    interact with EcoCollect.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {sections.map((section) => (
                <article
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-extrabold text-emerald-700">
                      {section.number}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                        {section.title}
                      </h2>

                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        {section.description}
                      </p>

                      <ul className="mt-5 space-y-3">
                        {section.points.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-3 text-sm leading-7 text-slate-600"
                          >
                            <CheckCircle2
                              size={17}
                              className="mt-1 shrink-0 text-emerald-600"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Closing */}
            <div className="mt-8 rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-emerald-500/15 p-3 text-emerald-400">
                  <ShieldCheck size={25} />
                </div>
                <div>
                  <h2 className="text-xl font-bold">
                    Questions about your privacy?
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    If you have questions about this Privacy Policy or how
                    information is handled, please use the support contact
                    channel provided on the EcoCollect website.
                  </p>

                  <Link
                    href="/"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-400 transition hover:text-emerald-300"
                  >
                    Return to EcoCollect
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
              <p className="text-slate-500">
                Thank you for being part of a greener future.
              </p>

              <Link
                href="/terms"
                className="font-semibold text-emerald-700 transition hover:text-emerald-800"
              >
                Read Terms & Conditions →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}