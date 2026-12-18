import Link from "next/link";
import { Leaf, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  const supportPhone = process.env.NEXT_PUBLIC_SUPPORT_PHONE;
  return <footer className="bg-[#102b20] text-white">
    <div className="container-page grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
      <div><Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold"><span className="grid size-10 place-items-center rounded-2xl bg-emerald-500"><Leaf /></span>ecocycle</Link><p className="mt-5 max-w-sm text-sm leading-7 text-emerald-100/70">A cleaner tomorrow starts with the choices we make today. Let’s make responsible waste collection simple for every community.</p><p className="mt-6 text-xs font-semibold tracking-widest text-emerald-300">LESS WASTE. MORE LIFE.</p></div>
      <div><h3 className="font-bold">Explore</h3><div className="mt-5 grid gap-3 text-sm text-emerald-100/70"><Link href="/services" className="hover:text-white">Our services</Link><Link href="/waste-categories" className="hover:text-white">Waste categories</Link><Link href="/#about-us" className="hover:text-white">About us</Link><Link href="/sign-up" className="hover:text-white">Create account</Link></div></div>
      <div><h3 className="font-bold">Your account</h3><div className="mt-5 grid gap-3 text-sm text-emerald-100/70"><Link href="/sign-in" className="hover:text-white">Sign in</Link><Link href="/dashboard" className="hover:text-white">Customer dashboard</Link><Link href="/services#how-it-works" className="hover:text-white">How it works</Link><Link href="/privacy-policy" className="hover:text-white">Privacy policy</Link><Link href="/terms" className="hover:text-white">Terms and conditions</Link></div></div>
      <div><h3 className="font-bold">Get in touch</h3><div className="mt-5 grid gap-4 text-sm text-emerald-100/70"><p className="flex items-center gap-3"><MapPin size={16}/> Serving local communities in Bangladesh</p>{supportEmail ? <a className="flex items-center gap-3 hover:text-white" href={`mailto:${supportEmail}`}><Mail size={16}/>{supportEmail}</a> : <p className="flex items-center gap-3"><Mail size={16}/> Support email not configured</p>}{supportPhone ? <a className="flex items-center gap-3 hover:text-white" href={`tel:${supportPhone}`}><Phone size={16}/>{supportPhone}</a> : <p className="flex items-center gap-3"><Phone size={16}/> Support phone not configured</p>}</div></div>
    </div>
    <div className="border-t border-white/10"><div className="container-page flex flex-col justify-between gap-3 py-5 text-xs text-emerald-100/50 sm:flex-row"><span>© {new Date().getFullYear()} EcoCycle. Built for a greener Bangladesh.</span><span className="flex items-center gap-1">Designed for a better planet <ArrowUpRight size={13}/></span></div></div>
  </footer>;
}
