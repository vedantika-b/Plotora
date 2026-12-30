"use client";
import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function Reset() {
  const [signedIn, setSignedIn] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (!supabase) return setMsg("Supabase is not configured.");
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const { error } = signedIn
      ? await supabase!.auth.updateUser({ password: String(f.get("password")) })
      : await supabase!.auth.resetPasswordForEmail(String(f.get("email")), { redirectTo: `${window.location.origin}/reset` });
    setMsg(error ? error.message : signedIn ? "Password updated." : "If an account exists for that email, a reset link has been sent.");
  }

  return (
    <main className="container-edit py-16">
      <div className="mx-auto max-w-md rounded-3xl border border-warmBorder bg-white p-6 shadow-xl sm:p-9">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-olive">Secure account access</p>
      <h1 className="type-page-title mb-5 font-display">{signedIn ? "Set a new password" : "Reset your password"}</h1>
      <form key={signedIn ? "new" : "request"} onSubmit={submit} className="grid gap-3">
        {signedIn
          ? <input name="password" type="password" minLength={8} required placeholder="New password" className="min-h-12 rounded-xl border border-warmBorder px-4 py-3 outline-none transition focus:border-olive focus:ring-4 focus:ring-terracotta/20" />
          : <input name="email" type="email" required placeholder="Email" className="min-h-12 rounded-xl border border-warmBorder px-4 py-3 outline-none transition focus:border-olive focus:ring-4 focus:ring-terracotta/20" />}
        <button className="mt-1 min-h-12 rounded-full bg-olive py-3 font-semibold text-ivory transition hover:bg-forestDark">{signedIn ? "Update password" : "Send reset link"}</button>
      </form>
      <p role="status" className="my-4">{msg}</p>
      <Link href="/login" className="font-medium text-olive underline decoration-terracotta underline-offset-4">Back to login</Link>
      </div>
    </main>
  );
}
