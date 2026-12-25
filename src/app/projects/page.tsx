"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { imageUrl, supabase } from "@/lib/supabase";

export default function Projects() {
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("Loading…");
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  useEffect(() => {
    if (!supabase) return setMsg("Supabase is not configured.");
    supabase.from("projects").select("*, properties(price,availability,status)").eq("status", "approved")
      .then(({ data, error }) => { setRows(data ?? []); setMsg(error ? error.message : data?.length ? "" : "No approved projects yet."); });
  }, []);
  const shown = rows.filter((r) => (!type || r.type === type) && `${r.name} ${r.city}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <main>
      <section className="bg-olive py-12 text-ivory">
        <div className="container-edit rise">
          <h1 className="font-display text-4xl md:text-5xl">Projects</h1>
          <p className="mb-6 mt-2 text-ivory/80">Discover approved land and layout projects.</p>
          <input aria-label="Search projects" placeholder="Search project or city…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full max-w-2xl rounded-full px-6 py-4 text-charcoal outline-none focus:ring-4 focus:ring-terracotta" />
        </div>
      </section>
      <div className="container-edit py-8">
        <div className="flex flex-wrap gap-3">
          {["", "Residential", "Commercial", "Land"].map((t) => (
            <button key={t} aria-pressed={type === t} onClick={() => setType(t)} className={`rounded-full px-5 py-2 transition hover:-translate-y-0.5 ${type === t ? "bg-olive text-ivory shadow-lg" : "bg-white"}`}>{t || "All projects"}</button>
          ))}
        </div>
        <p role="status" className="my-5">{msg || `${shown.length} project${shown.length === 1 ? "" : "s"} found`}</p>
        <div className="grid gap-6 md:grid-cols-2">
          {shown.map((r) => {
            const plots = r.properties.filter((p: any) => p.status === "approved");
            const open = plots.filter((p: any) => p.availability === "Available");
            const sold = plots.length - open.length;
            return (
              <article key={r.id} className="lift group overflow-hidden rounded-3xl bg-white shadow-sm">
                <Link href={`/projects/${r.id}`} className="relative block aspect-[16/9] overflow-hidden bg-olive">
                  {r.image_path
                    ? <img src={imageUrl(r.image_path)} alt={r.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                    : <span className="grid h-full place-items-center px-4 text-center font-display text-3xl text-ivory/70">{r.name}</span>}
                  <span className="absolute left-3 top-3 rounded-full bg-ivory px-3 py-1 text-xs">{r.type}</span>
                </Link>
                <div className="p-5">
                  <h2 className="break-words font-display text-2xl">{r.name}</h2>
                  <p className="text-charcoal/70">{r.city}</p>
                  <p className="my-2 line-clamp-2 text-sm">{r.description}</p>
                  <div className="my-4 grid grid-cols-3 gap-2 text-center">
                    {[["Listed", plots.length], ["Available", open.length], ["Sold", sold]].map(([label, n]) => <div key={label} className="rounded-2xl bg-ivory py-3"><p className="font-display text-2xl text-olive">{n}</p><p className="text-xs">{label}</p></div>)}
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-sand" role="img" aria-label={`${sold} of ${plots.length} listed plots sold`}><div className="h-full bg-terracotta" style={{ width: `${plots.length ? (sold / plots.length) * 100 : 0}%` }} /></div>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p>{open.length > 0 ? `From ₹${Math.min(...open.map((p: any) => p.price)).toLocaleString("en-IN")}` : "No plots available now"}</p>
                    <Link href={`/projects/${r.id}`} className="shrink-0 rounded-full bg-olive px-5 py-2 text-sm text-ivory">View project</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
