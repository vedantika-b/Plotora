"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { imageUrl, supabase } from "@/lib/supabase";

export default function Plots() {
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [f, setF] = useState<Record<string, string>>({});
  const [limit, setLimit] = useState(12);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("Loading…");
  useEffect(() => {
    setQ(new URLSearchParams(window.location.search).get("q") ?? "");
    if (!supabase) return setMsg("Supabase is not configured.");
    supabase.from("properties").select("*, property_images(path)").eq("status", "approved").order("created_at", { ascending: false })
      .then(({ data, error }) => { setRows(data ?? []); setMsg(error ? error.message : ""); });
  }, []);
  const shown = rows.filter((p) => `${p.project_name} ${p.city} ${p.locality} ${p.plot_number} ${p.type}`.toLowerCase().includes(q.toLowerCase())
    && ["city", "locality", "project_name", "type", "availability"].every((k) => !f[k] || p[k] === f[k])
    && (!f.min || p.price >= +f.min) && (!f.max || p.price <= +f.max) && (!f.area || p.area_sqft >= +f.area))
    .sort((a, b) => f.sort === "low" ? a.price - b.price : f.sort === "high" ? b.price - a.price : 0);
  const input = "rounded-xl border border-charcoal/15 bg-white p-2.5 outline-none focus:border-olive";
  return (
    <main>
      <section className="bg-olive py-12 text-ivory">
        <div className="container-edit rise">
          <h1 className="font-display text-4xl md:text-5xl">Explore Plots</h1>
          <p className="mb-6 mt-2 text-ivory/80">Search approved residential and commercial plots.</p>
          <input aria-label="Search plots" placeholder="Search city, project or plot number…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full max-w-2xl rounded-full px-6 py-4 text-charcoal outline-none focus:ring-4 focus:ring-terracotta" />
        </div>
      </section>
      <div className="container-edit py-8">
        <div className="flex flex-wrap items-center gap-3">
          {["", "Residential", "Commercial"].map((t) => (
            <button key={t} aria-pressed={(f.type ?? "") === t} onClick={() => setF({ ...f, type: t })} className={`rounded-full px-5 py-2 transition hover:-translate-y-0.5 ${(f.type ?? "") === t ? "bg-olive text-ivory shadow-lg" : "bg-white"}`}>{t || "All plots"}</button>
          ))}
          <button aria-expanded={open} onClick={() => setOpen(!open)} className="ml-auto flex items-center gap-2 rounded-full border border-olive px-5 py-2 text-olive"><SlidersHorizontal className="h-4 w-4" />Filters</button>
        </div>
        {open && (
          <div className="fade mt-4 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
            {[["city", "City"], ["locality", "Locality"], ["project_name", "Project"], ["availability", "Status"]].map(([k, label]) => (
              <select key={k} aria-label={label} value={f[k] ?? ""} className={input} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
                <option value="">{label}: all</option>{[...new Set(rows.map((r) => r[k]).filter(Boolean))].map((v) => <option key={v}>{v}</option>)}
              </select>
            ))}
            {[["min", "Min price"], ["max", "Max price"], ["area", "Min sq ft"]].map(([k, label]) => <input key={k} type="number" aria-label={label} placeholder={label} value={f[k] ?? ""} className={input} onChange={(e) => setF({ ...f, [k]: e.target.value })} />)}
            <button className="text-left underline" onClick={() => { setF({}); setQ(""); }}>Clear all</button>
          </div>
        )}
        <div className="my-5 flex flex-wrap items-center justify-between gap-3">
          <p role="status">{msg || `${shown.length} plot${shown.length === 1 ? "" : "s"} found`}</p>
          <select aria-label="Sort" value={f.sort ?? ""} className={input} onChange={(e) => setF({ ...f, sort: e.target.value })}><option value="">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
        </div>
        {!msg && !shown.length && <p className="rounded-2xl bg-white p-10 text-center">No plots match. Try clearing the filters.</p>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.slice(0, limit).map((p) => (
            <article key={p.id} className="lift group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm">
              <Link href={`/plots/${p.id}`} className="relative block aspect-[4/3] overflow-hidden bg-olive">
                {p.property_images?.[0]
                  ? <img src={imageUrl(p.property_images[0].path)} alt={`Plot ${p.plot_number}`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                  : <span className="grid h-full place-items-center font-display text-3xl text-ivory/70">Plot {p.plot_number}</span>}
                <span className="absolute left-3 top-3 rounded-full bg-ivory px-3 py-1 text-xs">{p.type}</span>
                <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs text-white ${p.availability === "Sold" ? "bg-red-600" : "bg-green-700"}`}>{p.availability}</span>
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-display text-2xl text-olive">₹{Number(p.price).toLocaleString("en-IN")}</p>
                <h2 className="mt-1 break-words font-display text-xl">Plot {p.plot_number}{p.project_name ? `, ${p.project_name}` : ""}</h2>
                <p className="text-charcoal/70">{[p.locality, p.city].filter(Boolean).join(", ")}</p>
                <p className="my-3 text-sm">{p.area_sqft} sq ft · {p.facing || "Facing not given"}</p>
                <div className="mt-auto flex gap-2 text-center text-sm">
                  <Link href={`/plots/${p.id}`} className="flex-1 rounded-full border border-olive py-2.5 text-olive transition hover:bg-olive hover:text-ivory">View details</Link>
                  {p.availability === "Available" && (
                    <a className="flex-1 rounded-full bg-olive py-2.5 text-ivory" target="_blank" rel="noopener noreferrer"
                      href={`https://wa.me/${p.contact_whatsapp}?text=${encodeURIComponent(`Hello, I am interested in Plot Number ${p.plot_number}.${p.project_name ? `\nProject: ${p.project_name}` : ""}\nLocation: ${p.city}\nPlease share more details.`)}`}>WhatsApp</a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
        {shown.length > limit && <button className="mx-auto mt-8 block rounded-full border border-olive px-6 py-2 text-olive" onClick={() => setLimit(limit + 12)}>Load more</button>}
      </div>
    </main>
  );
}
