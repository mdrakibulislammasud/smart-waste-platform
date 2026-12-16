"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { isUserRole, ROLE_HOME } from "@/lib/role-routing";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const result = await authClient.signIn.email({ email, password });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "Unable to sign in.");
      return;
    }
    const session = await authClient.getSession();
    const role: unknown = session.data?.user.role;
    router.replace(isUserRole(role) ? ROLE_HOME[role] : "/");
    router.refresh();
  }

  async function handleGoogleSignIn() {
    setError("");
    await authClient.signIn.social({ provider: "google", callbackURL: "/" });
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <h1 className="text-3xl font-bold">Sign in</h1>
      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium">Email<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="block text-sm font-medium">Password<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded-md bg-primary px-4 py-3 font-medium text-white disabled:opacity-60" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <button className="mt-3 w-full rounded-md border px-4 py-3 font-medium" onClick={handleGoogleSignIn}>Continue with Google</button>
      <p className="mt-6 text-sm text-muted-foreground">New here? <Link className="text-primary underline" href="/sign-up">Create a customer account</Link></p>
    </main>
  );
}
