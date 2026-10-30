"use client";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { api, Badge, Empty, Modal, PageHeader } from "@/components/ui";
import { courseLabel } from "@/lib/courses";
import { fmtTime, timeAgo } from "@/lib/dates";

export default function AttendanceReview() {
  const [status, setStatus] = useState("pending");
  const [tab, setTab] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [reject, setReject] = useState(null);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const p = new URLSearchParams({ status, tab, page: String(page) });
    try { setData(await api(`/api/attendance?${p}`)); } catch { setData({ records: [], total: 0, page: 1, pages: 1 }); }
  }, [status, tab, page]);
  useEffect(() => { load(); }, [load]);

  async function act(r, action, n) {
    setErr("");
    try { await api(`/api/attendance/${r._id}`, { method: "PATCH", body: { action, note: n } }); setReject(null); setNote(""); load(); }
    catch (e) { setErr(e.message); }
  }

  return (
    <div className="mx-auto max-w-[1650px]">
      <PageHeader title="Attendance" subtitle="Review attendance submitted by tutors">
        <select className="input !w-44" value={tab} onChange={(e) => { setTab(e.target.value); setPage(1); }}>
          <option value="">All submissions</option><option value="my">Own students</option><option value="standin">Stand-in</option>
        </select>
        <select className="input !w-44" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="">All status</option>
        </select>
      </PageHeader>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px]">
          <thead className="border-b border-line"><tr>
            <th className="th">Class</th><th className="th">Student</th><th className="th">Tutor</th><th className="th">Covered</th><th className="th">Status</th><th className="th text-right">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {data?.records.map((r) => (
              <tr key={r._id} className="align-top hover:bg-panel2/40">
                <td className="td"><p className="font-semibold">{r.date}</p><p className="text-xs text-mute">{fmtTime(r.time)} · {r.durationMins} mins</p>
                  <p className="mt-1 text-xs text-mute">{timeAgo(r.createdAt)}</p></td>
                <td className="td font-semibold">{r.student?.name}</td>
                <td className="td">{r.tutor?.name}{r.standIn && <span className="badge ml-2 bg-blue-500/15 text-blue-400">Stand-in</span>}
                  <div className="mt-1 flex gap-1.5">
                    {!r.joinedOnTime && <span className="badge bg-amber-500/15 text-amber-400">Joined late</span>}
                    {r.markedLate && <span className="badge bg-orange-500/15 text-orange-400">Submitted late</span>}
                  </div></td>
                <td className="td max-w-[380px]">
                  <p className="text-xs text-mute">{(r.courses || []).map(courseLabel).join(" · ")}</p>
                  <p className="mt-1 text-sm font-medium">{r.topic}</p>
                  <p className="mt-1 whitespace-pre-line text-xs text-mute">{r.notes}</p>
                  {r.reviewNote && <p className="mt-1 text-xs text-red-400">Note: {r.reviewNote}</p>}
                </td>
                <td className="td"><Badge value={r.status} /></td>
                <td className="td">
                  {r.status === "pending" && (
                    <div className="flex justify-end gap-2">
                      <button className="btn-danger !px-3 !py-1.5" onClick={() => { setReject(r); setNote(""); setErr(""); }}>Reject</button>
                      <button className="btn-violet !px-3 !py-1.5" onClick={() => act(r, "approve")}>Approve</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data === null && <Empty>Loading…</Empty>}
        {data?.records.length === 0 && <Empty>No attendance records here.</Empty>}
        {data && data.total > 0 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-3">
            <p className="text-sm text-mute">{data.total} record{data.total > 1 ? "s" : ""} · page {data.page} of {data.pages}</p>
            <div className="flex gap-2">
              <button className="btn-ghost !px-3 !py-1.5" disabled={data.page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></button>
              <button className="btn-ghost !px-3 !py-1.5" disabled={data.page >= data.pages} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

      <Modal open={!!reject} onClose={() => setReject(null)} title={`Reject — ${reject?.student?.name || ""}`}>
        <div className="space-y-4">
          <textarea className="input" rows={3} placeholder="Why is this being rejected? The tutor will see this." value={note} onChange={(e) => setNote(e.target.value)} />
          {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{err}</p>}
          <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={() => setReject(null)}>Cancel</button><button className="btn-danger" onClick={() => act(reject, "reject", note)}>Reject</button></div>
        </div>
      </Modal>
    </div>
  );
}
