"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Layer, LayerGroup, Map as LeafletMap } from "leaflet";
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
  const tiles = useRef<Layer | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const leaflet = useRef<typeof import("leaflet") | null>(null);
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("Loading plots…");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [baseLayer, setBaseLayer] = useState<"street" | "satellite">("street");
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
      const m = L.map(box.current!, { zoomControl: false }).setView([32.916, 75.141], 11);
      L.control.zoom({ position: "bottomright" }).addTo(m);
      m.on("click", () => setSpot([]));
      layer.current = L.layerGroup().addTo(m);
      watcher = new ResizeObserver(() => m.invalidateSize());
      watcher.observe(box.current!);
      leaflet.current = L;
      map.current = m;
      setReady(true);
    });
    return () => { gone = true; watcher?.disconnect(); if (map.current) (map.current as any)._animatingZoom = false; map.current?.stop().remove(); map.current = null; tiles.current = null; };
  }, []);

  useEffect(() => {
    const L = leaflet.current, m = map.current;
    if (!ready || !L || !m) return;
    tiles.current?.remove();
    tiles.current = baseLayer === "street"
      ? L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: "&copy; OpenStreetMap contributors",
        })
      : L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
          maxZoom: 19,
          attribution: "Tiles &copy; Esri",
        });
    tiles.current.addTo(m);
  }, [baseLayer, ready]);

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
      bubble.className = `grid h-14 w-14 place-items-center overflow-hidden rounded-full border-4 bg-olive font-display text-ivory shadow-xl ${plots.every((x) => x.availability === "Sold") ? "border-charcoal" : "border-terracotta"}`;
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
    <main className="relative h-[calc(100svh-4.5rem)] min-h-[480px] overflow-hidden sm:h-[calc(100svh-4.75rem)]">
      <div ref={box} role="region" aria-label="Interactive map of plots in Udhampur" className="relative z-0 h-full w-full" />
      <div className="absolute inset-x-3 top-3 z-10 mx-auto max-w-2xl">
        <div className="rounded-3xl border border-white/80 bg-ivory/95 p-4 shadow-[0_20px_70px_-30px_rgba(11,45,36,0.42)] backdrop-blur-xl sm:p-5">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-olive">Jasvi Properties · Udhampur</p>
              <h1 className="mt-1 font-display text-xl leading-tight text-charcoal sm:text-2xl">Find your place.</h1>
            </div>
            <span className="hidden h-px flex-1 bg-terracotta/60 sm:block" />
          </div>
          <label htmlFor="map-search" className="sr-only">Search plots by locality, project or plot number</label>
          <input id="map-search" type="search" placeholder="Search plot, project or locality…" value={q} onChange={(e) => setQ(e.target.value)} className="min-h-12 w-full rounded-2xl border border-warmBorder bg-white px-4 text-sm outline-none transition focus:border-olive focus:ring-4 focus:ring-terracotta/25 sm:text-base" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by availability">
              {["", "Available", "Sold"].map((s) => (
                <button key={s} aria-pressed={status === s} onClick={() => setStatus(s)} className={`min-h-10 rounded-full px-4 text-sm font-medium transition ${status === s ? "bg-olive text-ivory shadow-sm" : "border border-warmBorder bg-white text-charcoal hover:border-terracotta"}`}>{s || "All"}</button>
              ))}
            </div>
            <div className="flex gap-1 rounded-full border border-warmBorder bg-white p-1" role="group" aria-label="Map style">
              {([["street", "Street"], ["satellite", "Satellite"]] as const).map(([value, label]) => (
                <button key={value} aria-pressed={baseLayer === value} onClick={() => setBaseLayer(value)} className={`min-h-9 rounded-full px-3 text-xs font-semibold transition sm:px-4 sm:text-sm ${baseLayer === value ? "bg-white text-olive shadow-sm" : "text-softGray hover:text-charcoal"}`}>{label}</button>
              ))}
            </div>
          </div>
          <p role="status" className="mt-3 border-t border-warmBorder pt-2 text-xs text-softGray">
            {msg || `${shown.length} plot${shown.length === 1 ? "" : "s"} on the map${hidden ? ` · ${hidden} without a saved location` : ""}`}
          </p>
        </div>
      </div>
      {plot && (
        <section aria-label={title(plot)} className="absolute inset-x-3 bottom-4 z-20 mx-auto max-h-[48%] max-w-xl overflow-y-auto rounded-3xl border border-white/80 bg-ivory/95 p-4 shadow-[0_24px_80px_-28px_rgba(11,45,36,0.5)] backdrop-blur-xl sm:bottom-6 sm:max-h-[55%] sm:p-6">
          <button aria-label="Close property preview" onClick={() => setSpot([])} className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white text-xl shadow-sm">×</button>
          <div className="flex gap-3 sm:gap-4">
            {plot.property_images?.[0]
              ? <img src={imageUrl(plot.property_images[0].path)} alt={title(plot)} loading="lazy" width="128" height="128" className="h-24 w-24 shrink-0 rounded-2xl object-cover sm:h-32 sm:w-32" />
              : <div className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-olive text-xs text-ivory sm:h-32 sm:w-32">No photo</div>}
            <div className="min-w-0 flex-1 pr-9">
              <p className="font-display text-xl text-olive sm:text-2xl">₹{Number(plot.price).toLocaleString("en-IN")}</p>
              <h2 className="break-words font-display text-base sm:text-lg">{title(plot)}</h2>
              <p className="text-sm text-softGray">{[plot.locality, plot.city].filter(Boolean).join(", ")}</p>
              <p className="mt-1 text-sm">{plot.area_sqft} sq ft · {plot.type}{plot.facing ? ` · ${plot.facing} facing` : ""} · {plot.availability}</p>
            </div>
          </div>
          {plot.description && <p className="mt-3 line-clamp-2 text-sm">{plot.description}</p>}
          <div className="mt-4 flex gap-2 text-center text-sm">
            <Link href={`/plots/${plot.id}`} className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-olive font-medium text-olive transition hover:bg-olive hover:text-ivory">View details</Link>
            {plot.availability === "Available" && <a className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-terracotta font-semibold text-forestDark transition hover:bg-olive hover:text-ivory" target="_blank" rel="noopener noreferrer"
              href={`https://wa.me/${plot.contact_whatsapp}?text=${encodeURIComponent(`Hello, I am interested in Plot Number ${plot.plot_number}.${plot.project_name ? `\nProject: ${plot.project_name}` : ""}\nLocation: ${plot.city}\nPlease share more details.`)}`}>WhatsApp</a>}
          </div>
          {spot.length > 1 && <button className="mt-2 w-full text-sm underline" onClick={() => setIndex((index + 1) % spot.length)}>Next plot at this spot ({index + 1} of {spot.length})</button>}
        </section>
      )}
    </main>
  );
}
