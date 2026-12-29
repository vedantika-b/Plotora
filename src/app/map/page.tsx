"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { LayerGroup, Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { imageUrl, supabase } from "@/lib/supabase";

const price = (n: number) => {
  const v = Number(n);
  return v >= 1e7 ? `₹${+(v / 1e7).toFixed(2)} Cr` : v >= 1e5 ? `₹${+(v / 1e5).toFixed(2)} L` : `₹${v.toLocaleString("en-IN")}`;
};
const title = (p: any) => `Plot ${p.plot_number}${p.project_name ? `, ${p.project_name}` : ""}`;

export default function PlotMap() {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const leaflet = useRef<typeof import("leaflet") | null>(null);
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("Loading plots…");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [spot, setSpot] = useState<string[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!supabase) return setMsg("Supabase is not configured.");
    supabase.from("properties").select("*, property_images(path)").eq("status", "approved")
      .then(({ data, error }) => { setRows(data ?? []); setMsg(error ? error.message : ""); });
  }, []);

  useEffect(() => {
    let gone = false;
    let watcher: ResizeObserver | undefined;
    import("leaflet").then((L) => {
      if (gone) return;
      const m = L.map(box.current!, { zoomControl: false }).setView([22.5, 79], 5);
      L.control.zoom({ position: "bottomright" }).addTo(m);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(m);
      m.on("click", () => setSpot([]));
      layer.current = L.layerGroup().addTo(m);
      watcher = new ResizeObserver(() => m.invalidateSize());
      watcher.observe(box.current!);
      leaflet.current = L;
      map.current = m;
      setReady(true);
    });
    return () => { gone = true; watcher?.disconnect(); if (map.current) (map.current as any)._animatingZoom = false; map.current?.stop().remove(); map.current = null; };
  }, []);

  const located = useMemo(() => rows.filter((p) => p.latitude != null && p.longitude != null), [rows]);
  const shown = useMemo(() => located.filter((p) => (!status || p.availability === status)
    && `${title(p)} ${p.locality ?? ""} ${p.city}`.toLowerCase().includes(q.trim().toLowerCase())), [located, q, status]);

  // one marker per location; plots sharing a location are grouped
  useEffect(() => {
    const L = leaflet.current, m = map.current;
    if (!ready || !L || !m) return;
    layer.current!.clearLayers();
    setSpot([]);
    const groups: Record<string, any[]> = {};
    shown.forEach((p) => (groups[`${p.latitude},${p.longitude}`] ??= []).push(p));
    Object.values(groups).forEach((plots) => {
      const p = plots[0];
      const pin = document.createElement("div");
      pin.className = "flex w-max -translate-x-1/2 -translate-y-full flex-col items-center";
      const bubble = document.createElement("div");
      bubble.className = `grid h-14 w-14 place-items-center overflow-hidden rounded-full border-4 bg-olive font-display text-ivory shadow-xl ${plots.every((x) => x.availability === "Sold") ? "border-red-600" : "border-green-600"}`;
      if (p.property_images?.[0]) {
        const img = document.createElement("img");
        img.src = imageUrl(p.property_images[0].path);
        img.alt = "";
        img.className = "h-full w-full object-cover";
        bubble.append(img);
      } else bubble.textContent = p.plot_number.slice(0, 5);
      const label = document.createElement("span");
      label.className = "mt-1 whitespace-nowrap rounded-full bg-ivory px-2 py-0.5 text-xs font-semibold text-charcoal shadow";
      label.textContent = plots.length > 1 ? `${plots.length} plots` : price(p.price);
      pin.append(bubble, label);
      L.marker([+p.latitude, +p.longitude], { icon: L.divIcon({ html: pin, className: "", iconSize: [0, 0] }), title: title(p), keyboard: true })
        .on("click", () => { setSpot(plots.map((x) => x.id)); setIndex(0); })
        .addTo(layer.current!);
    });
    if (shown.length) m.fitBounds(L.latLngBounds(shown.map((p) => [+p.latitude, +p.longitude])), { padding: [80, 80], maxZoom: 15, animate: false });
  }, [ready, shown]);

  const plot = rows.find((p) => p.id === spot[index]);
  const hidden = rows.length - located.length;

  return (
    <main className="relative h-[calc(100svh-5rem)] min-h-[520px]">
      <div ref={box} aria-label="Map of plots" className="relative z-0 h-full w-full" />
      <div className="absolute inset-x-3 top-3 z-10 mx-auto max-w-xl">
        <h1 className="sr-only">Plot Map</h1>
        <input aria-label="Search plots" placeholder="Search plot, project or city…" value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded-full bg-white px-5 py-3 shadow-xl outline-none focus:ring-4 focus:ring-terracotta" />
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {["", "Available", "Sold"].map((s) => (
            <button key={s} aria-pressed={status === s} onClick={() => setStatus(s)} className={`rounded-full px-4 py-1.5 text-sm shadow ${status === s ? "bg-olive text-ivory" : "bg-white"}`}>{s || "All"}</button>
          ))}
        </div>
        <p role="status" className="mx-auto mt-2 w-fit rounded-full bg-ivory/95 px-3 py-1 text-center text-xs shadow">
          {msg || `${shown.length} plot${shown.length === 1 ? "" : "s"} on the map${hidden ? ` · ${hidden} without a saved location` : ""}`}
        </p>
      </div>
      {plot && (
        <section aria-label={title(plot)} className="absolute inset-x-3 bottom-8 z-20 mx-auto max-h-[60%] max-w-lg overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl">
          <button aria-label="Close" onClick={() => setSpot([])} className="absolute right-3 top-2 z-10 h-8 w-8 rounded-full bg-ivory text-xl shadow">×</button>
          <div className="flex gap-4">
            {plot.property_images?.[0]
              ? <img src={imageUrl(plot.property_images[0].path)} alt={title(plot)} className="h-32 w-32 shrink-0 rounded-2xl object-cover" />
              : <div className="grid h-32 w-32 shrink-0 place-items-center rounded-2xl bg-olive text-xs text-ivory">No photo</div>}
            <div className="min-w-0 pr-8">
              <p className="font-display text-2xl text-olive">₹{Number(plot.price).toLocaleString("en-IN")}</p>
              <h2 className="break-words font-display text-lg">{title(plot)}</h2>
              <p className="text-sm text-charcoal/70">{[plot.locality, plot.city].filter(Boolean).join(", ")}</p>
              <p className="mt-1 text-sm">{plot.area_sqft} sq ft · {plot.type}{plot.facing ? ` · ${plot.facing} facing` : ""} · {plot.availability}</p>
            </div>
          </div>
          {plot.description && <p className="mt-3 line-clamp-2 text-sm">{plot.description}</p>}
          <div className="mt-3 flex gap-2 text-center text-sm">
            <Link href={`/plots/${plot.id}`} className="flex-1 rounded-full border border-olive py-2.5 text-olive">View details</Link>
            {plot.availability === "Available" && <a className="flex-1 rounded-full bg-olive py-2.5 text-ivory" target="_blank" rel="noopener noreferrer"
              href={`https://wa.me/${plot.contact_whatsapp}?text=${encodeURIComponent(`Hello, I am interested in Plot Number ${plot.plot_number}.${plot.project_name ? `\nProject: ${plot.project_name}` : ""}\nLocation: ${plot.city}\nPlease share more details.`)}`}>WhatsApp</a>}
          </div>
          {spot.length > 1 && <button className="mt-2 w-full text-sm underline" onClick={() => setIndex((index + 1) % spot.length)}>Next plot at this spot ({index + 1} of {spot.length})</button>}
        </section>
      )}
    </main>
  );
}
