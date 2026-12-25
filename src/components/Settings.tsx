"use client";
import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function useSettings() {
  const [settings, setSettings] = useState<{ contact_whatsapp: string | null; announcement: string | null } | null>(null);
  useEffect(() => {
    supabase?.from("settings").select("*").eq("id", 1).maybeSingle().then(({ data }) => setSettings(data));
  }, []);
  return settings;
}

export function Announcement() {
  const text = useSettings()?.announcement;
  return text ? <p className="bg-terracotta px-4 py-2 text-center text-sm text-charcoal">{text}</p> : null;
}

export function SettingsForm() {
  const current = useSettings();
  const [msg, setMsg] = useState("");
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const { error } = await supabase!.from("settings").update({ contact_whatsapp: f.get("contact_whatsapp") || null, announcement: f.get("announcement") || null }).eq("id", 1).select().single();
    setMsg(error ? error.message : "Settings saved.");
  }
  if (!current) return <p>Settings are not available. Run 009_settings.sql in Supabase.</p>;
  return (
    <form onSubmit={save} className="grid max-w-xl gap-3 rounded-3xl bg-white p-6">
      <label>Contact WhatsApp number, with country code<input name="contact_whatsapp" pattern="[1-9][0-9]{9,14}" defaultValue={current.contact_whatsapp ?? ""} className="mt-1 block w-full rounded-xl border p-3" /></label>
      <label>Announcement shown at the top of every page<input name="announcement" maxLength={200} defaultValue={current.announcement ?? ""} className="mt-1 block w-full rounded-xl border p-3" /></label>
      <button className="rounded-full bg-olive py-3 text-ivory">Save settings</button>
      <p role="status">{msg}</p>
    </form>
  );
}
