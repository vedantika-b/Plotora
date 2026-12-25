"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { imageUrl, supabase } from "@/lib/supabase";

const Layout3D = dynamic(() => import("@/components/Layout3D"), { ssr: false });

export default function Home() {
  const [plots, setPlots] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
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
      <section className="relative flex min-h-[85svh] items-center overflow-hidden bg-olive text-ivory">
        <video className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden" src="/hero.mp4" poster="/hero.jpg" autoPlay muted loop playsInline />
        <div className="absolute inset-0 bg-charcoal/50" />
        <Layout3D />
        <div className="container-edit rise relative">
          <h1 className="max-w-2xl font-display text-5xl md:text-7xl">Discover Land. Build Your Future.</h1>
          <p className="my-6 max-w-xl text-lg">Explore verified plots and premium land projects in locations that matter.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/plots" className="rounded-full bg-ivory px-7 py-3 text-olive">Explore Plots</Link>
            <Link href="/projects" className="rounded-full border border-ivory px-7 py-3">Explore Projects</Link>
          </div>
        </div>
      </section>

      <section className="container-edit py-16">
        <h2 className="mb-6 font-display text-3xl">Featured Plots</h2>
        {!plots.length && <p>Approved plots will appear here.</p>}
        <div className="grid gap-5 md:grid-cols-3">
          {plots.slice(0, 3).map((p) => (
            <Link key={p.id} href={`/plots/${p.id}`} className={card}>
              {p.property_images?.[0] && <img src={imageUrl(p.property_images[0].path)} alt="" loading="lazy" className="mb-3 aspect-[4/3] w-full rounded-xl object-cover" />}
              <h3 className="font-display text-xl">Plot {p.plot_number}, {p.project_name}</h3>
              <p>{p.city} · {p.area_sqft} sq ft</p><p className="text-2xl text-olive">₹{Number(p.price).toLocaleString("en-IN")}</p>
            </Link>
          ))}
        </div>
      </section>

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

      <section className="bg-olive py-16 text-ivory">
        <div className="container-edit grid gap-8 md:grid-cols-3">
          {[["Verified listings", "Every listing is reviewed by an admin before it is shown."], ["Sellers and agents", "Enquire directly with the person handling the plot."], ["Land only", "Focused on residential and commercial plots and projects."]].map(([t, d]) => (
            <div key={t}><h3 className="font-display text-2xl text-terracotta">{t}</h3><p className="mt-2">{d}</p></div>
          ))}
        </div>
      </section>
      <section className="container-edit py-16 text-center">
        <h2 className="font-display text-3xl">Have a question?</h2>
        <Link href="/contact" className="mt-5 inline-block rounded-full bg-olive px-7 py-3 text-ivory">Contact us</Link>
      </section>
    </main>
  );
}
