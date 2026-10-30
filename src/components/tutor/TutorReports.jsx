"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, Badge, Empty, Field, Modal, PageHeader } from "@/components/ui";
import { monthLabel } from "@/lib/dates";

function lastMonths(cur, n = 6) {
  const [y, m] = cur.split("-").map(Number);
  return Array.from({ length: n }, (_, i) => { const d = new Date(y, m - 1 - i, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; });
}

export default function TutorReports({ students, reports, currentMonth }) {
  const router = useRouter();
  const [month, setMonth] = useState(currentMonth);
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState("");
  const byStudent = useMemo(() => Object.fromEntries(reports.filter((r) => r.month === month).map((r) => [r.student, r])), [reports, month]);

  async function save(submit) {
    setErr("");
    try {
      await api("/api/reports", { method: "POST", body: { ...edit.data, student: edit.student._id, month, submit } });
      setEdit(null); router.refresh();
    } catch (e) { setErr(e.message); }
  }
  const open = (s) => { const r = byStudent[s._id]; setErr(""); setEdit({ student: s, report: r, data: { topics: r?.topics || "", progress: r?.progress || "", strengths: r?.strengths || "", improvements: r?.improvements || "", rating: r?.rating || 3 } }); };
  const locked = edit?.report && ["submitted", "approved"].includes(edit.report.status);
  const set = (k) => (e) => setEdit({ ...edit, data: { ...edit.data, [k]: e.target.value } });

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Reports" subtitle="Write monthly progress reports and submit them for review">
        <select className="input !w-52" value={month} onChange={(e) => setMonth(e.target.value)}>{lastMonths(currentMonth).map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}</select>
      </PageHeader>
      <div className="card divide-y divide-line">
        {students.length === 0 && <Empty>No active students assigned.</Empty>}
        {students.map((s) => {
          const r = byStudent[s._id];
          return (
            <div key={s._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div><p className="font-semibold">{s.name}</p>{r?.status === "returned" && r.reviewerNote && <p className="mt-1 text-xs text-amber-400">Returned: {r.reviewerNote}</p>}</div>
              <div className="flex items-center gap-3">
                <Badge value={r?.status || "draft"}>{r ? r.status : "Not started"}</Badge>
                <button className="btn-ghost !py-1.5" onClick={() => open(s)}>{!r ? "Write" : ["submitted", "approved"].includes(r.status) ? "View" : "Edit"}</button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} wide title={edit ? `${edit.student.name} — ${monthLabel(month)}` : ""}>
        {edit && (
          <div className="space-y-4">
            <Field label="Topics covered"><textarea disabled={locked} rows={2} className="input" value={edit.data.topics} onChange={set("topics")} /></Field>
            <Field label="Progress"><textarea disabled={locked} rows={3} className="input" value={edit.data.progress} onChange={set("progress")} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Strengths"><textarea disabled={locked} rows={3} className="input" value={edit.data.strengths} onChange={set("strengths")} /></Field>
              <Field label="Areas to improve"><textarea disabled={locked} rows={3} className="input" value={edit.data.improvements} onChange={set("improvements")} /></Field>
            </div>
            <Field label="Overall rating (1–5)"><input disabled={locked} type="number" min="1" max="5" className="input !w-28" value={edit.data.rating} onChange={set("rating")} /></Field>
            {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{err}</p>}
            {!locked && <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={() => save(false)}>Save draft</button><button className="btn-violet" onClick={() => save(true)}>Submit for review</button></div>}
          </div>
        )}
      </Modal>
    </div>
  );
}
