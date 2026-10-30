"use client";
import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { api, Badge, Empty, Field, Modal, PageHeader } from "@/components/ui";
import { timeAgo } from "@/lib/dates";

export default function Notices({ canPost }) {
  const router = useRouter();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: "", body: "", priority: "normal", audience: ["tutor", "student", "admin"] });
  const [err, setErr] = useState("");
  const load = useCallback(() => api("/api/notices").then((r) => setItems(r.notices)).catch(() => setItems([])), []);
  useEffect(() => { load(); }, [load]);

  async function read(n) { if (n.read) return; await api(`/api/notices/${n._id}`, { method: "PATCH" }); load(); router.refresh(); }
  async function post(e) {
    e.preventDefault(); setErr("");
    try { await api("/api/notices", { method: "POST", body: f }); setOpen(false); setF({ ...f, title: "", body: "" }); load(); } catch (e2) { setErr(e2.message); }
  }
  async function del(n) { if (confirm("Delete this notice?")) { await api(`/api/notices/${n._id}`, { method: "DELETE" }); load(); } }
  const toggleAud = (r) => setF({ ...f, audience: f.audience.includes(r) ? f.audience.filter((x) => x !== r) : [...f.audience, r] });

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Notices" subtitle="Announcements from the Director and Admin">
        {canPost && <button className="btn-violet" onClick={() => setOpen(true)}><Plus size={16} /> New notice</button>}
      </PageHeader>
      <div className="space-y-4">
        {items === null && <div className="card"><Empty>Loading…</Empty></div>}
        {items?.length === 0 && <div className="card"><Empty>No notices yet.</Empty></div>}
        {items?.map((n) => (
          <article key={n._id} onClick={() => read(n)} className={`card cursor-pointer p-5 transition hover:border-brand/50 ${n.read ? "" : "border-l-4 border-l-brand"}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                {n.priority === "high" && <Badge value="high">High</Badge>}
                <h3 className="font-bold">{n.title}</h3>
              </div>
              {canPost && <button onClick={(e) => { e.stopPropagation(); del(n); }} className="text-mute hover:text-red-400" aria-label="Delete"><Trash2 size={16} /></button>}
            </div>
            <p className="mt-2 whitespace-pre-line text-sm text-mute">{n.body}</p>
            <p className="mt-3 text-xs text-mute">{n.author?.name} · {timeAgo(n.createdAt)}{canPost && ` · to ${n.audience.join(", ")}`}</p>
          </article>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="New notice">
        <form onSubmit={post} className="space-y-4">
          <Field label="Title"><input required className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <Field label="Message"><textarea required rows={5} className="input" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
          <div className="flex flex-wrap items-center gap-4">
            <select className="input !w-40" value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}><option value="normal">Normal</option><option value="high">High priority</option></select>
            {["tutor", "student", "admin"].map((r) => <label key={r} className="flex items-center gap-2 text-sm capitalize"><input type="checkbox" className="accent-indigo-500" checked={f.audience.includes(r)} onChange={() => toggleAud(r)} />{r}s</label>)}
          </div>
          {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{err}</p>}
          <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button><button className="btn-violet">Publish</button></div>
        </form>
      </Modal>
    </div>
  );
}
