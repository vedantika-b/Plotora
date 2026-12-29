"use client";
import { useEffect, useRef, useState } from "react";
import type { CircleMarker, Map } from "leaflet";
import "leaflet/dist/leaflet.css";

export default function LocationPicker({ lat, lng }: { lat?: number | null; lng?: number | null }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<Map | null>(null);
  const pin = useRef<CircleMarker | null>(null);
  const [value, setValue] = useState({ lat: lat?.toString() ?? "", lng: lng?.toString() ?? "" });
  const [msg, setMsg] = useState("");
  const [ready, setReady] = useState(false);
  const pick = (a: number, b: number) => setValue({ lat: a.toFixed(6), lng: b.toFixed(6) });

  useEffect(() => {
    let watcher: ResizeObserver | undefined;
    let gone = false;
    import("leaflet").then((L) => {
      if (gone) return;
      const m = L.map(box.current!).setView(lat != null && lng != null ? [lat, lng] : [22.5, 79], lat != null ? 16 : 4);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(m);
      pin.current = L.circleMarker([0, 0], { radius: 9, color: "#163A2B", fillColor: "#C2A25A", fillOpacity: 1 });
      m.on("click", (e) => { const p = e.latlng.wrap(); pick(p.lat, p.lng); });
      watcher = new ResizeObserver(() => m.invalidateSize());
      watcher.observe(box.current!);
      map.current = m;
      setReady(true);
    });
    const form = box.current!.closest("form");
    const clear = () => setValue({ lat: "", lng: "" });
    form?.addEventListener("reset", clear);
    return () => { gone = true; watcher?.disconnect(); if (map.current) (map.current as any)._animatingZoom = false; map.current?.stop().remove(); map.current = null; form?.removeEventListener("reset", clear); };
  }, []);

  useEffect(() => {
    if (!map.current || !pin.current) return;
    const a = Number(value.lat), b = Number(value.lng);
    if (value.lat && value.lng && Math.abs(a) <= 90 && Math.abs(b) <= 180) pin.current.setLatLng([a, b]).addTo(map.current);
    else pin.current.remove();
  }, [value, ready]);

  function locate() {
    if (!navigator.geolocation) return setMsg("Your browser does not support location.");
    setMsg("Waiting for location permission…");
    navigator.geolocation.getCurrentPosition(
      (p) => { pick(p.coords.latitude, p.coords.longitude); map.current?.setView([p.coords.latitude, p.coords.longitude], 17); setMsg(`Accurate to about ${Math.round(p.coords.accuracy)} m. Check the pin.`); },
      () => setMsg("Could not get your location."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <fieldset className="grid gap-2 md:col-span-2">
      <legend className="font-display text-xl">Location (optional)</legend>
      <p className="text-sm">Click the map on the exact spot, or type the coordinates.</p>
      <div ref={box} className="relative z-0 h-72 rounded-2xl border" />
      <div className="flex flex-wrap gap-3">
        <input name="latitude" aria-label="Latitude" placeholder="Latitude" inputMode="decimal" value={value.lat} onChange={(e) => setValue({ ...value, lat: e.target.value })} className="rounded-xl border p-3" />
        <input name="longitude" aria-label="Longitude" placeholder="Longitude" inputMode="decimal" value={value.lng} onChange={(e) => setValue({ ...value, lng: e.target.value })} className="rounded-xl border p-3" />
        <button type="button" onClick={locate} className="rounded-full border border-olive px-4 py-2 text-olive">Use my current location</button>
        <button type="button" onClick={() => setValue({ lat: "", lng: "" })} className="underline">Clear</button>
      </div>
      <p role="status" className="text-sm">{msg}</p>
    </fieldset>
  );
}
