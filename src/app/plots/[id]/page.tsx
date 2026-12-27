"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { imageUrl, supabase } from "@/lib/supabase";

export default function PlotDetails() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [plot, setPlot] = useState<any>(null);
  const [all, setAll] = useState<any[]>([]);
  const [near, setNear] = useState<string[]>([]);
  const [admin, setAdmin] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [msg, setMsg] = useState("Loading…");
  const [images, setImages] = useState<any[]>([]);
  const [photo, setPhoto] = useState(0);
  const [grey, setGrey] = useState<any[]>([]);
  const [layout, setLayout] = useState("");
  const [ratio, setRatio] = useState(1);
  const [points, setPoints] = useState("");
  useEffect(() => {
    setLayout(""); setRatio(1); setPoints("");
    if (!plot?.project_id || !supabase) return;
    supabase.from("projects").select("layout_path").eq("id", plot.project_id).maybeSingle().then(({ data }) => {
      if (!data?.layout_path) return;
      const img = new Image();
      img.onload = () => { setRatio(img.naturalHeight / img.naturalWidth); setLayout(img.src); };
      img.src = imageUrl(data.layout_path);
    });
  }, [plot]);
  const [lister, setLister] = useState<any>(null);
  const [here, setHere] = useState<{ lat: number; lng: number } | null>(null);
  const [geo, setGeo] = useState("");
  useEffect(() => { setHere(null); setGeo(""); setPhoto(0); }, [id]);
  function locate() {
    if (!navigator.geolocation) return setGeo("Your browser does not support location.");
    setGeo("Waiting for location permission…");
    navigator.geolocation.getCurrentPosition(
      (pos) => { setHere({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setGeo(""); },
      (err) => setGeo(err.code === 1 ? "Location permission was denied." : "Could not get your location."),
      { timeout: 10000 },
    );
  }
  function distanceKm(lat: number, lng: number) {
    const rad = (n: number) => (n * Math.PI) / 180;
    const h = Math.sin(rad(lat - here!.lat) / 2) ** 2 + Math.cos(rad(here!.lat)) * Math.cos(rad(lat)) * Math.sin(rad(lng - here!.lng) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }

  const load = useCallback(async () => {
    if (!supabase) return setMsg("Supabase is not configured.");
    const { data: p } = await supabase.from("properties").select("*").eq("id", id).maybeSingle();
    if (!p) return setMsg("Plot not found.");
    const [group, links, user] = await Promise.all([
      supabase.from("properties").select("*, plot_boundaries(polygon)").eq("project_name", p.project_name).eq("city", p.city).eq("owner_id", p.owner_id).match(p.project_name ? {} : { id }),
      supabase.from("plot_neighbors").select("neighbor_id").eq("property_id", id),
      supabase.auth.getUser(),
    ]);
    setPlot(p); setAll(group.data ?? []); setNear((links.data ?? []).map((n) => n.neighbor_id));
    if (user.data.user) {
      const { data } = await supabase.from("profiles").select("role").eq("id", user.data.user.id).single();
      setAdmin(data?.role === "admin");
    }
    setImages((await supabase.from("property_images").select("path").eq("property_id", id)).data ?? []);
    setLister((await supabase.rpc("lister_info", { p_id: id })).data?.[0] ?? null);
    setGrey(p.project_name ? (await supabase.rpc("pending_shapes", { p_id: id })).data ?? [] : []);
    setMsg("");
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const shape = (p: any) => (Array.isArray(p.plot_boundaries) ? p.plot_boundaries[0] : p.plot_boundaries)?.polygon as number[][] | undefined;
  const colour = (p: any) => p.status !== "approved" ? "#9ca3af" : p.id === id ? "#14532d" : p.availability === "Sold" ? "#dc2626" : near.includes(p.id) ? "#facc15" : "#4ade80";

  async function configure(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const polygon = f.points.trim().split(/\s+/).map((s) => s.split(",").map(Number));
    if (f.points.trim() && (polygon.length < 3 || polygon.some((v) => v.length !== 2 || v.some((n) => !(n >= 0 && n <= 100))))) return setMsg("Enter at least 3 points as x,y from 0 to 100.");
    if (f.points.trim()) {
      const { error } = await supabase!.from("plot_boundaries").upsert({ property_id: id, polygon });
      if (error) return setMsg(error.message);
    }
    const numbers = f.neighbors.split(",").map((s) => s.trim()).filter(Boolean);
    if (numbers.length) {
      const rows = all.filter((p) => p.id !== id && numbers.includes(p.plot_number)).map((p) => ({ property_id: id, neighbor_id: p.id }));
      if (rows.length !== numbers.length) return setMsg("A neighbor plot number was not found.");
      const removed = await supabase!.from("plot_neighbors").delete().eq("property_id", id);
      const added = removed.error ? removed : await supabase!.from("plot_neighbors").insert(rows);
      if (added.error) return setMsg(added.error.message);
    }
    load();
  }

  async function callback(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const { data: { user } } = await supabase!.auth.getUser();
    if (!user) return setMsg("Please log in to request a callback.");
    const { error } = await supabase!.from("enquiries").insert({ property_id: id, ...Object.fromEntries(new FormData(form)) });
    setMsg(error ? error.message : "Request sent.");
    if (!error) form.reset();
  }

  if (!plot) return <main className="container-edit py-20">{msg}</main>;
  const hidden = grey.filter((g) => !all.some((p) => p.plot_number === g.plot_number))
    .map((g) => ({ id: `hidden-${g.plot_number}`, plot_number: g.plot_number, status: "pending", plot_boundaries: { polygon: g.polygon } }));
  const drawn = [...all.filter(shape), ...hidden];
  return (
    <main className="container-edit py-10">
      <p className="text-sm uppercase tracking-[0.2em] text-terracotta">{plot.type} plot</p>
      <h1 className="font-display text-4xl md:text-5xl">Plot {plot.plot_number}{plot.project_name ? `, ${plot.project_name}` : ""}</h1>
      <p className="mb-6 mt-1">{[plot.locality, plot.city].filter(Boolean).join(", ")}</p>
      {images.length > 0 && (
        <div>
          <img src={imageUrl((images[photo] ?? images[0]).path)} alt={`Plot ${plot.plot_number}`} className="aspect-[16/9] w-full rounded-3xl object-cover" />
          {images.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">{images.map((i, n) => <button key={i.path} aria-label={`Photo ${n + 1}`} onClick={() => setPhoto(n)}><img src={imageUrl(i.path)} alt="" className={`h-20 w-28 max-w-none rounded-xl object-cover ${n === photo ? "ring-2 ring-olive" : "opacity-60"}`} /></button>)}</div>}
        </div>
      )}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {[["Area", `${plot.area_sqft} sq ft`], ["Dimensions", plot.dimensions], ["Facing", plot.facing], ["Type", plot.type], ["Status", plot.availability], ["Plot number", plot.plot_number]].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-white p-4"><dt className="text-sm text-charcoal/60">{label}</dt><dd className="font-display text-xl">{value || "Not given"}</dd></div>
            ))}
          </dl>
          {plot.description && <><h2 className="mt-8 font-display text-2xl">About this plot</h2><p className="mt-2 whitespace-pre-line">{plot.description}</p></>}
          {plot.amenities && <><h2 className="mt-8 font-display text-2xl">Amenities</h2><ul className="mt-3 flex flex-wrap gap-2">{plot.amenities.split(",").map((x: string) => <li key={x} className="rounded-full bg-sand/60 px-4 py-1">{x.trim()}</li>)}</ul></>}
        </div>
        <aside className="rounded-3xl bg-white p-6 shadow-lg lg:sticky lg:top-6">
          {lister && <p className="mb-4 border-b border-charcoal/10 pb-3">Listed by <b>{lister.full_name || "Name not given"}</b><span className="block text-sm capitalize text-charcoal/60">{lister.role}</span></p>}
          <p className="text-sm text-charcoal/60">Price</p>
          <p className="mb-4 font-display text-4xl text-olive">₹{Number(plot.price).toLocaleString("en-IN")}</p>
      {plot.availability === "Available" && <a className="block text-center rounded-full bg-olive px-6 py-3 text-ivory" target="_blank" rel="noopener noreferrer" onClick={() => { supabase!.from("enquiries").insert({ property_id: id }).then(() => {}); }} href={`https://wa.me/${plot.contact_whatsapp}?text=${encodeURIComponent(`Hello, I am interested in Plot Number ${plot.plot_number}.${plot.project_name ? `\nProject: ${plot.project_name}` : ""}\nLocation: ${plot.city}\nPlease share more details.`)}`}>Enquire on WhatsApp</a>}
      <button className="mt-3 w-full rounded-full border border-olive py-3 text-olive" onClick={async () => { const { error } = await supabase!.from("favourites").insert({ property_id: id }); setMsg(!error || error.code === "23505" ? "Saved to favourites." : "Log in to save plots."); }}>Save to favourites</button>
          <form onSubmit={callback} className="mt-5 grid gap-2 border-t border-charcoal/10 pt-4">
            <p className="font-display text-xl">Request a callback</p>
            <input name="name" required maxLength={80} aria-label="Your name" placeholder="Your name" className="rounded-xl border p-3" />
            <input name="phone" required inputMode="numeric" pattern="[0-9]{10,15}" title="10 to 15 digits" aria-label="Your phone number" placeholder="Phone number, digits only" className="rounded-xl border p-3" />
            <p className="text-xs text-charcoal/60">Your name and number will be shared with the lister and Plotora admin.</p>
            <button className="rounded-full bg-olive py-3 text-ivory">Send request</button>
            <p role="status" className="text-sm">{msg}</p>
          </form>
        </aside>
      </div>
      {plot.latitude != null && plot.longitude != null && <iframe title="Plot location on Google Maps" loading="lazy" className="my-4 h-80 w-full rounded-2xl" src={`https://www.google.com/maps?q=${plot.latitude},${plot.longitude}&output=embed`} />}
      {plot.latitude != null && plot.longitude != null && (
        <div className="mb-4">
          <button className="rounded-full border border-olive px-5 py-2 text-olive" onClick={locate}>Use my location</button>
          <p role="status" className="my-2">{geo}</p>
          {here && <p>About {distanceKm(+plot.latitude, +plot.longitude).toFixed(1)} km away in a straight line. <a className="underline" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/dir/?api=1&origin=${here.lat},${here.lng}&destination=${plot.latitude},${plot.longitude}`}>Get directions</a></p>}
        </div>
      )}
      {plot.availability === "Available" && <a className="inline-block rounded-full bg-olive px-6 py-3 text-ivory" target="_blank" rel="noopener noreferrer" onClick={() => { supabase!.from("enquiries").insert({ property_id: id }).then(() => {}); }} href={`https://wa.me/${plot.contact_whatsapp}?text=${encodeURIComponent(`Hello, I am interested in Plot Number ${plot.plot_number}.${plot.project_name ? `\nProject: ${plot.project_name}` : ""}\nLocation: ${plot.city}\nPlease share more details.`)}`}>Enquire on WhatsApp</a>}
      <h2 className="mt-10 font-display text-2xl">Project layout</h2>
      <p className="text-sm">Illustrative layout, not to scale. Dark green: selected. Yellow: nearby. Green: available. Red: sold. Grey: not yet available.</p>
      {drawn.length || (admin && layout) ? (
        <>
          <button className="mr-3 underline" onClick={() => setZoom(Math.min(zoom + 0.5, 4))}>Zoom in</button>
          <button className="underline" onClick={() => setZoom(Math.max(zoom - 0.5, 1))}>Zoom out</button>
          <div className="max-h-[70vh] overflow-auto rounded-2xl bg-white">
            <svg viewBox={`0 0 100 ${100 * ratio}`} style={{ width: `${zoom * 100}%` }} onClick={(e) => {
              if (!admin) return;
              const box = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - box.left) / box.width) * 100, y = ((e.clientY - box.top) / box.height) * 100;
              setPoints((old) => `${old} ${x.toFixed(1)},${y.toFixed(1)}`.trim());
            }}>
              {layout && <image href={layout} width="100" height={100 * ratio} />}
              {drawn.map((p) => {
                const pts = shape(p)!.map(([x, y]) => [x, y * ratio]);
                const mid = [0, 1].map((i) => pts.reduce((s, v) => s + v[i], 0) / pts.length);
                return (
                  <g key={p.id} role="link" tabIndex={0} aria-label={`Plot ${p.plot_number}`} className="cursor-pointer" onClick={() => { if (!p.id.startsWith("hidden-") && (!admin || p.id !== id)) router.push(`/plots/${p.id}`); }} onKeyDown={(e) => e.key === "Enter" && !p.id.startsWith("hidden-") && router.push(`/plots/${p.id}`)}>
                    <polygon points={pts.join(" ")} fill={colour(p)} fillOpacity={layout ? 0.6 : 1} stroke="#fff" strokeWidth="0.4" />
                    <text x={mid[0]} y={mid[1]} fontSize="3" textAnchor="middle" fill={p.id === id ? "#fff" : "#111"}>{p.plot_number}</text>
                  </g>
                );
              })}
              {admin && points && <polyline points={points.split(" ").map((v) => { const [x, y] = v.split(",").map(Number); return `${x},${y * ratio}`; }).join(" ")} fill="rgba(194,162,90,0.4)" stroke="#111" strokeWidth="0.5" />}
            </svg>
          </div>
        </>
      ) : <p className="py-4">The layout has not been configured yet.</p>}
      {admin && (
        <form onSubmit={configure} className="mt-6 grid max-w-xl gap-3">
          <p className="text-sm">Click each corner of this plot on the map, then save. <button type="button" className="underline" onClick={() => setPoints("")}>Clear points</button></p>
          <input name="points" value={points} onChange={(e) => setPoints(e.target.value)} placeholder="Corners, e.g. 10,10 30,10 30,30 10,30" className="rounded-xl border p-3" />
          <input name="neighbors" placeholder="Nearby plot numbers, e.g. 10, 12" className="rounded-xl border p-3" />
          <button className="rounded-full bg-olive py-2 text-ivory">Save layout</button>
        </form>
      )}
      <p role="status">{msg}</p>
    </main>
  );
}
