"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { imageUrl, supabase } from "@/lib/supabase";

export default function Project() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);
  const [msg, setMsg] = useState("Loading…");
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
    supabase.from("projects").select("*, properties(*)").eq("id", id).maybeSingle()
      .then(({ data }) => { setProject(data); setMsg(data ? "" : "Project not found."); });
    supabase.rpc("lister_info", { p_id: id }).then(({ data }) => setLister(data?.[0] ?? null));
  }, [id]);
  if (!project) return <main className="container-edit py-20">{msg}</main>;
  const plots = project.properties.filter((p: any) => p.status === "approved");
  const count = (a: string) => plots.filter((p: any) => p.availability === a).length;
  const shown = plots.filter((p: any) => !only || p.availability === only)
    .sort((a: any, b: any) => a.plot_number.localeCompare(b.plot_number, undefined, { numeric: true }));
  return (
    <main>
      <section className="relative flex min-h-[320px] items-end overflow-hidden bg-olive py-10 text-ivory">
        {project.image_path && <img src={imageUrl(project.image_path)} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 to-transparent" />
        <div className="container-edit rise relative">
          <p className="text-sm uppercase tracking-[0.2em] text-terracotta">{project.type} project</p>
          <h1 className="break-words font-display text-4xl md:text-5xl">{project.name}</h1>
          <p>{project.city}{lister && ` · Listed by ${lister.full_name || "Name not given"} (${lister.role})`}</p>
        </div>
      </section>
      <div className="container-edit py-10">
        {project.description && <p className="max-w-3xl whitespace-pre-line">{project.description}</p>}
        {project.layout_path && <a className="mt-5 inline-block rounded-full border border-olive px-5 py-2 text-olive" href={imageUrl(project.layout_path)} target="_blank" rel="noopener noreferrer">View uploaded layout map</a>}
        {project.latitude != null && project.longitude != null && <iframe title="Project location on Google Maps" loading="lazy" className="mt-6 h-80 w-full rounded-3xl" src={`https://www.google.com/maps?q=${project.latitude},${project.longitude}&output=embed`} />}
        {canAdd && <Link href={`/account?tab=plot&project=${project.id}`} className="mt-6 block w-fit rounded-full bg-olive px-6 py-3 text-ivory">+ Add plot to this project</Link>}
        <div className="my-8 grid grid-cols-3 gap-3">
          {[["", "All plots", plots.length], ["Available", "Available", count("Available")], ["Sold", "Sold", count("Sold")]].map(([value, label, n]) => (
            <button key={label} aria-pressed={only === value} onClick={() => setOnly(String(value))} className={`rounded-3xl p-5 transition hover:-translate-y-1 ${only === value ? "bg-olive text-ivory shadow-lg" : "bg-white"}`}><span className="block font-display text-3xl">{n}</span>{label}</button>
          ))}
        </div>
        {!shown.length && <p className="rounded-3xl bg-white p-10 text-center">No plots to show.</p>}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {shown.map((p: any) => (
            <Link key={p.id} href={`/plots/${p.id}`} className={`lift rounded-2xl border-t-8 bg-white p-4 shadow-sm ${p.availability === "Sold" ? "border-red-600" : "border-green-600"}`}>
              <span className="block break-words font-display text-2xl">Plot {p.plot_number}</span>
              <span className="block text-sm">{p.area_sqft} sq ft · {p.availability}</span>
              <span className="mt-2 block text-olive">₹{Number(p.price).toLocaleString("en-IN")}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
