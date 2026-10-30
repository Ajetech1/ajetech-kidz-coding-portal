"use client";
import { useEffect, useState } from "react";
import { api, Empty, PageHeader } from "@/components/ui";

const OPTS = [["present", "Present", "bg-emerald-500"], ["late", "Late", "bg-amber-500"], ["absent", "Absent", "bg-red-500"], ["excused", "Excused", "bg-slate-500"]];

export default function AttendanceSheet({ students, today }) {
  const [date, setDate] = useState(today);
  const [marks, setMarks] = useState({});
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setMsg("");
    api(`/api/attendance?date=${date}`).then((r) => setMarks(Object.fromEntries(r.records.map((x) => [x.student._id, { status: x.status, note: x.note }])))).catch(() => setMarks({}));
  }, [date]);

  async function save() {
    const records = Object.entries(marks).map(([student, v]) => ({ student, ...v }));
    try { const r = await api("/api/attendance", { method: "POST", body: { date, records } }); setMsg(`Saved ${r.saved} record(s)`); }
    catch (e) { setMsg(e.message); }
  }
  const setAll = (status) => setMarks(Object.fromEntries(students.map((s) => [s._id, { ...marks[s._id], status }])));

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Attendance" subtitle="Mark attendance for your students">
        <input type="date" className="input !w-48" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
        <button className="btn-ghost" onClick={() => setAll("present")}>All present</button>
        <button className="btn-violet" onClick={save}>Save</button>
      </PageHeader>
      {msg && <p className="mb-4 rounded-lg bg-emerald-500/10 px-4 py-2 text-sm text-emerald-400">{msg}</p>}
      <div className="card divide-y divide-line">
        {students.length === 0 && <Empty>No active students assigned.</Empty>}
        {students.map((s) => (
          <div key={s._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <p className="font-semibold">{s.name}</p>
            <div className="flex gap-2">
              {OPTS.map(([v, label, c]) => (
                <button key={v} onClick={() => setMarks({ ...marks, [s._id]: { ...marks[s._id], status: v } })}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${marks[s._id]?.status === v ? `${c} text-white` : "bg-panel2 text-mute hover:text-fg"}`}>{label}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
