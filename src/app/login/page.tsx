"use client";
import { FormEvent, MouseEvent, useState } from "react";
import Link from "next/link";
import { Briefcase, Eye, EyeOff, Home, ShieldCheck, Store } from "lucide-react";
import { supabase } from "@/lib/supabase";

const ROLES = [
  { id: "buyer", label: "Buyer", Icon: Home, title: "Find your piece of land", text: "Save plots and track your enquiries." },
  { id: "seller", label: "Seller", Icon: Store, title: "Sell your plot with confidence", text: "Submit plots and follow their approval." },
  { id: "agent", label: "Agent", Icon: Briefcase, title: "All your listings in one place", text: "Manage plots and projects together." },
  { id: "admin", label: "Admin", Icon: ShieldCheck, title: "Keep Plotora trustworthy", text: "Review and approve every listing." },
];
const field = "w-full rounded-xl border border-charcoal/15 bg-white p-3 outline-none transition focus:border-olive focus:ring-4 focus:ring-olive/15";

export default function Login() {
  const [role, setRole] = useState("buyer");
  const [signup, setSignup] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [tilt, setTilt] = useState({ x: 55, z: 45 });
  const [picked, setPicked] = useState(5);
  const active = ROLES.find((r) => r.id === role)!;
  const joining = signup && role !== "admin";

  function move(e: MouseEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    setTilt({ x: 55 - ((e.clientY - box.top) / box.height - 0.5) * 24, z: 45 + ((e.clientX - box.left) / box.width - 0.5) * 40 });
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return setMsg("Supabase is not configured.");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const creds = { email: f.email, password: f.password };
    setBusy(true);
    setMsg("");
    try {
      if (joining) {
        const { data, error } = await supabase.auth.signUp({ ...creds, options: { data: { full_name: f.name, role } } });
        if (error) return setMsg(error.message);
        if (!data.session) return setMsg("Check your email to confirm your account.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword(creds);
        if (error) return setMsg(error.message);
        const profile = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
        if (profile.data?.role !== role) {
          await supabase.auth.signOut();
          return setMsg(profile.data ? `This is a ${profile.data.role} account. Choose the ${profile.data.role} tab.` : "Could not load your profile.");
        }
      }
      window.location.assign(role === "admin" ? "/admin" : "/account");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="container-edit py-10">
      <div className="rise grid overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">
        <div onMouseMove={move} onMouseLeave={() => setTilt({ x: 55, z: 45 })} className="relative order-last flex min-h-[320px] lg:order-first flex-col justify-between overflow-hidden bg-olive p-8 text-ivory">
          <div key={role} className="fade">
            <h2 className="font-display text-3xl">{active.title}</h2>
            <p className="mt-2 text-ivory/80">{active.text}</p>
          </div>
          <div className="scene flex justify-center py-12">
            <div className="tilt grid grid-cols-4 gap-2" style={{ transform: `rotateX(${tilt.x}deg) rotateZ(${tilt.z}deg)` }}>
              {Array.from({ length: 16 }, (_, i) => (
                <button type="button" key={i} aria-label={`Sample plot ${i + 1}`} aria-pressed={picked === i} onClick={() => setPicked(i)} className={`h-12 w-12 rounded-md border border-ivory/60 text-xs transition sm:h-14 sm:w-14 ${picked === i ? "-translate-x-2 -translate-y-2 bg-terracotta text-charcoal shadow-[8px_8px_0_rgba(0,0,0,0.3)]" : "bg-ivory/10 hover:bg-ivory/30"}`}>{i + 1}</button>
              ))}
            </div>
          </div>
          <p className="text-sm text-ivory/70">Sample plot {picked + 1} selected. Tap or click any plot.</p>
        </div>

        <div className="p-6 sm:p-10">
          <div className="grid grid-cols-4 gap-2">
            {ROLES.map(({ id, label, Icon }) => (
              <button key={id} type="button" aria-pressed={role === id} onClick={() => { setRole(id); setMsg(""); }} className={`flex flex-col items-center gap-1 rounded-2xl py-3 text-sm transition hover:-translate-y-1 ${role === id ? "bg-olive text-ivory shadow-lg" : "bg-ivory text-charcoal"}`}>
                <Icon className="h-5 w-5" />{label}
              </button>
            ))}
          </div>
          <h1 className="mb-5 mt-8 font-display text-3xl">{active.label} {joining ? "sign up" : "log in"}</h1>
          <form onSubmit={submit} className="grid gap-3">
            {joining && <input name="name" required aria-label="Full name" placeholder="Full name" className={field} />}
            <input name="email" type="email" required aria-label="Email" placeholder="Email" className={field} />
            <div className="relative">
              <input name="password" type={show ? "text" : "password"} minLength={8} required aria-label="Password" placeholder="Password" className={`${field} pr-12`} />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/60">{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
            </div>
            <button disabled={busy} className="rounded-xl bg-olive py-3 text-ivory transition hover:shadow-lg active:scale-[0.98] disabled:opacity-60">{busy ? "Please wait…" : joining ? "Create account" : "Log in"}</button>
          </form>
          <p role="status" className="my-3 text-sm text-red-700">{msg}</p>
          <div className="flex flex-wrap justify-between gap-3 text-sm">
            {role !== "admin" && <button type="button" className="underline" onClick={() => { setSignup(!signup); setMsg(""); }}>{signup ? "I have an account" : "Create an account"}</button>}
            <Link href="/reset" className="underline">Forgot password?</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
