"use client";

import { AuthRedirect } from "@/components/site/auth-redirect";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 8.7 4.4 9.5 6-.3.6-1.2 1.9-2.8 3.2M6.2 6.2C4.1 7.5 2.8 9.6 2.5 11c.8 1.6 4.3 6 9.5 6 1 0 2-.2 2.9-.5" /></svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg>
  );
}

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const normalizedName = name.trim();
    const normalizedPhone = phone.trim();
    if (normalizedName.length < 2) {
      setError("Please enter your full name.");
      setBusy(false);
      return;
    }
    if (!/^[+0-9()\s-]{7,25}$/.test(normalizedPhone)) {
      setError("Enter a valid phone number (7–25 characters).");
      setBusy(false);
      return;
    }
    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      setBusy(false);
      return;
    }
    try {
      const result = await authClient.signUp.email({ name: normalizedName, email: email.trim().toLowerCase(), password, phone: normalizedPhone });
      if (result.error) {
        setError(result.error.message ?? "Unable to create your account.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f8f5] px-4 py-10 text-slate-900 sm:px-6"><AuthRedirect />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-200/50 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-lime-200/40 blur-3xl" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_28px_90px_-38px_rgba(15,70,48,0.35)] lg:grid-cols-[1.02fr_0.98fr]">
        <section className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden bg-[#073f32] p-10 text-white lg:flex xl:p-12">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(110,231,183,0.2),transparent_35%),radial-gradient(circle_at_90%_80%,rgba(163,230,53,0.18),transparent_32%)]" />
          <div aria-hidden="true" className="absolute -bottom-24 -right-20 h-80 w-80 rounded-full border border-emerald-300/20" />
          <div className="relative flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-300 text-[#073f32]"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 4c-8 0-14 3-14 10a6 6 0 006 6c7 0 8-8 8-16z"/><path d="M5 20c2-5 5-8 10-11"/></svg></span><span className="text-xl font-bold tracking-tight">EcoCollect<span className="text-emerald-300">.</span></span></div>
          <div className="relative max-w-md"><p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">Join the movement</p><h2 className="text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">Small actions. Cleaner streets. Greener communities.</h2><p className="mt-5 max-w-sm text-sm leading-7 text-emerald-50/75">Create your account to request pickups, follow collection progress and see how your waste makes a difference.</p><div className="mt-9 flex items-center gap-3 text-sm text-emerald-50/85"><span className="h-2 w-2 rounded-full bg-lime-300" /> Your cleaner community starts here.</div></div>
          <p className="relative text-xs text-emerald-100/50">© {new Date().getFullYear()} EcoCollect. Smart waste, better future.</p>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100">♻</span> EcoCollect.</Link>
            <div className="mb-7"><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Get started for free</p><h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Create your account</h1><p className="mt-3 text-sm leading-6 text-slate-500">Join EcoCollect and make responsible waste collection easier.</p></div>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <label className="block text-sm font-semibold text-slate-700">Full name<input minLength={2} maxLength={80} autoComplete="name" className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" placeholder="Your full name" required value={name} onChange={(event) => setName(event.target.value)} /></label>
              <label className="block text-sm font-semibold text-slate-700">Email address<input autoComplete="email" className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" type="email" placeholder="you@example.com" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              <label className="block text-sm font-semibold text-slate-700">Phone number<input minLength={7} maxLength={25} pattern="[+0-9()\s-]{7,25}" autoComplete="tel" className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" type="tel" placeholder="+880 1XXXXXXXXX" required value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
              <label className="block text-sm font-semibold text-slate-700">Password
                <span className="relative mt-2 block"><input autoComplete="new-password" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-4 pr-14 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" type={showPassword ? "text" : "password"} minLength={8} placeholder="Create a password (min. 8 characters)" required value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"><EyeIcon visible={showPassword} /></button></span>
                <span className="mt-2 block text-xs font-normal text-slate-500">At least 8 characters. Use the eye icon to check what you typed.</span>
              </label>
              {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
              <button className="flex h-12 w-full items-center justify-center rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white shadow-lg shadow-emerald-700/15 transition hover:-translate-y-0.5 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-60" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
            </form>
            <p className="mt-7 text-center text-sm text-slate-500">Already have an account? <Link className="font-bold text-emerald-700 underline-offset-4 hover:underline" href="/sign-in">Sign in</Link></p>
          </div>
        </section>
      </div>
    </main>
  );
}
