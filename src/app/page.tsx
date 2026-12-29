"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { imageUrl, supabase } from "@/lib/supabase";
import Contact from "./contact/page";

const SIZES: [string, number, number][] = [["All plots", 0, Infinity], ["Under 1000 sq ft", 0, 999], ["1000 to 2000 sq ft", 1000, 2000], ["Over 2000 sq ft", 2001, Infinity]];

const Layout3D = dynamic(() => import("@/components/Layout3D"), { ssr: false });

export default function Home() {
  const [plots, setPlots] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [size, setSize] = useState(0);
  const sized = plots.filter((p) => p.area_sqft >= SIZES[size][1] && p.area_sqft <= SIZES[size][2]);
  useEffect(() => {
    if (!supabase) return;
    supabase.from("properties").select("*, property_images(path)").eq("status", "approved").eq("availability", "Available")
      .order("featured", { ascending: false }).order("created_at", { ascending: false }).then(({ data }) => setPlots(data ?? []));
    supabase.from("projects").select("*").eq("status", "approved").order("featured", { ascending: false }).limit(3).then(({ data }) => setProjects(data ?? []));
  }, []);
  const cities = [...new Set(plots.map((p) => p.city))];
  const card = "lift rounded-2xl bg-white p-5 shadow-sm";
  return (
    <main>
      <section className="relative flex min-h-[100svh] items-end pb-20 pt-32 overflow-hidden bg-olive text-ivory">
        <video className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden" src="/site-video.mp4" poster="/site-video-poster.jpg" autoPlay muted loop playsInline />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/50 to-charcoal/20" />
        <Layout3D />
        <div className="container-edit rise relative">
          <p className="mb-3 text-sm uppercase tracking-[0.3em] text-terracotta">Plots and land projects</p>
          <h1 className="max-w-2xl font-display text-5xl md:text-7xl">Discover Land. Build Your Future.</h1>
          <p className="my-6 max-w-xl text-lg">Explore verified plots and premium land projects in locations that matter.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/plots" className="rounded-full bg-ivory px-7 py-3 text-olive">Explore Plots</Link>
            <Link href="/projects" className="rounded-full border border-ivory px-7 py-3">Explore Projects</Link>
          </div>
        </div>
      </section>

      <section className="container-edit grid items-center gap-10 py-20 lg:grid-cols-2">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-terracotta">Our vision</p>
          <h2 className="my-4 font-display text-4xl">Land, listed with clarity.</h2>
          {[["Reviewed first", "An admin checks each listing before it is shown."], ["See the layout", "View where a plot sits among its neighbours."], ["Talk directly", "Message the seller or agent on WhatsApp."]].map(([t, d]) => (
            <div key={t} className="mt-4 border-l-2 border-terracotta pl-5 transition-all hover:pl-8"><h3 className="font-display text-xl">{t}</h3><p className="text-charcoal/70">{d}</p></div>
          ))}
        </div>
        <figure className="zoom overflow-hidden rounded-3xl shadow-xl"><video src="/site-video.mp4" poster="/site-video-poster.jpg" autoPlay muted loop playsInline preload="none" aria-label="Illustration of a plotted neighbourhood" className="w-full" /><figcaption className="bg-white px-4 py-2 text-xs">Illustration</figcaption></figure>
      </section>

      <section className="relative flex min-h-[70svh] items-center justify-center overflow-hidden text-center text-ivory">
        <video className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden" src="/site-video.mp4" poster="/site-video-poster.jpg" autoPlay muted loop playsInline preload="none" />
        <div className="absolute inset-0 bg-charcoal/45" />
        <div className="relative px-5"><h2 className="font-display text-4xl md:text-5xl">Picture your future address.</h2><p className="mt-3">Animated illustration of a plotted layout.</p><Link href="/plots" className="mt-6 inline-block rounded-full bg-terracotta px-7 py-3 text-charcoal">Explore Properties</Link></div>
      </section>

      <section className="bg-charcoal py-20 text-ivory"><div className="container-edit text-center">
        <h2 className="mb-6 font-display text-4xl">Featured Plots</h2>
        <div className="mb-8 flex flex-wrap justify-center gap-3">
          {SIZES.map(([label], i) => <button key={label} aria-pressed={size === i} onClick={() => setSize(i)} className={`rounded-full border border-terracotta px-5 py-2 text-sm transition hover:-translate-y-0.5 ${size === i ? "bg-terracotta text-charcoal" : ""}`}>{label}</button>)}
        </div>
        {!sized.length && <p className="rounded-3xl border border-terracotta/40 p-10">No plots in this range yet. <Link href="/contact" className="underline">Tell us what you need</Link>.</p>}
        <div className="grid gap-5 md:grid-cols-3">
          {sized.slice(0, 3).map((p) => (
            <Link key={p.id} href={`/plots/${p.id}`} className={`${card} text-left text-charcoal`}>
              {p.property_images?.[0] && <img src={imageUrl(p.property_images[0].path)} alt="" loading="lazy" className="mb-3 aspect-[4/3] w-full rounded-xl object-cover" />}
              <h3 className="font-display text-xl">Plot {p.plot_number}{p.project_name ? `, ${p.project_name}` : ""}</h3>
              <p>{p.city} · {p.area_sqft} sq ft</p><p className="text-2xl text-olive">₹{Number(p.price).toLocaleString("en-IN")}</p>
            </Link>
          ))}
        </div>
      </div></section>

      {projects.length > 0 && (
        <section className="container-edit pb-16">
          <h2 className="mb-6 font-display text-3xl">Featured Projects</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {projects.map((p) => <Link key={p.id} href={`/projects/${p.id}`} className={card}><h3 className="font-display text-xl">{p.name}</h3><p>{p.city} · {p.type}</p></Link>)}
          </div>
        </section>
      )}

      {cities.length > 0 && (
        <section className="container-edit pb-16">
          <h2 className="mb-6 font-display text-3xl">Explore by Location</h2>
          <div className="flex flex-wrap gap-3">{cities.map((c) => <Link key={c} href={`/plots?q=${encodeURIComponent(c)}`} className="rounded-full border border-olive px-6 py-2 text-olive hover:bg-olive hover:text-ivory">{c}</Link>)}</div>
        </section>
      )}

      <section className="container-edit py-20">
        <h2 className="mb-8 text-center font-display text-4xl">From layout to life</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {[["/junction.jpg", "Planned roads and plots"], ["/dusk.jpg", "Room to build your way"]].map(([poster, t]) => (
            <figure key={poster} className="zoom relative overflow-hidden rounded-3xl"><video src="/site-video.mp4" poster="/site-video-poster.jpg" autoPlay muted loop playsInline preload="none" aria-label={`Illustration: ${t}`} className="aspect-[16/10] w-full object-cover" /><figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal p-5 font-display text-2xl text-ivory">{t}<span className="block text-xs">Illustration</span></figcaption></figure>
          ))}
        </div>
      </section>

      <section className="bg-olive py-16 text-ivory">
        <div className="container-edit grid gap-8 md:grid-cols-3">
          {[["Verified listings", "Every listing is reviewed by an admin before it is shown."], ["Sellers and agents", "Enquire directly with the person handling the plot."], ["Land only", "Focused on residential and commercial plots and projects."]].map(([t, d]) => (
            <div key={t}><h3 className="font-display text-2xl text-terracotta">{t}</h3><p className="mt-2">{d}</p></div>
          ))}
        </div>
      </section>
      <section className="bg-charcoal py-8"><Contact /></section>
    </main>
  );
}
