"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { imageUrl, supabase } from "@/lib/supabase";
import Link from "next/link";
import NextImage from "next/image";
import { jsonLd, SITE_IS_INDEXABLE, SITE_URL } from "@/lib/seo";

export default function PlotDetails({ initialPlot }: { initialPlot: any }) {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [plot, setPlot] = useState<any>(initialPlot);
  const [all, setAll] = useState<any[]>([]);
  const [near, setNear] = useState<string[]>([]);
  const [admin, setAdmin] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [msg, setMsg] = useState("Loading…");
  const [images, setImages] = useState<any[]>(initialPlot?.property_images ?? []);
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
  useEffect(() => {
    setPlot(initialPlot);
    setImages(initialPlot?.property_images ?? []);
  }, [initialPlot]);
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
    const p = initialPlot ?? (await supabase.from("properties").select("*").eq("id", id).maybeSingle()).data;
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
    setImages(initialPlot?.id === id && initialPlot.property_images
      ? initialPlot.property_images
      : (await supabase.from("property_images").select("path").eq("property_id", id)).data ?? []);
    setLister((await supabase.rpc("lister_info", { p_id: id })).data?.[0] ?? null);
    setGrey(p.project_name ? (await supabase.rpc("pending_shapes", { p_id: id })).data ?? [] : []);
    setMsg("");
  }, [id, initialPlot]);
  useEffect(() => { load(); }, [load]);

  const shape = (p: any) => (Array.isArray(p.plot_boundaries) ? p.plot_boundaries[0] : p.plot_boundaries)?.polygon as number[][] | undefined;
  const colour = (p: any) => p.status !== "approved" ? "#777B74" : p.id === id ? "#123E32" : p.availability === "Sold" ? "#252824" : near.includes(p.id) ? "#D8B777" : "#82977D";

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
      <nav aria-label="Breadcrumb" className="mb-4 text-sm">
        <ol className="flex flex-wrap gap-2">
          <li><Link href="/" className="underline">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/plots" className="underline">Plots</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Plot {plot.plot_number}</li>
        </ol>
      </nav>
      {SITE_IS_INDEXABLE && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: new URL("/", SITE_URL).toString() },
                { "@type": "ListItem", position: 2, name: "Plots", item: new URL("/plots", SITE_URL).toString() },
                { "@type": "ListItem", position: 3, name: `Plot ${plot.plot_number}`, item: new URL(`/plots/${encodeURIComponent(plot.id)}`, SITE_URL).toString() },
              ],
            }),
          }}
        />
      )}
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-olive">{plot.type} plot</p>
      <h1 className="type-page-title font-display">Plot {plot.plot_number}{plot.project_name ? `, ${plot.project_name}` : ""}</h1>
      <p className="mb-6 mt-1">{[plot.locality, plot.city].filter(Boolean).join(", ")}</p>
      {images.length > 0 && (
        <div>
          <NextImage src={imageUrl((images[photo] ?? images[0]).path)} alt={`${plot.type} plot ${plot.plot_number}${plot.project_name ? ` in ${plot.project_name}` : ""}, ${[plot.locality, plot.city].filter(Boolean).join(", ")}`} width={1200} height={675} sizes="(max-width: 1024px) 100vw, 66vw" className="aspect-[16/9] w-full rounded-3xl object-cover" preload />
          {images.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">{images.map((i, n) => <button key={i.path} aria-label={`Photo ${n + 1}`} onClick={() => setPhoto(n)}><NextImage src={imageUrl(i.path)} alt={`Photo ${n + 1} of plot ${plot.plot_number}`} width={112} height={80} sizes="112px" className={`h-20 w-28 max-w-none rounded-xl object-cover ${n === photo ? "ring-2 ring-olive" : "opacity-60"}`} /></button>)}</div>}
        </div>
      )}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {[["Area", `${plot.area_sqft} sq ft`], ["Dimensions", plot.dimensions], ["Facing", plot.facing], ["Type", plot.type], ["Status", plot.availability], ["Plot number", plot.plot_number]].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-warmBorder/70 bg-white p-4"><dt className="text-sm text-charcoal/60">{label}</dt><dd className="font-display text-xl">{value || "Not given"}</dd></div>
            ))}
          </dl>
          {plot.description && <><h2 className="type-section-title mt-8 font-display">About this plot</h2><p className="mt-2 whitespace-pre-line">{plot.description}</p></>}
          {plot.amenities && <><h2 className="type-section-title mt-8 font-display">Amenities</h2><ul className="mt-3 flex flex-wrap gap-2">{plot.amenities.split(",").map((x: string) => <li key={x} className="rounded-full bg-sand/60 px-4 py-1">{x.trim()}</li>)}</ul></>}
        </div>
        <aside className="rounded-3xl border border-warmBorder/70 bg-white p-6 shadow-lg lg:sticky lg:top-6">
          {lister && <p className="mb-4 border-b border-charcoal/10 pb-3">Listed by <b>{lister.full_name || "Name not given"}</b><span className="block text-sm capitalize text-charcoal/60">{lister.role}</span></p>}
          <p className="text-sm text-charcoal/60">Price</p>
          <p className="mb-4 break-words font-display text-3xl text-olive sm:text-4xl">₹{Number(plot.price).toLocaleString("en-IN")}</p>
      {plot.availability === "Available" && <a className="block text-center rounded-full bg-olive px-6 py-3 text-ivory" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${plot.contact_whatsapp}?text=${encodeURIComponent(`Hello, I am interested in Plot Number ${plot.plot_number}.${plot.project_name ? `\nProject: ${plot.project_name}` : ""}\nLocation: ${plot.city}\nPlease share more details.`)}`}>Enquire on WhatsApp</a>}
          <form onSubmit={callback} className="mt-5 grid gap-2 border-t border-charcoal/10 pt-4">
            <p className="font-display text-xl">Request a callback</p>
            <input name="name" required maxLength={80} aria-label="Your name" placeholder="Your name" className="rounded-xl border p-3" />
            <input name="phone" required inputMode="numeric" pattern="[0-9]{10,15}" title="10 to 15 digits" aria-label="Your phone number" placeholder="Phone number, digits only" className="rounded-xl border p-3" />
            <p className="text-xs text-charcoal/60">Your name and number will be shared with the lister and Jasvi Properties admin.</p>
            <button className="rounded-full bg-olive py-3 font-semibold text-ivory transition hover:bg-forestDark">Send request</button>
            <p role="status" className="text-sm">{msg}</p>
          </form>
        </aside>
      </div>
      {plot.latitude != null && plot.longitude != null && <iframe title="Plot location on Google Maps" loading="lazy" className="my-4 h-80 w-full rounded-2xl" src={`https://www.google.com/maps?q=${plot.latitude},${plot.longitude}&output=embed`} />}
      {SITE_IS_INDEXABLE && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "RealEstateListing",
              name: `Plot ${plot.plot_number}${plot.project_name ? `, ${plot.project_name}` : ""}`,
              description: plot.description || `${plot.type} plot in ${[plot.locality, plot.city].filter(Boolean).join(", ")}.`,
              url: new URL(`/plots/${encodeURIComponent(plot.id)}`, SITE_URL).toString(),
              ...(images.length ? { image: images.map((image) => imageUrl(image.path)) } : {}),
              ...(plot.locality || plot.city ? {
                address: {
                  "@type": "PostalAddress",
                  addressLocality: plot.locality || plot.city,
                  ...(plot.city ? { addressRegion: "Jammu and Kashmir" } : {}),
                  addressCountry: "IN",
                },
              } : {}),
              ...((plot.area_sqft != null || plot.dimensions) ? {
                additionalProperty: [
                  ...(plot.area_sqft != null ? [{
                    "@type": "PropertyValue",
                    name: "Plot area",
                    value: Number(plot.area_sqft),
                    unitCode: "FTK",
                  }] : []),
                  ...(plot.dimensions ? [{
                    "@type": "PropertyValue",
                    name: "Dimensions",
                    value: plot.dimensions,
                  }] : []),
                ],
              } : {}),
              ...(plot.availability === "Available" || plot.availability === "Sold"
                ? {
                    offers: {
                      "@type": "Offer",
                      ...(plot.price != null ? { price: Number(plot.price), priceCurrency: "INR" } : {}),
                      availability: plot.availability === "Available"
                        ? "https://schema.org/InStock"
                        : "https://schema.org/SoldOut",
                    },
                  }
                : {}),
            }),
          }}
        />
      )}
      {plot.latitude != null && plot.longitude != null && (
        <div className="mb-4">
          <button className="rounded-full border border-olive px-5 py-2 text-olive" onClick={locate}>Use my location</button>
          <p role="status" className="my-2">{geo}</p>
          {here && <p>About {distanceKm(+plot.latitude, +plot.longitude).toFixed(1)} km away in a straight line. <a className="underline" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/dir/?api=1&origin=${here.lat},${here.lng}&destination=${plot.latitude},${plot.longitude}`}>Get directions</a></p>}
        </div>
      )}
      <h2 className="mt-10 font-display text-2xl">Project layout</h2>
      <p className="text-sm text-softGray">Illustrative layout, not to scale. Forest green: selected. Gold: nearby. Sage: available. Charcoal: sold. Grey: not yet available.</p>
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
              {admin && points && <polyline points={points.split(" ").map((v) => { const [x, y] = v.split(",").map(Number); return `${x},${y * ratio}`; }).join(" ")} fill="rgba(216,183,119,0.4)" stroke="#252824" strokeWidth="0.5" />}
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
