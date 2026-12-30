"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";
import { imageUrl } from "@/lib/supabase";
import Contact from "./contact/page";

const SIZES: [string, number, number][] = [["All plots", 0, Infinity], ["Under 1000 sq ft", 0, 999], ["1000 to 2000 sq ft", 1000, 2000], ["Over 2000 sq ft", 2001, Infinity]];

export default function Home({ initialPlots, initialProjects }: { initialPlots: any[]; initialProjects: any[] }) {
  const [plots] = useState<any[]>(initialPlots);
  const [projects] = useState<any[]>(initialProjects);
  const [size, setSize] = useState(0);
  const sized = plots.filter((p) => p.area_sqft >= SIZES[size][1] && p.area_sqft <= SIZES[size][2]);
  const cities = [...new Set(plots.map((p) => p.city))];
  const card = "lift rounded-2xl border border-warmBorder bg-white p-5 shadow-sm";
  return (
    <main>
      <section className="relative flex min-h-[92svh] items-end overflow-hidden bg-forestDark text-ivory">
        <video
          className="absolute inset-0 h-full w-full object-cover object-center"
          autoPlay
          loop
          muted
          playsInline
          poster="/site-video-poster.jpg"
          aria-hidden="true"
        >
          <source src="/site-video.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-charcoal/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-forestDark/95 via-forestDark/45 to-forestDark/20" />
        <div className="container-edit relative grid flex-1 items-end gap-8 pb-10 pt-28 sm:pb-14 sm:pt-32 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16 lg:pb-20">
          <div className="rise max-w-3xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-terracotta sm:text-sm">Real estate · Udhampur, Jammu &amp; Kashmir</p>
            <h1 className="type-hero-title max-w-[13ch] font-display drop-shadow-sm">Discover Land. Build Your Future.</h1>
            <p className="my-5 max-w-xl text-base leading-relaxed text-ivory/90 sm:my-6 sm:text-lg">Explore approved residential plots and land projects across Udhampur, with clear details and direct contact with the lister.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/plots" className="inline-flex min-h-12 items-center justify-center rounded-full bg-terracotta px-6 font-semibold text-forestDark shadow-lg transition hover:-translate-y-0.5 hover:bg-ivory hover:shadow-xl">Browse available plots</Link>
              <Link href="/projects" className="inline-flex min-h-12 items-center justify-center rounded-full border border-ivory/60 bg-charcoal/10 px-6 font-medium text-ivory transition hover:border-terracotta hover:bg-ivory/10">Explore projects</Link>
            </div>
          </div>
          <form action="/plots" className="w-full rounded-3xl border border-white/70 bg-ivory/95 p-5 text-charcoal shadow-2xl backdrop-blur-xl sm:p-6 lg:justify-self-end">
            <label htmlFor="hero-property-search" className="block font-display text-2xl">Find a plot</label>
            <p className="mb-4 mt-1 text-sm text-softGray">Search by locality, project or plot number.</p>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <input id="hero-property-search" name="q" type="search" placeholder="Try a locality or project" className="min-h-12 min-w-0 rounded-full border border-warmBorder bg-white px-5 text-base outline-none transition focus:border-olive focus:ring-4 focus:ring-olive/10" />
              <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-olive px-6 font-semibold text-ivory transition hover:bg-forestDark">
                <Search className="h-4 w-4" aria-hidden="true" /> Search
              </button>
            </div>
            <Link href="/map" className="mt-4 inline-flex min-h-10 items-center text-sm font-semibold text-olive underline underline-offset-4">Explore plots on the map</Link>
          </form>
        </div>
      </section>

      <section className="section-space bg-white">
        <div className="container-edit grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-olive sm:text-sm">Our approach</p>
          <h2 className="type-section-title my-4 max-w-xl font-display">Land, listed with clarity.</h2>
          {[["Reviewed first", "An admin checks each listing before it is shown."], ["See the layout", "View where a plot sits among its neighbours."], ["Talk directly", "Message the seller or agent on WhatsApp."]].map(([t, d]) => (
            <div key={t} className="mt-5 border-l-2 border-terracotta pl-5 transition-all duration-300 hover:pl-7"><h3 className="type-card-title font-display">{t}</h3><p className="mt-1 leading-relaxed text-softGray">{d}</p></div>
          ))}
          </div>
          <figure className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-sand shadow-xl">
            <Image src="/planned-layout-aerial.png" alt="Aerial view of residential plots among green hills" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/85 to-transparent px-5 pb-4 pt-12 text-sm text-ivory">Illustrative planned layout</figcaption>
          </figure>
        </div>
      </section>

      <section className="relative isolate flex min-h-[26rem] items-center justify-center overflow-hidden bg-forestDark py-20 text-center text-ivory sm:min-h-[34rem]">
        <Image src="/future-address-aerial.png" alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-forestDark/50 via-charcoal/55 to-forestDark/80" />
        <div className="container-edit relative max-w-4xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-terracotta sm:text-sm">A considered place to begin</p>
          <h2 className="type-section-title mx-auto max-w-3xl font-display">Picture your future address.</h2>
          <p className="mx-auto mt-4 max-w-xl text-ivory/85">Review plot details, compare availability and contact the lister directly.</p>
          <Link href="/plots" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-terracotta px-7 font-semibold text-forestDark shadow-lg transition hover:-translate-y-0.5 hover:bg-ivory hover:shadow-xl">Explore properties</Link>
        </div>
      </section>

      <section className="bg-olive py-16 text-ivory sm:py-20"><div className="container-edit text-center">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-terracotta sm:text-sm">Current listings</p>
        <h2 className="type-section-title mb-7 font-display sm:mb-8">Featured plots</h2>
        <div className="mb-8 flex flex-wrap justify-center gap-2.5">
          {SIZES.map(([label], i) => <button key={label} aria-pressed={size === i} onClick={() => setSize(i)} className={`min-h-11 rounded-full border border-terracotta px-4 py-2 text-sm transition hover:-translate-y-0.5 sm:px-5 ${size === i ? "bg-terracotta text-charcoal" : "text-ivory hover:bg-white/10"}`}>{label}</button>)}
        </div>
        {!sized.length && <p className="rounded-3xl border border-terracotta/40 bg-white/5 p-7 sm:p-10">No plots in this range yet. <Link href="/contact" className="font-semibold underline underline-offset-4">Tell us what you need</Link>.</p>}
        <div className="grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-3">
          {sized.slice(0, 3).map((p) => (
            <article key={p.id} className={`${card} group overflow-hidden rounded-3xl p-0 text-charcoal`}>
              <Link href={`/plots/${p.id}`} className="relative block aspect-[4/3] overflow-hidden bg-sand">
                {p.property_images?.[0] && <Image src={imageUrl(p.property_images[0].path)} alt={`Plot ${p.plot_number}${p.project_name ? ` in ${p.project_name}` : ""}, ${p.city}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />}
                {!p.property_images?.[0] && <span className="grid h-full place-items-center font-display text-4xl text-olive/70">Plot {p.plot_number}</span>}
                <span className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold ${p.availability === "Sold" ? "bg-charcoal text-ivory" : "bg-terracotta text-forestDark"}`}>{p.availability}</span>
              </Link>
              <div className="p-5">
                <p className="text-sm text-softGray">{[p.locality, p.city].filter(Boolean).join(", ")}</p>
                <h3 className="type-card-title mt-1 font-display">Plot {p.plot_number}{p.project_name ? `, ${p.project_name}` : ""}</h3>
                <p className="mt-2 text-sm">{p.area_sqft} sq ft · {p.type}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-display text-2xl text-olive">₹{Number(p.price).toLocaleString("en-IN")}</p>
                  <Link href={`/plots/${p.id}`} className="inline-flex min-h-11 items-center rounded-full border border-olive px-5 text-sm font-semibold text-olive transition hover:bg-olive hover:text-ivory">View details</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div></section>

      {projects.length > 0 && (
        <section className="container-edit py-14 sm:py-16">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-olive sm:text-sm">Curated places</p>
          <h2 className="type-section-title mb-6 font-display">Featured projects</h2>
          <div className="grid gap-5 lg:grid-cols-12">
            {projects.map((p, index) => (
              <Link key={p.id} href={`/projects/${p.id}`} className={`${card} group overflow-hidden rounded-3xl p-0 transition hover:-translate-y-1 hover:shadow-xl ${index % 3 === 0 ? "lg:col-span-7" : "lg:col-span-5"}`}>
                <span className={`relative block overflow-hidden bg-olive ${index % 3 === 0 ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
                  {p.image_path
                    ? <Image src={imageUrl(p.image_path)} alt={`${p.name} land project in ${p.city}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                    : <span className="grid h-full place-items-center px-5 text-center font-display text-2xl text-ivory/80">{p.name}</span>}
                </span>
                <span className="block p-5"><span className="text-sm text-softGray">{p.city} · {p.type}</span><span className="type-card-title mt-2 block font-display">{p.name}</span><span className="mt-4 inline-block text-sm font-semibold text-olive underline underline-offset-4">View project</span></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {cities.length > 0 && (
        <section className="container-edit pb-14 sm:pb-16">
          <h2 className="type-section-title mb-5 font-display">Explore by location</h2>
          <div className="flex flex-wrap gap-2.5">{cities.map((c) => <Link key={c} href={`/plots?q=${encodeURIComponent(c)}`} className="inline-flex min-h-11 items-center rounded-full border border-olive px-5 text-olive transition hover:bg-olive hover:text-ivory">{c}</Link>)}</div>
        </section>
      )}

      <section className="container-edit py-14 sm:py-20">
        <h2 className="type-section-title mb-7 text-center font-display sm:mb-8">From layout to life</h2>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {[["/planned-roads-plots.png", "Planned roads and plots"], ["/room-to-build-aerial.png", "Room to build your way"]].map(([src, caption]) => (
            <figure key={src} className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-sand shadow-lg ring-1 ring-charcoal/5">
              <Image src={src} alt={`Illustration: ${caption}`} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition duration-700 ease-editorial group-hover:scale-[1.03]" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forestDark/90 via-charcoal/30 to-transparent p-5 pt-20 font-display text-xl text-ivory sm:p-7 sm:pt-24 sm:text-2xl">{caption}<span className="mt-1 block font-body text-xs text-ivory/75">Illustration</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-sage/15 py-14 text-charcoal sm:py-16">
        <div className="container-edit grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[["Reviewed listings", "Every listing is reviewed by an admin before it is shown."], ["Direct enquiries", "Enquire directly with the person handling the plot."], ["Plots and projects", "Browse residential and commercial listings in one place."]].map(([t, d]) => (
            <div key={t} className="border-t border-terracotta/70 pt-5"><h3 className="type-card-title font-display text-olive">{t}</h3><p className="mt-2 max-w-sm leading-relaxed text-softGray">{d}</p></div>
          ))}
        </div>
      </section>
      <section className="bg-charcoal py-4 sm:py-8"><Contact embedded /></section>
    </main>
  );
}
