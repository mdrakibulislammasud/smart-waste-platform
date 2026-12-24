"use client";

import { AuthRedirect } from "@/components/site/auth-redirect";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { isUserRole, ROLE_HOME } from "@/lib/role-routing";

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 8.7 4.4 9.5 6-.3.6-1.2 1.9-2.8 3.2M6.2 6.2C4.1 7.5 2.8 9.6 2.5 11c.8 1.6 4.3 6 9.5 6 1 0 2-.2 2.9-.5" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await authClient.signIn.email({ email: email.trim().toLowerCase(), password });
      if (result.error) {
        setError(result.error.message ?? "Unable to sign in. Please check your email and password.");
        return;
      }
      const session = await authClient.getSession();
      const role: unknown = session.data?.user.role;
      router.replace(isUserRole(role) ? ROLE_HOME[role] : "/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    try {
      await authClient.signIn.social({ provider: "google", callbackURL: "/auth/redirect" });
    } catch {
      setError("Google sign-in is unavailable right now. Please try again.");
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f8f5] px-4 py-10 text-slate-900 sm:px-6"><AuthRedirect />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-200/50 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-lime-200/40 blur-3xl" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_28px_90px_-38px_rgba(15,70,48,0.35)] lg:grid-cols-[1.02fr_0.98fr]">
        <section className="relative hidden min-h-[650px] flex-col justify-between overflow-hidden bg-[#073f32] p-10 text-white lg:flex xl:p-12">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(110,231,183,0.2),transparent_35%),radial-gradient(circle_at_90%_80%,rgba(163,230,53,0.18),transparent_32%)]" />
          <div aria-hidden="true" className="absolute -bottom-24 -right-20 h-80 w-80 rounded-full border border-emerald-300/20" />
          <div aria-hidden="true" className="absolute -bottom-12 -right-8 h-56 w-56 rounded-full border border-emerald-300/20" />
          <div className="relative flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-300 text-[#073f32]">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 4c-8 0-14 3-14 10a6 6 0 006 6c7 0 8-8 8-16z"/><path d="M5 20c2-5 5-8 10-11"/></svg>
            </span>
            <span className="text-xl font-bold tracking-tight">EcoCollect<span className="text-emerald-300">.</span></span>
          </div>
          <div className="relative max-w-md">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">A cleaner tomorrow starts today</p>
            <h2 className="text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">Make every pickup a step toward a greener planet.</h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-emerald-50/75">Manage collections, track recycling progress and help build a cleaner community with one simple platform.</p>
            <div className="mt-9 flex items-center gap-3 text-sm text-emerald-50/85"><span className="h-2 w-2 rounded-full bg-lime-300" /> Smart collection. Responsible recycling.</div>
          </div>
          <p className="relative text-xs text-emerald-100/50">© {new Date().getFullYear()} EcoCollect. Smart waste, better future.</p>
        </section>

        <section className="flex items-center justify-center px-6 py-12 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100">♻</span> EcoCollect.</Link>
            <div className="mb-8">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Welcome back</p>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Sign in to your account</h1>
              <p className="mt-3 text-sm leading-6 text-slate-500">Continue managing your waste collection journey.</p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block text-sm font-semibold text-slate-700">Email address
                <input autoComplete="email" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" type="email" placeholder="you@example.com" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
              <label className="block text-sm font-semibold text-slate-700">Password
                <span className="relative mt-2 block">
                  <input autoComplete="current-password" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-4 pr-14 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" type={showPassword ? "text" : "password"} placeholder="Enter your password" required value={password} onChange={(event) => setPassword(event.target.value)} />
                  <button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600">
                    <EyeIcon visible={showPassword} />
                  </button>
                </span>
                <span className="mt-2 block text-xs font-normal text-slate-500">Use the eye icon to check your password before signing in.</span>
              </label>
              {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
              <button className="flex h-12 w-full items-center justify-center rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white shadow-lg shadow-emerald-700/15 transition hover:-translate-y-0.5 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-60" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
            </form>

            <div className="my-6 flex items-center gap-4"><span className="h-px flex-1 bg-slate-200" /><span className="text-xs font-medium text-slate-400">OR CONTINUE WITH</span><span className="h-px flex-1 bg-slate-200" /></div>
            <button type="button" className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/15" onClick={handleGoogleSignIn}>
              <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.72 7.18l7.62 5.91c4.45-4.11 7.14-10.16 7.14-17.56z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 019.75 24c0-1.6.28-3.14.78-4.59l-7.98-6.19A23.9 23.9 0 000 24c0 3.87.93 7.55 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.79l-7.62-5.91c-2.12 1.42-4.83 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
              Continue with Google
            </button>
            <p className="mt-8 text-center text-sm text-slate-500">New to EcoCollect? <Link className="font-bold text-emerald-700 underline-offset-4 hover:underline" href="/sign-up">Create a customer account</Link></p>
          </div>
        </section>
      </div>
    </main>
  );
}
