"use client";
import { useCallback, useEffect, useState } from "react";
import { api, Badge, Empty, Modal, PageHeader } from "@/components/ui";
import { monthLabel, timeAgo } from "@/lib/dates";

export default function ReportsReview() {
  const [status, setStatus] = useState("submitted");
  const [items, setItems] = useState(null);
  const [view, setView] = useState(null);
  const [note, setNote] = useState("");
  const load = useCallback(() => api(`/api/reports${status ? `?status=${status}` : ""}`).then((r) => setItems(r.reports)).catch(() => setItems([])), [status]);
  useEffect(() => { setItems(null); load(); }, [load]);

  async function act(action) {
    await api(`/api/reports/${view._id}`, { method: "PATCH", body: { action, note } });
    setView(null); setNote(""); load();
  }
  const F = ({ label, v }) => <div><p className="text-xs font-semibold uppercase tracking-wide text-mute">{label}</p><p className="mt-1 whitespace-pre-line text-sm">{v || "—"}</p></div>;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Reports" subtitle="Review monthly reports submitted by tutors">
        <select className="input !w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="submitted">Awaiting review</option><option value="approved">Approved</option><option value="returned">Returned</option><option value="draft">Drafts</option><option value="">All</option>
        </select>
      </PageHeader>
      <div className="card divide-y divide-line">
        {items === null && <Empty>Loading…</Empty>}
        {items?.length === 0 && <Empty>No reports here.</Empty>}
        {items?.map((r) => (
          <button key={r._id} onClick={() => { setView(r); setNote(r.reviewerNote || ""); }} className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-panel2/40">
            <div><p className="font-semibold">{r.student?.name} — {monthLabel(r.month)}</p><p className="text-xs text-mute">Tutor: {r.tutor?.name} · {timeAgo(r.updatedAt)}</p></div>
            <Badge value={r.status} />
          </button>
        ))}
      </div>
      <Modal open={!!view} onClose={() => setView(null)} wide title={view ? `${view.student?.name} — ${monthLabel(view.month)}` : ""}>
        {view && (
          <div className="space-y-4">
            <F label="Topics covered" v={view.topics} /><F label="Progress" v={view.progress} />
            <div className="grid gap-4 sm:grid-cols-2"><F label="Strengths" v={view.strengths} /><F label="Areas to improve" v={view.improvements} /></div>
            <F label="Rating" v={`${view.rating} / 5`} />
            {view.status === "submitted" && (<>
              <textarea className="input" rows={2} placeholder="Note to tutor (required when returning)" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex justify-end gap-2">
                <button className="btn-danger" disabled={!note.trim()} onClick={() => act("return")}>Return</button>
                <button className="btn-violet" onClick={() => act("approve")}>Approve</button>
              </div>
            </>)}
          </div>
        )}
      </Modal>
    </div>
  );
}
