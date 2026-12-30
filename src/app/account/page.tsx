"use client";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import LocationPicker from "@/components/LocationPicker";
import { supabase } from "@/lib/supabase";

const box = "min-h-11 rounded-xl border border-warmBorder bg-white p-3 outline-none transition focus:border-olive focus:ring-4 focus:ring-terracotta/20", btn = "min-h-11 rounded-full bg-olive px-5 py-2 font-semibold text-ivory transition hover:bg-forestDark";
const FIELDS = [["plot_number", "Plot number"], ["project_name", "Project name"], ["city", "City"], ["locality", "Locality"], ["area_sqft", "Area (sq ft)"], ["price", "Price (₹)"], ["facing", "Facing"], ["contact_whatsapp", "WhatsApp with country code, digits only"], ["description", "Description"], ["dimensions", "Dimensions, e.g. 30 x 40 ft"], ["amenities", "Amenities, comma separated"]];

export default function Account() {
  const [me, setMe] = useState<any>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [notes, setNotes] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [find, setFind] = useState("");
  const [wanted, setWanted] = useState("");
  useEffect(() => { setWanted(new URLSearchParams(window.location.search).get("project") ?? ""); }, []);
  const lock = useRef(false);
  const [saving, setSaving] = useState(false);
  async function once(e: FormEvent<HTMLFormElement>, run: (e: FormEvent<HTMLFormElement>) => Promise<unknown>) {
    e.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    setMsg("Saving…");
    try { await run(e); } finally { lock.current = false; setSaving(false); }
  }
  const [picked, setTab] = useState("");
  const [editProject, setEditProject] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);

  const load = useCallback(async () => {
    if (!supabase) return setMsg("Supabase is not configured.");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return setMe(null);
    const { data: profile, error } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    if (error) return setMsg(error.message);
    setMe(profile);
    let query = supabase.from("properties").select("*").order("created_at", { ascending: false });
    if (profile.role !== "admin") query = query.eq("owner_id", user.id);
    const res = await query;
    setRows(res.data ?? []);
    setDocs((await supabase.from("documents").select("*")).data ?? []);
    setNotes((await supabase.from("listing_approvals").select("*").order("id", { ascending: false })).data ?? []);
    if (profile.role === "admin") setUsers((await supabase.from("profiles").select("id,full_name,role")).data ?? []);
    let pq = supabase.from("projects").select("*");
    if (profile.role !== "admin") pq = pq.eq("owner_id", user.id);
    setProjects((await pq).data ?? []);
    setLeads((await supabase.from("enquiries").select("id,created_at,name,phone,properties(id,plot_number,project_name)").order("created_at", { ascending: false })).data ?? []);
    if (res.error) setMsg(res.error.message);
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { setTab(new URLSearchParams(window.location.search).get("tab") ?? ""); }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    const files = (data.getAll("images") as File[]).filter((f) => f.size);
    const papers = (data.getAll("documents") as File[]).filter((f) => f.size);
    data.delete("images"); data.delete("documents");
    const values: Record<string, any> = Object.fromEntries(data);
    values.project_id = values.project_id || null;
    const chosen = projects.find((p) => p.id === values.project_id);
    if (chosen) {
      values.project_name = chosen.name;
      values.city = chosen.city;
      if (me.role === "admin" && !editing) values.owner_id = chosen.owner_id;
    }
    values.latitude = values.latitude || null;
    values.longitude = values.longitude || null;
    const table = supabase!.from("properties");
    const { data: plot, error } = await (editing ? table.update(values).eq("id", editing.id) : table.insert(values)).select("id").single();
    if (error) return setMsg(error.code === "23505" ? "This plot is already added." : error.message);
    let failed = 0;
    for (const file of files) {
      const path = `${me.id}/${plot.id}/${crypto.randomUUID()}`;
      const up = await supabase!.storage.from("plot-images").upload(path, file);
      if (up.error || (await supabase!.from("property_images").insert({ property_id: plot.id, path })).error) failed++;
    }
    for (const file of papers) {
      const path = `${me.id}/${plot.id}/${crypto.randomUUID()}`;
      const up = await supabase!.storage.from("documents").upload(path, file);
      if (up.error || (await supabase!.from("documents").insert({ property_id: plot.id, path, name: file.name })).error) failed++;
    }
    if (me.role === "admin" && !editing) {
      const approved = await supabase!.rpc("review_listing", { p_kind: "property", p_id: plot.id, p_decision: "approved" });
      if (approved.error) return setMsg(approved.error.message);
    }
    setMsg(failed ? `Submitted, but ${failed} file(s) failed to upload.` :  me.role === "admin" ? "Plot published." : "Submitted for approval.");
    form.reset(); setEditing(null); setTab("listings"); load();
  }
  async function addProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const files = [["image_path", data.get("image") as File], ["layout_path", data.get("layout") as File]] as const;
    data.delete("image"); data.delete("layout");
    const values: Record<string, any> = Object.fromEntries(data);
    for (const [column, file] of files) {
      if (!file?.size) continue;
      const path = `${me.id}/projects/${crypto.randomUUID()}`;
      const up = await supabase!.storage.from("plot-images").upload(path, file);
      if (up.error) return setMsg(up.error.message);
      values[column] = path;
    }
    values.latitude = values.latitude || null;
    values.longitude = values.longitude || null;
    const table = supabase!.from("projects");
    const { data: project, error } = await (editProject ? table.update(values).eq("id", editProject.id) : table.insert(values)).select("id").single();
    if (!error && me.role === "admin" && !editProject) {
      const approved = await supabase!.rpc("review_listing", { p_kind: "project", p_id: project!.id, p_decision: "approved" });
      if (approved.error) return setMsg(approved.error.message);
    }
    setMsg(error ? (error.code === "23505" ? "This project is already added." : error.message) : me.role === "admin" ? "Project published." : "Project submitted for approval.");
    if (!error) { form.reset(); setEditProject(null); setTab("listings"); load(); }
  }
  async function review(id: string, decision: string, kind = "property") {
    const note = decision === "approved" ? null : window.prompt("Reason or correction notes");
    if (decision !== "approved" && !note) return;
    const { error } = await supabase!.rpc("review_listing", { p_kind: kind, p_id: id, p_decision: decision, p_note: note });
    setMsg(error ? error.message : "Saved.");
    load();
  }

  async function feature(table: string, x: any) {
    const { error } = await supabase!.from(table).update({ featured: !x.featured }).eq("id", x.id);
    setMsg(error ? error.message : "Saved.");
    load();
  }

  async function openDoc(path: string) {
    const { data, error } = await supabase!.storage.from("documents").createSignedUrl(path, 60);
    if (error) return setMsg(error.message);
    window.location.assign(data.signedUrl);
  }
  async function remove(table: string, id: string) {
    if (!window.confirm("Delete this listing permanently?")) return;
    const { error } = await supabase!.from(table).delete().eq("id", id);
    setMsg(error ? error.message : "Deleted.");
    load();
  }
  async function setRole(user: string, role: string) {
    const { error } = await supabase!.rpc("set_user_role", { p_user: user, p_role: role });
    setMsg(error ? error.message : "Role updated.");
    load();
  }
  const match = (x: any) => JSON.stringify(x).toLowerCase().includes(find.toLowerCase());

  const tabs: [string, string][] = me?.role === "admin" ? [["overview", "Overview"], ["listings", "Listings"], ["plot", "Add plot"], ["project", "Add project"], ["users", "Users"], ["activity", "Enquiries"]]
    : me?.role === "buyer" ? [["closed", "Account"]]
    : [["listings", "My listings"], ["plot", "Add plot"], ["project", "Add project"], ["activity", "Activity"]];
  const tab = tabs.some(([id]) => id === picked) ? picked : tabs[0][0];

  const preset = projects.find((p) => p.id === wanted);

  return (
    <main className="container-edit py-10">
      
      <p role="status" onClick={() => setMsg("")} className={msg ? "fixed inset-x-4 bottom-4 z-30 mx-auto max-w-xl cursor-pointer break-words rounded-2xl bg-charcoal p-4 text-center text-ivory shadow-xl" : "sr-only"}>{msg}</p>
      {!me ? (
        <p>Please <Link href="/login" className="underline">log in</Link> to see your dashboard.</p>
      ) : (
        <>
          <div className="rise flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-terracotta/35 bg-olive p-6 text-ivory sm:p-8">
            <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">Jasvi Properties</p><h1 className="type-page-title font-display capitalize">{me.role} dashboard</h1><p className="mt-1 text-ivory/75">{me.full_name}</p></div>
            <button className="min-h-11 rounded-full border border-ivory/50 px-5 py-2 text-sm font-semibold transition hover:border-terracotta hover:bg-white/10" onClick={async () => { await supabase!.auth.signOut(); setRows([]); load(); }}>Log out</button>
          </div>
          <div className="my-5 flex flex-wrap gap-2 border-b border-warmBorder pb-4 sm:gap-3">
            {tabs.map(([id, label]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)} className={`min-h-11 rounded-full px-4 text-sm font-medium transition hover:-translate-y-0.5 sm:px-5 ${tab === id ? "bg-olive text-ivory shadow-md" : "border border-warmBorder bg-white hover:border-terracotta"}`}>{label}</button>)}
          </div>
          <div hidden={tab !== "overview"}>
          {me.role === "admin" && (
            <div className="my-4 grid grid-cols-2 gap-3 md:grid-cols-4">
              {([["Sellers", users.filter((u) => u.role === "seller").length], ["Agents", users.filter((u) => u.role === "agent").length], ["Plots", rows.length], ["Projects", projects.length],
                ...["pending", "approved", "rejected"].map((s) => [`${s} listings`, [...rows, ...projects].filter((x) => x.status === s).length])] as [string, number][]).map(([label, n]) => (
                <div key={label} className="rounded-2xl border border-warmBorder bg-white p-4"><p className="font-display text-3xl text-olive">{n}</p><p className="text-sm capitalize text-softGray">{label}</p></div>
              ))}
            </div>
          )}
          {me.role === "admin" && <Link href="/admin" className="my-3 block w-fit rounded-full bg-olive px-5 py-2 text-ivory">Open admin table</Link>}
          {me.role === "buyer" && <p className="mt-4">Buyer accounts are no longer used. You can browse plots without logging in, or ask the admin to make you a seller or agent.</p>}
          </div>
          <div hidden={tab !== "plot"}>
          {me.role !== "buyer" && (
            <form key={editing?.id ?? preset?.id ?? "new"} onSubmit={(e) => once(e, submit)} className="my-6 grid gap-3 md:grid-cols-2">
              <h2 className="font-display text-2xl md:col-span-2">{editing ? `Edit plot ${editing.plot_number}` : "New plot"}</h2>
              {editing && <p className="md:col-span-2">{editing.status === "approved" ? "The current listing stays live until admin approves your changes. New photos cannot be added to an approved plot. Availability changes apply at once." : "Saving sends this plot for approval."} <button type="button" className="underline" onClick={() => setEditing(null)}>Cancel</button></p>}
              {FIELDS.map(([n, label]) => <input key={n} name={n} defaultValue={editing?.[n] ?? (n === "project_name" ? preset?.name : n === "city" ? preset?.city : "") ?? ""} placeholder={n === "project_name" && me.role === "admin" ? "Project name (optional)" : label} required={!["locality", "facing", "description", "dimensions", "amenities", "latitude", "longitude"].includes(n) && !(n === "project_name" && me.role === "admin")} type={n === "price" || n === "area_sqft" ? "number" : "text"} className={box} />)}
              <select name="type" defaultValue={editing?.type} className={box}><option>Residential</option><option>Commercial</option></select>
              <select name="availability" defaultValue={editing?.availability} className={box}><option>Available</option><option>Sold</option></select>
              <select name="project_id" defaultValue={editing?.project_id ?? preset?.id ?? ""} className={box}><option value="">No registered project</option>{projects.filter((p) => me.role === "admin" || p.owner_id === me.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
              <label>Photos (JPG, PNG or WebP, 5 MB each) <input name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" /></label>
              <label>Supporting documents (PDF, JPG or PNG; only you and admin can see them) <input name="documents" type="file" multiple accept="application/pdf,image/jpeg,image/png" /></label>
              <LocationPicker lat={editing?.latitude} lng={editing?.longitude} />
              <button disabled={saving} className={`${btn} disabled:opacity-50`}>{saving ? "Saving…" : editing ? "Resubmit plot" : "Submit plot"}</button>
            </form>
          )}
          </div>
          <div hidden={tab !== "project"}>
          {me.role !== "buyer" && (
            <form id="project-form" key={editProject?.id ?? "new-project"} onSubmit={(e) => once(e, addProject)} className="my-6 grid gap-3 md:grid-cols-2">
              <h2 className="font-display text-2xl md:col-span-2">{editProject ? `Edit project ${editProject.name}` : "New project"}</h2>
              {editProject && <p className="md:col-span-2">{editProject.status === "approved" ? "The current project stays live until admin approves your changes." : "Saving sends this project for approval."} Choose a file only to replace the current one. <button type="button" className="underline" onClick={() => setEditProject(null)}>Cancel</button></p>}
              <input name="name" defaultValue={editProject?.name ?? ""} required placeholder="Project name" className={box} />
              <input name="city" defaultValue={editProject?.city ?? ""} required placeholder="City" className={box} />
              <input name="description" defaultValue={editProject?.description ?? ""} placeholder="Description" className={box} />
              <select name="type" defaultValue={editProject?.type} className={box}><option>Residential</option><option>Commercial</option><option>Land</option></select>
              <label>Project photo <input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
              <label>Layout map (image or PDF) <input name="layout" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" /></label>
              <LocationPicker lat={editProject?.latitude} lng={editProject?.longitude} />
              <button disabled={saving} className={`${btn} disabled:opacity-50`}>{saving ? "Saving…" : editProject ? "Resubmit project" : "Submit project"}</button>
            </form>
          )}
          </div>
          <div hidden={tab !== "listings"}>
          {me.role === "admin" && <input aria-label="Search listings and users" placeholder="Search listings and users…" value={find} onChange={(e) => setFind(e.target.value)} className={`${box} w-full`} />}
          {me.role !== "buyer" && rows.filter(match).map((p) => (
            <div key={p.id} className="my-3 rounded-2xl border border-warmBorder bg-white p-4 sm:p-5">
              <Link href={`/plots/${p.id}`} className="font-bold underline">Plot {p.plot_number}{p.project_name ? `, ${p.project_name}` : ""}</Link> · {p.city} · {p.area_sqft} sq ft · ₹{p.price} · {p.type} · {p.status}
              <p className="text-sm">{p.description} WhatsApp: {p.contact_whatsapp}</p>
              {p.pending_changes && <p className="text-sm text-olive">Your edit is waiting for admin approval.</p>}
              {docs.filter((d) => d.property_id === p.id).map((d) => <button key={d.id} className="mr-3 underline" onClick={() => openDoc(d.path)}>{d.name}</button>)}
              {(p.status === "rejected" || p.status === "corrections") && <p className="text-sm text-red-700">Admin note: {notes.find((n) => n.listing_id === p.id)?.note}</p>}
              {me.role !== "admin" && <button className="underline" onClick={() => { setEditing({ ...p, ...p.pending_changes, availability: p.availability }); setTab("plot"); window.scrollTo(0, 0); }}>Edit</button>}
              {me.role === "admin" && <div className="mt-2 flex gap-3">
                {[["approved", "Approve"], ["rejected", "Reject"], ["corrections", "Request corrections"]].map(([d, l]) => <button key={d} disabled={p.status === d} className="underline disabled:no-underline disabled:opacity-40" onClick={() => review(p.id, d)}>{l}</button>)}
                <button className="underline" onClick={() => feature("properties", p)}>{p.featured ? "Unfeature" : "Feature"}</button>
                <button className="underline" onClick={() => remove("properties", p.id)}>Delete</button>
              </div>}
            </div>
          ))}
          {me.role !== "buyer" && !rows.length && !projects.length && <p className="rounded-2xl bg-white p-8 text-center">No listings yet.</p>}
          {me.role !== "buyer" && projects.filter(match).map((p) => (
            <div key={p.id} className="my-3 rounded-2xl border border-warmBorder bg-white p-4 sm:p-5">
              <b>Project: {p.name}</b> · {p.city} · {p.type} · {p.status}<p className="text-sm">{p.description}</p>
              {p.pending_changes && <p className="text-sm text-olive">An edit is waiting for admin approval.</p>}
              {me.role !== "admin" && <button className="underline" onClick={() => { setEditProject({ ...p, ...p.pending_changes }); setTab("project"); setTimeout(() => document.getElementById("project-form")?.scrollIntoView()); }}>Edit</button>}
              {(p.status === "rejected" || p.status === "corrections") && <p className="text-sm text-red-700">Admin note: {notes.find((n) => n.listing_id === p.id)?.note}</p>}
              {me.role === "admin" && <div className="flex gap-3">{[["approved", "Approve"], ["rejected", "Reject"], ["corrections", "Request corrections"]].map(([d, l]) => <button key={d} disabled={p.status === d} className="underline disabled:no-underline disabled:opacity-40" onClick={() => review(p.id, d, "project")}>{l}</button>)}<button className="underline" onClick={() => feature("projects", p)}>{p.featured ? "Unfeature" : "Feature"}</button><button className="underline" onClick={() => remove("projects", p.id)}>Delete</button></div>}
            </div>
          ))}
          </div>
          <div hidden={tab !== "users"}>
          {me.role === "admin" && (
            <section>
              <input aria-label="Search users" placeholder="Search users…" value={find} onChange={(e) => setFind(e.target.value)} className={`${box} w-full`} />
              {users.filter(match).map((u) => (
                <p key={u.id} className="my-2">{u.full_name || "No name"} · {u.role === "admin" ? "admin" : (
                  <select aria-label={`Role of ${u.full_name}`} value={u.role} onChange={(e) => setRole(u.id, e.target.value)} className="rounded border p-1">{u.role === "buyer" && <option disabled>buyer</option>}<option>seller</option><option>agent</option></select>
                )}</p>
              ))}
            </section>
          )}
          </div>
          <div hidden={tab !== "activity"}>
<h2 className="mt-6 font-display text-2xl">Enquiries</h2>
          {leads.length ? leads.map((x) => <p key={x.id}>Plot {x.properties?.plot_number}{x.properties?.project_name ? `, ${x.properties?.project_name}` : ""} · {new Date(x.created_at).toLocaleDateString("en-IN")}
            {x.phone ? <> · {x.name} · <a className="underline" href={`tel:+${x.phone.length === 10 ? "91" : ""}${x.phone}`}>{x.phone}</a></> : " · WhatsApp click"}</p>) : <p>None yet.</p>}
          </div>
        </>
      )}
    </main>
  );
}
