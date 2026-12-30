"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { imageUrl, supabase } from "@/lib/supabase";

const STATUSES = [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["corrections", "Needs corrections"]];

export default function Admin() {
  const [rows, setRows] = useState<any[]>([]);
  const [allowed, setAllowed] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [find, setFind] = useState("");
  const [history, setHistory] = useState<any[]>([]);
  const [projectEdits, setProjectEdits] = useState<any[]>([]);
  const [msg, setMsg] = useState("Loading…");

  const load = useCallback(async () => {
    if (!supabase) return setMsg("Supabase is not configured.");
    const { data: { user } } = await supabase.auth.getUser();
    const profile = user ? (await supabase.from("profiles").select("role").eq("id", user.id).single()).data : null;
    if (profile?.role !== "admin") return setMsg("Please log in with an admin account.");
    setAllowed(true);
    const { data, error } = await supabase.from("properties").select("*").order("created_at", { ascending: false });
    setRows(data ?? []);
    const [log, people, projects] = await Promise.all([
      supabase.from("listing_approvals").select("*").order("id", { ascending: false }).limit(50),
      supabase.from("profiles").select("id,full_name"),
      supabase.from("projects").select("*"),
    ]);
    setProjectEdits((projects.data ?? []).filter((p) => p.pending_changes));
    setHistory((log.data ?? []).map((h) => {
      const plot = data?.find((p) => p.id === h.listing_id);
      return { ...h,
        listing: plot ? `Plot ${plot.plot_number}${plot.project_name ? `, ${plot.project_name}` : ""}` : projects.data?.find((p) => p.id === h.listing_id)?.name ?? "Deleted listing",
        reviewer: people.data?.find((u) => u.id === h.reviewer_id)?.full_name || "Admin" };
    }));
    setMsg(error ? error.message : "");
  }, []);
  useEffect(() => { load(); }, [load]);

  async function done(error: { message: string } | null) {
    await load();
    setMsg(error ? error.message : "Saved.");
  }
  async function review(id: string, decision: string) {
    let note: string | null = null;
    if (decision === "rejected" || decision === "corrections") {
      note = window.prompt("Reason or correction notes");
      if (!note) return;
    }
    done((await supabase!.rpc("review_listing", { p_kind: "property", p_id: id, p_decision: decision, p_note: note })).error);
  }
  async function reviewEdit(id: string, approve: boolean) {
    const note = approve ? null : window.prompt("Why are these changes rejected?");
    if (!approve && !note) return;
    done((await supabase!.rpc("review_changes", { p_id: id, p_approve: approve, p_note: note })).error);
  }
  async function reviewProject(id: string, approve: boolean) {
    const note = approve ? null : window.prompt("Why are these changes rejected?");
    if (!approve && !note) return;
    done((await supabase!.rpc("review_project_changes", { p_id: id, p_approve: approve, p_note: note })).error);
  }
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { error } = await supabase!.from("properties").update(Object.fromEntries(new FormData(e.currentTarget))).eq("id", editing.id);
    if (!error) setEditing(null);
    done(error);
  }
  async function remove(p: any) {
    if (window.confirm(`Delete plot ${p.plot_number} permanently?`)) done((await supabase!.from("properties").delete().eq("id", p.id)).error);
  }

  if (!allowed) return <main className="container-edit py-20">{msg} <Link href="/account?tab=plot" className="rounded-full bg-olive px-5 py-2 text-ivory">Add plot</Link>
        <Link href="/account?tab=project" className="rounded-full bg-olive px-5 py-2 text-ivory">Add project</Link>
        <Link href="/account" className="underline">Log in</Link></main>;
  const shown = rows.filter((p) => `${p.plot_number} ${p.project_name} ${p.city} ${p.type} ${p.status}`.toLowerCase().includes(find.toLowerCase()));
  const head = ["Name", "Category", "Price", "Availability", "Approval", "Public?", "Actions"];

  return (
    <main className="container-edit py-10">
      <div className="mb-5 flex flex-wrap items-center gap-4 rounded-3xl border border-warmBorder bg-white p-5 sm:p-7">
        <div className="mr-auto"><p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-olive">Jasvi Properties</p><h1 className="type-page-title font-display">Admin panel</h1></div>
        <Link href="/account" className="inline-flex min-h-11 items-center rounded-full border border-olive px-5 text-sm font-semibold text-olive transition hover:bg-olive hover:text-ivory">Projects, users and statistics</Link>
        <input aria-label="Search" placeholder="Search…" value={find} onChange={(e) => setFind(e.target.value)} className="min-h-11 w-full rounded-xl border border-warmBorder px-4 sm:w-auto" />
      </div>
      <p role="status">{msg}</p>
      {editing && (
        <form key={editing.id} onSubmit={save} className="mb-5 grid gap-3 rounded-3xl border border-warmBorder bg-white p-5 md:grid-cols-4">
          {[["plot_number", "Plot number"], ["project_name", "Project"], ["city", "City"], ["price", "Price (₹)"]].map(([n, label]) => (
            <label key={n} className="text-sm">{label}<input name={n} required={n !== "project_name"} type={n === "price" ? "number" : "text"} defaultValue={editing[n]} className="block w-full rounded-lg border p-2" /></label>
          ))}
          <select name="type" aria-label="Category" defaultValue={editing.type} className="rounded-lg border p-2"><option>Residential</option><option>Commercial</option></select>
          <select name="availability" aria-label="Availability" defaultValue={editing.availability} className="rounded-lg border p-2"><option>Available</option><option>Sold</option></select>
          <button className="rounded-full bg-olive py-2 text-ivory">Save</button>
          <button type="button" className="underline" onClick={() => setEditing(null)}>Cancel</button>
        </form>
      )}
      {projectEdits.map((p) => (
        <div key={p.id} className="mb-4 rounded-2xl border-2 border-terracotta bg-white p-5">
          <h2 className="font-display text-xl">Edit waiting: project {p.name}</h2>
          <ul className="my-2 text-sm">
            {Object.entries(p.pending_changes).filter(([k, v]) => String(v ?? "") !== String(p[k] ?? "")).map(([k, v]) => <li key={k} className="break-words"><b className="capitalize">{k.replace(/_/g, " ")}</b>: {k.endsWith("_path")
              ? <a className="underline" target="_blank" rel="noopener noreferrer" href={imageUrl(String(v))}>view new file</a>
              : <>{String(p[k] ?? "empty")} → {String(v ?? "empty")}</>}</li>)}
          </ul>
          <button className="mr-4 rounded-full bg-olive px-4 py-1 text-ivory" onClick={() => reviewProject(p.id, true)}>Approve changes</button>
          <button className="underline" onClick={() => reviewProject(p.id, false)}>Reject changes</button>
        </div>
      ))}
      {rows.filter((p) => p.pending_changes).map((p) => (
        <div key={p.id} className="mb-4 rounded-2xl border-2 border-terracotta bg-white p-5">
          <h2 className="font-display text-xl">Edit waiting: Plot {p.plot_number}{p.project_name ? `, ${p.project_name}` : ""}</h2>
          <ul className="my-2 text-sm">
            {Object.entries(p.pending_changes).filter(([k, v]) => String(v ?? "") !== String(p[k] ?? "")).map(([k, v]) => <li key={k} className="break-words"><b className="capitalize">{k.replace(/_/g, " ")}</b>: {String(p[k] ?? "empty")} → {String(v ?? "empty")}</li>)}
          </ul>
          <button className="mr-4 rounded-full bg-olive px-4 py-1 text-ivory" onClick={() => reviewEdit(p.id, true)}>Approve changes</button>
          <button className="underline" onClick={() => reviewEdit(p.id, false)}>Reject changes</button>
        </div>
      ))}
      <div className="overflow-x-auto rounded-3xl border border-warmBorder bg-white shadow-sm">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-charcoal/10 text-charcoal/60"><tr>{head.map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className="border-b border-charcoal/5">
                <td className="px-4 py-3 font-medium"><Link href={`/plots/${p.id}`}>Plot {p.plot_number}{p.project_name ? `, ${p.project_name}` : ""}</Link></td>
                <td className="px-4 py-3">{p.type}</td>
                <td className="px-4 py-3">₹{Number(p.price).toLocaleString("en-IN")}</td>
                <td className="px-4 py-3">{p.availability}</td>
                <td className="px-4 py-3">
                  <select aria-label={`Approval for plot ${p.plot_number}`} value={p.status} onChange={(e) => review(p.id, e.target.value)} className="rounded-lg border border-charcoal/15 px-2 py-1">
                    {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3"><span className={`rounded-full px-3 py-1 text-xs ${p.status === "approved" ? "bg-sage/20 text-olive" : "bg-sand/50 text-charcoal"}`}>{p.status === "approved" ? "Live" : "Hidden"}</span></td>
                <td className="px-4 py-3">
                  <button aria-label={`Edit plot ${p.plot_number}`} className="mr-3" onClick={() => setEditing(p)}><Pencil className="h-4 w-4" /></button>
                  <button aria-label={`Delete plot ${p.plot_number}`} onClick={() => remove(p)}><Trash2 className="h-4 w-4 text-red-500" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="p-8 text-center">No plot listings yet.</p>}
      </div>
      <h2 className="mb-3 mt-10 font-display text-2xl">Approval history</h2>
      <div className="overflow-x-auto rounded-3xl border border-warmBorder bg-white shadow-sm">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-charcoal/10 text-charcoal/60"><tr>{["Date", "Listing", "Decision", "Note", "Reviewer"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {history.filter((h, i) => {
              const older = history.slice(i + 1).find((x) => x.listing_id === h.listing_id);
              return !older || older.decision !== h.decision || older.note !== h.note;
            }).map((h) => (
              <tr key={h.id} className="border-b border-charcoal/5">
                <td className="px-4 py-3">{new Date(h.created_at).toLocaleString("en-IN")}</td>
                <td className="px-4 py-3">{h.listing}</td>
                <td className="px-4 py-3">{STATUSES.find(([v]) => v === h.decision)?.[1]}</td>
                <td className="px-4 py-3">{h.note || "None"}</td>
                <td className="px-4 py-3">{h.reviewer}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!history.length && <p className="p-8 text-center">No decisions recorded yet.</p>}
      </div>
    </main>
  );
}
