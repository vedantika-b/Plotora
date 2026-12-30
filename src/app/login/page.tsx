"use client";
import { FormEvent, MouseEvent, useState } from "react";
import Link from "next/link";
import { Briefcase, Eye, EyeOff, ShieldCheck, Store } from "lucide-react";
import { supabase } from "@/lib/supabase";

const ROLES = [
  { id: "seller", label: "Seller", Icon: Store, title: "Sell your plot with confidence", text: "Submit plots and follow their approval." },
  { id: "agent", label: "Agent", Icon: Briefcase, title: "All your listings in one place", text: "Manage plots and projects together." },
  { id: "admin", label: "Admin", Icon: ShieldCheck, title: "Keep Jasvi Properties trustworthy", text: "Review and approve every listing." },
];
const field = "w-full rounded-xl border border-warmBorder bg-white px-4 py-3 outline-none transition placeholder:text-softGray/70 focus:border-olive focus:ring-4 focus:ring-terracotta/20";

export default function Login() {
  const [role, setRole] = useState("seller");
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
      <div className="rise mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-warmBorder/70 bg-white shadow-[0_28px_90px_-42px_rgba(11,45,36,0.42)] lg:grid-cols-[1.05fr_0.95fr]">
        <div onMouseMove={move} onMouseLeave={() => setTilt({ x: 55, z: 45 })} className="relative order-last flex min-h-[320px] flex-col justify-between overflow-hidden bg-olive p-6 text-ivory sm:p-8 lg:order-first lg:p-10">
          <div key={role} className="fade">
            <h2 className="type-section-title font-display">{active.title}</h2>
            <p className="mt-2 text-ivory/80">{active.text}</p>
          </div>
          <div className="scene flex justify-center py-10 sm:py-12">
            <div className="tilt grid grid-cols-3 gap-2" style={{ transform: `rotateX(${tilt.x}deg) rotateZ(${tilt.z}deg)` }}>
              {Array.from({ length: 16 }, (_, i) => (
                <button type="button" key={i} aria-label={`Sample plot ${i + 1}`} aria-pressed={picked === i} onClick={() => setPicked(i)} className={`h-12 w-12 rounded-md border border-ivory/60 text-xs transition sm:h-14 sm:w-14 ${picked === i ? "-translate-x-2 -translate-y-2 bg-terracotta text-charcoal shadow-[8px_8px_0_rgba(0,0,0,0.3)]" : "bg-ivory/10 hover:bg-ivory/30"}`}>{i + 1}</button>
              ))}
            </div>
          </div>
          <p className="text-sm text-ivory/70">Sample plot {picked + 1} selected. Tap or click any plot.</p>
        </div>

        <div className="p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {ROLES.map(({ id, label, Icon }) => (
              <button key={id} type="button" aria-pressed={role === id} onClick={() => { setRole(id); setMsg(""); }} className={`flex min-w-0 flex-col items-center gap-1 rounded-2xl border px-1 py-3 text-xs transition duration-200 hover:-translate-y-0.5 sm:text-sm ${role === id ? "border-olive bg-olive text-ivory shadow-md" : "border-transparent bg-ivory text-charcoal hover:border-terracotta/60"}`}>
                <Icon className="h-5 w-5" />{label}
              </button>
            ))}
          </div>
          <h1 className="type-page-title mb-6 mt-8 font-display">{active.label} {joining ? "sign up" : "log in"}</h1>
          <form onSubmit={submit} className="grid gap-4">
            {joining && <input name="name" required aria-label="Full name" placeholder="Full name" className={field} />}
            <input name="email" type="email" required aria-label="Email" placeholder="Email" className={field} />
            <div className="relative">
              <input name="password" type={show ? "text" : "password"} minLength={8} required aria-label="Password" placeholder="Password" className={`${field} pr-12`} />
              <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/60">{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
            </div>
            <button disabled={busy} className="mt-1 min-h-12 rounded-xl bg-olive py-3 font-semibold text-ivory shadow-sm transition hover:-translate-y-0.5 hover:bg-forestDark hover:shadow-lg active:scale-[0.98] disabled:opacity-60">{busy ? "Please wait…" : joining ? "Create account" : "Log in"}</button>
          </form>
          <p role="status" className="my-3 text-sm text-red-700">{msg}</p>
          <div className="flex flex-wrap justify-between gap-3 text-sm">
            {role !== "admin" && <button type="button" className="font-medium text-olive underline decoration-terracotta underline-offset-4" onClick={() => { setSignup(!signup); setMsg(""); }}>{signup ? "I have an account" : "Create an account"}</button>}
            <Link href="/reset" className="font-medium text-olive underline decoration-terracotta underline-offset-4">Forgot password?</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
