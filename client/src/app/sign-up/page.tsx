"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const result = await authClient.signUp.email({ name, email, password, phone });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "Unable to create your account.");
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-3xl font-bold">Create a customer account</h1>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium">Full name<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" required value={name} onChange={(event) => setName(event.target.value)} /></label>
        <label className="block text-sm font-medium">Email<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="block text-sm font-medium">Phone (optional)<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
        <label className="block text-sm font-medium">Password<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" type="password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded-md bg-primary px-4 py-3 font-medium text-white disabled:opacity-60" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">Already registered? <Link className="text-primary underline" href="/sign-in">Sign in</Link></p>
    </main>
  );
}
