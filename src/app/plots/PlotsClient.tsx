"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SlidersHorizontal } from "lucide-react";
import { imageUrl } from "@/lib/supabase";

export default function Plots({ initialRows, initialQuery, initialMessage }: { initialRows: any[]; initialQuery: string; initialMessage: string }) {
  const [rows, setRows] = useState<any[]>(initialRows);
  const [q, setQ] = useState(initialQuery);
  const [f, setF] = useState<Record<string, string>>({});
  const [limit, setLimit] = useState(12);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState(initialMessage);
  useEffect(() => {
    setRows(initialRows);
    setQ(initialQuery);
    setMsg(initialMessage);
  }, [initialRows, initialQuery, initialMessage]);
  const shown = rows.filter((p) => `${p.project_name} ${p.city} ${p.locality} ${p.plot_number} ${p.type}`.toLowerCase().includes(q.toLowerCase())
    && ["city", "locality", "project_name", "type", "availability"].every((k) => !f[k] || p[k] === f[k])
    && (!f.min || p.price >= +f.min) && (!f.max || p.price <= +f.max) && (!f.area || p.area_sqft >= +f.area))
    .sort((a, b) => f.sort === "low" ? a.price - b.price : f.sort === "high" ? b.price - a.price : 0);
  const input = "min-h-11 w-full min-w-0 rounded-xl border border-warmBorder bg-white px-3 py-2.5 outline-none transition focus:border-olive focus:ring-4 focus:ring-olive/10";
  return (
    <main>
      <section className="bg-olive py-12 text-ivory sm:py-16">
        <div className="container-edit rise">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">Jasvi Properties · Udhampur</p>
          <h1 className="type-page-title font-display">Explore plots in Udhampur</h1>
          <p className="mb-7 mt-3 max-w-2xl text-ivory/80">Search approved residential and commercial plots in Udhampur and nearby areas.</p>
          <label htmlFor="plot-search" className="sr-only">Search plots by city, project or plot number</label>
          <input id="plot-search" type="search" placeholder="Search city, project or plot number…" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-12 w-full max-w-2xl rounded-full border border-white/70 bg-ivory px-5 text-charcoal outline-none transition focus:ring-4 focus:ring-terracotta/30 sm:px-6" />
        </div>
      </section>
      <div className="container-edit py-8">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {["", "Residential", "Commercial"].map((t) => (
            <button key={t} aria-pressed={(f.type ?? "") === t} onClick={() => setF({ ...f, type: t })} className={`min-h-11 rounded-full px-4 text-sm transition hover:-translate-y-0.5 sm:px-5 ${(f.type ?? "") === t ? "bg-olive text-ivory shadow-lg" : "bg-white hover:bg-ivory"}`}>{t || "All plots"}</button>
          ))}
          <button aria-expanded={open} aria-controls="plot-filter-options" onClick={() => setOpen(!open)} className="ml-auto flex min-h-11 items-center gap-2 rounded-full border border-olive px-4 text-sm font-medium text-olive transition hover:bg-olive hover:text-ivory sm:px-5"><SlidersHorizontal className="h-4 w-4" />Filters</button>
        </div>
        {open && (
          <div id="plot-filter-options" className="fade mt-4 grid gap-3 rounded-3xl border border-warmBorder bg-white p-4 shadow-lg sm:grid-cols-2 lg:grid-cols-4">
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
          <select aria-label="Sort" value={f.sort ?? ""} className={`${input} w-full sm:w-auto sm:min-w-56`} onChange={(e) => setF({ ...f, sort: e.target.value })}><option value="">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
        </div>
        {!msg && !shown.length && <p className="rounded-2xl bg-white p-10 text-center">No plots match. Try clearing the filters.</p>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.slice(0, limit).map((p) => (
            <article key={p.id} className="lift group flex flex-col overflow-hidden rounded-3xl border border-warmBorder bg-white shadow-sm">
              <Link href={`/plots/${p.id}`} className="relative block aspect-[4/3] overflow-hidden bg-olive">
                {p.property_images?.[0]
                  ? <Image src={imageUrl(p.property_images[0].path)} alt={`${p.type} plot ${p.plot_number}${p.project_name ? ` in ${p.project_name}` : ""}, ${[p.locality, p.city].filter(Boolean).join(", ")}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-110" />
                  : <span className="grid h-full place-items-center font-display text-3xl text-ivory/70">Plot {p.plot_number}</span>}
                <span className="absolute left-3 top-3 rounded-full bg-ivory px-3 py-1.5 text-xs font-semibold text-charcoal">{p.type}</span>
                <span className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold ${p.availability === "Sold" ? "bg-charcoal text-ivory" : "bg-terracotta text-forestDark"}`}>{p.availability}</span>
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <p className="font-display text-2xl text-olive sm:text-3xl">₹{Number(p.price).toLocaleString("en-IN")}</p>
                <h2 className="type-card-title mt-1 break-words font-display">Plot {p.plot_number}{p.project_name ? `, ${p.project_name}` : ""}</h2>
                <p className="text-softGray">{[p.locality, p.city].filter(Boolean).join(", ")}</p>
                <p className="my-3 text-sm">{p.area_sqft} sq ft · {p.facing || "Facing not given"}</p>
                <div className="mt-auto flex gap-2 text-center text-sm">
                  <Link href={`/plots/${p.id}`} className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-olive text-olive transition hover:bg-olive hover:text-ivory">View details</Link>
                  {p.availability === "Available" && (
                    <a className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-olive text-ivory transition hover:bg-forestDark" target="_blank" rel="noopener noreferrer"
                      href={`https://wa.me/${p.contact_whatsapp}?text=${encodeURIComponent(`Hello, I am interested in Plot Number ${p.plot_number}.${p.project_name ? `\nProject: ${p.project_name}` : ""}\nLocation: ${p.city}\nPlease share more details.`)}`}>WhatsApp</a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
        {shown.length > limit && <button className="mx-auto mt-8 flex min-h-12 items-center rounded-full border border-olive px-6 text-olive transition hover:bg-olive hover:text-ivory" onClick={() => setLimit(limit + 12)}>Load more plots</button>}
      </div>
    </main>
  );
}
