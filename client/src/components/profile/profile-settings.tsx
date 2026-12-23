"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Camera, CheckCircle2, LockKeyhole, MapPin, Phone, Save, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getApiBearerToken } from "@/lib/api-token";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/+$/, "");
type Profile = { id: string; name: string; email: string; image: string; phone: string; address: string; role: "admin" | "customer" | "operator" };
type Props = { role: "admin" | "customer" | "operator" };

export function ProfileSettings({ role }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  const loadProfile = useCallback(async () => {
    setError("");
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/profile/me`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not load profile.");
      const item = data.profile as Profile;
      setProfile(item); setName(item.name); setPhone(item.phone ?? ""); setAddress(item.address ?? "");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load profile."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadProfile(); }, [loadProfile]);

  useEffect(() => {
    if (success || error) feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [success, error]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const token = await getApiBearerToken();
      const response = await fetch(`${API}/profile/me`, {
        method: "PATCH", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone: phone.trim(), address }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not save profile.");
      setProfile(data.profile);
      // The Express/MongoDB profile update is authoritative. Refreshing the
      // Better Auth session is best-effort and must not report a saved change
      // as failed when only the session refresh is unavailable.
      const sessionUpdate = await authClient.updateUser({ name: data.profile.name });
      if (sessionUpdate.error) console.warn("Profile saved, but the auth session refresh failed:", sessionUpdate.error);
      setSuccess("Your profile has been updated.");
      window.dispatchEvent(new Event("ecocycle:profile-updated"));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save profile."); }
    finally { setSaving(false); }
  }

  async function uploadAvatar(file?: File) {
    if (!file) return;
    setError(""); setSuccess("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Choose a JPG, PNG, or WebP image."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Image must be 5 MB or smaller."); return; }
    setUploading(true);
    try {
      const token = await getApiBearerToken(); const body = new FormData(); body.append("image", file);
      const response = await fetch(`${API}/profile/me/avatar`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? "Could not upload profile picture.");
      setProfile(data.profile);
      const sessionUpdate = await authClient.updateUser({ image: data.profile.image });
      if (sessionUpdate.error) console.warn("Profile picture saved, but the auth session refresh failed:", sessionUpdate.error);
      setSuccess("Profile picture updated.");
      window.dispatchEvent(new Event("ecocycle:profile-updated"));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not upload profile picture."); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSuccess("");
    if (newPassword.length < 8) { setError("New password must be at least 8 characters."); return; }
    setChangingPassword(true);
    try {
      const result = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
      if (result.error) throw new Error(result.error.message ?? "Could not change password.");
      setCurrentPassword(""); setNewPassword(""); setSuccess("Password changed successfully.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not change password."); }
    finally { setChangingPassword(false); }
  }

  if (loading) return <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6"><div className="animate-pulse rounded-3xl border bg-white p-8"><div className="h-8 w-48 rounded bg-slate-200"/><div className="mt-8 h-28 rounded-2xl bg-slate-100"/><div className="mt-6 h-48 rounded-2xl bg-slate-100"/></div></main>;

  return <main className="min-h-[calc(100vh-76px)] bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.09),_transparent_42%)] px-4 py-8 sm:px-6 sm:py-12">
    <div className="mx-auto max-w-5xl"><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[.18em] text-emerald-700 shadow-sm">Profile settings</p><h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Profile settings</h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">Keep your personal details up to date and make your EcoCollect account yours.</p></div><div className="rounded-2xl border border-emerald-100 bg-white/80 px-4 py-3 text-right shadow-sm"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Account type</p><p className="mt-1 text-sm font-bold capitalize text-emerald-800">{role}</p></div></div>
    {(error || success) && <div ref={feedbackRef} className="mb-5 scroll-mt-24">
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
      {success && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><CheckCircle2 size={17}/>{success}</p>}
    </div>}
    <section className="overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_18px_60px_rgba(15,23,42,.07)] ring-1 ring-slate-200/70">
      <div className="bg-gradient-to-r from-emerald-950 to-emerald-800 px-6 py-8 text-white sm:px-8"><div className="flex flex-wrap items-center gap-5">
        <div className="relative"><div className="relative grid size-24 place-items-center overflow-hidden rounded-full border-4 border-white/25 bg-white/15 text-3xl font-bold">{profile?.image ? <Image src={profile.image} alt="Profile" fill unoptimized sizes="96px" className="object-cover"/> : (profile?.name?.charAt(0).toUpperCase() || <UserRound size={34}/>)}</div><button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} aria-label="Upload profile picture" className="absolute -bottom-1 -right-1 grid size-9 place-items-center rounded-full bg-white text-emerald-800 shadow-lg disabled:opacity-50"><Camera size={17}/></button><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => void uploadAvatar(e.target.files?.[0])}/></div>
        <div><h2 className="text-xl font-bold">{profile?.name || "Your name"}</h2><p className="mt-1 text-sm text-emerald-100">{profile?.email}</p>{uploading && <p className="mt-2 text-xs text-emerald-100">Uploading picture…</p>}</div>
      </div></div>
      <form onSubmit={saveProfile} className="space-y-6 p-6 sm:p-8">
        <div><h3 className="text-lg font-bold text-slate-900">Personal information</h3><p className="mt-1 text-sm text-slate-500">Your email and account role cannot be changed here.</p></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">Full name <span className="text-rose-500">*</span><input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10" placeholder="Your full name"/></label>
          <label className="block text-sm font-semibold text-slate-700">Email address<input readOnly value={profile?.email ?? ""} className="mt-2 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-normal text-slate-500"/></label>
          <label className="block text-sm font-semibold text-slate-700"><span className="inline-flex items-center gap-2"><Phone size={15}/> Phone number</span> <span className="text-rose-500">*</span><input required type="tel" minLength={7} maxLength={25} pattern="[+0-9()\s-]{7,25}" value={phone} onChange={e=>setPhone(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10" placeholder="+880 1XXXXXXXXX"/></label>
          <label className="block text-sm font-semibold text-slate-700"><span className="inline-flex items-center gap-2"><MapPin size={15}/> Address</span> <span className="font-normal text-slate-400">(optional)</span><input maxLength={250} value={address} onChange={e=>setAddress(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10" placeholder="Your address"/></label>
        </div>
        <div className="flex justify-end border-t border-slate-100 pt-5"><button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"><Save size={16}/>{saving ? "Saving…" : "Save changes"}</button></div>
      </form>
    </section>
    <section className="mt-6 rounded-[28px] border border-white bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,.06)] ring-1 ring-slate-200/70 sm:p-8"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><LockKeyhole size={19}/></span><div><h3 className="font-bold text-slate-900">Change password</h3><p className="text-sm text-slate-500">Use your current password to set a new one.</p></div></div>
      <form onSubmit={changePassword} className="mt-6 grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Current password<input required type="password" autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label><label className="text-sm font-semibold text-slate-700">New password<input required minLength={8} type="password" autoComplete="new-password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-emerald-500" /></label><div className="sm:col-span-2"><button disabled={changingPassword || !currentPassword || !newPassword} className="rounded-xl border border-emerald-700 px-5 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-50">{changingPassword ? "Updating…" : "Update password"}</button></div></form>
    </section>
    <p className="mt-5 text-center text-xs leading-5 text-slate-400">Profile images: JPG, PNG or WebP, up to 5 MB. Your role and email address are protected and cannot be edited from this page.</p></div>
  </main>;
}
