"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { imageUrl } from "@/lib/supabase";

export default function Projects({ initialRows, initialMessage }: { initialRows: any[]; initialMessage: string }) {
  const [rows, setRows] = useState<any[]>(initialRows);
  const [msg, setMsg] = useState(initialMessage);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  useEffect(() => {
    setRows(initialRows);
    setMsg(initialMessage || (initialRows.length ? "" : "No approved projects yet."));
  }, [initialRows, initialMessage]);
  const shown = rows.filter((r) => (!type || r.type === type) && `${r.name} ${r.city}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <main>
      <section className="bg-olive py-12 text-ivory sm:py-16">
        <div className="container-edit rise">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">Jasvi Properties · Udhampur</p>
          <h1 className="type-page-title font-display">Land and plot projects</h1>
          <p className="mb-7 mt-3 max-w-2xl text-ivory/80">Discover approved land and layout projects in Udhampur and nearby areas.</p>
          <label htmlFor="project-search" className="sr-only">Search projects by name or city</label>
          <input id="project-search" type="search" placeholder="Search project or city…" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-12 w-full max-w-2xl rounded-full border border-white/70 bg-ivory px-5 text-charcoal outline-none transition focus:ring-4 focus:ring-terracotta/30 sm:px-6" />
        </div>
      </section>
      <div className="container-edit py-8">
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {["", "Residential", "Commercial", "Land"].map((t) => (
            <button key={t} aria-pressed={type === t} onClick={() => setType(t)} className={`min-h-11 rounded-full px-5 transition hover:-translate-y-0.5 ${type === t ? "bg-olive text-ivory shadow-lg" : "bg-white hover:bg-ivory"}`}>{t || "All projects"}</button>
          ))}
        </div>
        <p role="status" className="my-5">{msg || `${shown.length} project${shown.length === 1 ? "" : "s"} found`}</p>
        <div className="grid gap-6 md:grid-cols-12">
          {shown.map((r, index) => {
            const plots = r.properties.filter((p: any) => p.status === "approved");
            const open = plots.filter((p: any) => p.availability === "Available");
            const sold = plots.length - open.length;
            return (
              <article key={r.id} className={`lift group overflow-hidden rounded-3xl border border-warmBorder bg-white shadow-sm ${index % 4 === 0 || index % 4 === 3 ? "md:col-span-7" : "md:col-span-5"}`}>
                <Link href={`/projects/${r.id}`} className={`relative block overflow-hidden bg-olive ${index % 4 === 0 ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
                  {r.image_path
                    ? <Image src={imageUrl(r.image_path)} alt={`${r.name} land project in ${r.city}`} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition duration-700 ease-editorial group-hover:scale-[1.03]" />
                    : <span className="grid h-full place-items-center px-4 text-center font-display text-3xl text-ivory/70">{r.name}</span>}
                  <span className="absolute inset-0 bg-gradient-to-t from-forestDark/55 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-100" />
                  <span className="absolute left-3 top-3 rounded-full bg-ivory px-3 py-1.5 text-xs font-semibold text-charcoal">{r.type}</span>
                </Link>
                <div className="p-5 sm:p-6">
                  <h2 className="type-card-title break-words font-display">{r.name}</h2>
                  <p className="text-softGray">{r.city}</p>
                  <p className="my-2 line-clamp-2 text-sm">{r.description}</p>
                  <div className="my-4 grid grid-cols-3 gap-2 text-center">
                    {[["Listed", plots.length], ["Available", open.length], ["Sold", sold]].map(([label, n]) => <div key={label} className="rounded-2xl border border-warmBorder/70 bg-ivory py-3"><p className="font-display text-2xl text-olive">{n}</p><p className="text-xs">{label}</p></div>)}
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-sand" role="img" aria-label={`${sold} of ${plots.length} listed plots sold`}><div className="h-full bg-terracotta" style={{ width: `${plots.length ? (sold / plots.length) * 100 : 0}%` }} /></div>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p>{open.length > 0 ? `From ₹${Math.min(...open.map((p: any) => p.price)).toLocaleString("en-IN")}` : "No plots available now"}</p>
                    <Link href={`/projects/${r.id}`} className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-olive px-5 text-sm font-semibold text-ivory transition hover:bg-forestDark">View project</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {rows.length > 0 && !shown.length && <p className="mt-5 rounded-3xl border border-warmBorder bg-white p-8 text-center text-softGray sm:p-12">No projects match your search. Try another name or clear the selected type.</p>}
      </div>
    </main>
  );
}
