"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { imageUrl, supabase } from "@/lib/supabase";
import { jsonLd, SITE_IS_INDEXABLE, SITE_URL } from "@/lib/seo";
import Image from "next/image";

export default function Project({ initialProject }: { initialProject: any }) {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(initialProject);
  const [msg, setMsg] = useState(initialProject ? "" : "Loading…");
  const [lister, setLister] = useState<any>(null);
  const [only, setOnly] = useState("");
  const [canAdd, setCanAdd] = useState(false);
  useEffect(() => {
    if (!supabase || !project) return;
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      const { data } = await supabase!.from("profiles").select("role").eq("id", user.id).single();
      setCanAdd(data?.role === "admin" || (user.id === project.owner_id && (data?.role === "seller" || data?.role === "agent")));
    });
  }, [project]);
  useEffect(() => {
    if (!supabase) return setMsg("Supabase is not configured.");
    if (initialProject?.id === id) {
      setProject(initialProject);
      setMsg("");
    } else {
      supabase.from("projects").select("*, properties(*)").eq("id", id).eq("status", "approved").maybeSingle()
        .then(({ data }) => { setProject(data); setMsg(data ? "" : "Project not found."); });
    }
    supabase.rpc("lister_info", { p_id: id }).then(({ data }) => setLister(data?.[0] ?? null));
  }, [id, initialProject]);
  if (!project) return <main className="container-edit py-20">{msg}</main>;
  const plots = project.properties.filter((p: any) => p.status === "approved");
  const count = (a: string) => plots.filter((p: any) => p.availability === a).length;
  const shown = plots.filter((p: any) => !only || p.availability === only)
    .sort((a: any, b: any) => a.plot_number.localeCompare(b.plot_number, undefined, { numeric: true }));
  return (
    <main>
      <section className="relative flex min-h-[22rem] items-end overflow-hidden bg-forestDark py-12 text-ivory sm:min-h-[26rem] sm:py-16">
        {project.image_path && <Image src={imageUrl(project.image_path)} alt={`${project.name} land project in ${project.city}`} fill sizes="100vw" className="object-cover" preload />}
        <div className="absolute inset-0 bg-gradient-to-t from-forestDark/95 via-forestDark/35 to-charcoal/10" />
        <div className="container-edit rise relative">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-terracotta sm:text-sm">{project.type} project</p>
          <h1 className="type-page-title max-w-4xl break-words font-display">{project.name}</h1>
          <p className="mt-2 text-ivory/85">{project.city}{lister && ` · Listed by ${lister.full_name || "Name not given"} (${lister.role})`}</p>
        </div>
      </section>
      <div className="container-edit py-10">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm">
          <ol className="flex flex-wrap gap-2">
            <li><Link href="/" className="underline">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/projects" className="underline">Projects</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{project.name}</li>
          </ol>
        </nav>
        {SITE_IS_INDEXABLE && (
          <>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: jsonLd({
                  "@context": "https://schema.org",
                  "@type": "BreadcrumbList",
                  itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: new URL("/", SITE_URL).toString() },
                    { "@type": "ListItem", position: 2, name: "Projects", item: new URL("/projects", SITE_URL).toString() },
                    { "@type": "ListItem", position: 3, name: project.name, item: new URL(`/projects/${encodeURIComponent(project.id)}`, SITE_URL).toString() },
                  ],
                }),
              }}
            />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: jsonLd({
                  "@context": "https://schema.org",
                  "@type": "CollectionPage",
                  name: `${project.name} plots`,
                  description: project.description || `${project.type} land project in ${project.city}.`,
                  url: new URL(`/projects/${encodeURIComponent(project.id)}`, SITE_URL).toString(),
                  mainEntity: {
                    "@type": "ItemList",
                    numberOfItems: shown.length,
                    itemListElement: shown.map((plot: any, index: number) => ({
                      "@type": "ListItem",
                      position: index + 1,
                      name: `Plot ${plot.plot_number}${project.name ? `, ${project.name}` : ""}`,
                      url: new URL(`/plots/${encodeURIComponent(plot.id)}`, SITE_URL).toString(),
                    })),
                  },
                }),
              }}
            />
          </>
        )}
        {project.description && <p className="max-w-3xl whitespace-pre-line leading-relaxed text-softGray">{project.description}</p>}
        {project.layout_path && <a className="mt-5 inline-flex min-h-11 items-center rounded-full border border-olive px-5 text-sm font-semibold text-olive transition hover:bg-olive hover:text-ivory" href={imageUrl(project.layout_path)} target="_blank" rel="noopener noreferrer">View uploaded layout map</a>}
        {project.latitude != null && project.longitude != null && <iframe title="Project location on Google Maps" loading="lazy" className="mt-6 h-80 w-full rounded-3xl" src={`https://www.google.com/maps?q=${project.latitude},${project.longitude}&output=embed`} />}
        {canAdd && <Link href={`/account?tab=plot&project=${project.id}`} className="mt-6 block w-fit rounded-full bg-olive px-6 py-3 text-ivory">+ Add plot to this project</Link>}
        <div className="my-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[["", "All plots", plots.length], ["Available", "Available", count("Available")], ["Sold", "Sold", count("Sold")]].map(([value, label, n]) => (
            <button key={label} aria-pressed={only === value} onClick={() => setOnly(String(value))} className={`rounded-3xl p-5 transition hover:-translate-y-1 ${only === value ? "bg-olive text-ivory shadow-lg" : "bg-white"}`}><span className="block font-display text-3xl">{n}</span>{label}</button>
          ))}
        </div>
        {!shown.length && <p className="rounded-3xl bg-white p-10 text-center">No plots to show.</p>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((p: any) => (
            <Link key={p.id} href={`/plots/${p.id}`} className={`lift rounded-2xl border-t-8 bg-white p-4 shadow-sm ${p.availability === "Sold" ? "border-charcoal/40" : "border-sage"}`}>
              <span className="type-card-title block break-words font-display">Plot {p.plot_number}</span>
              <span className="block text-sm">{p.area_sqft} sq ft · {p.availability}</span>
              <span className="mt-2 block text-olive">₹{Number(p.price).toLocaleString("en-IN")}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
