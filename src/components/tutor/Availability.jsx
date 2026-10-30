"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api, PageHeader } from "@/components/ui";
import { WEEKDAYS } from "@/lib/dates";

export default function Availability({ initial }) {
  const [slots, setSlots] = useState(initial);
  const [msg, setMsg] = useState("");
  const upd = (i, k, v) => setSlots(slots.map((s, j) => (j === i ? { ...s, [k]: k === "day" ? Number(v) : v } : s)));
  async function save() {
    try { const r = await api("/api/availability", { method: "PUT", body: { slots } }); setSlots(r.slots); setMsg("Availability saved"); }
    catch (e) { setMsg(e.message); }
  }
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Availability" subtitle="Tell the Director when you can teach">
        <button className="btn-ghost" onClick={() => setSlots([...slots, { day: 1, start: "16:00", end: "19:00" }])}><Plus size={16} /> Add slot</button>
        <button className="btn-violet" onClick={save}>Save</button>
      </PageHeader>
      {msg && <p className="mb-4 rounded-lg bg-emerald-500/10 px-4 py-2 text-sm text-emerald-400">{msg}</p>}
      <div className="card divide-y divide-line">
        {slots.length === 0 && <p className="px-6 py-10 text-center text-sm text-mute">No availability set.</p>}
        {slots.map((s, i) => (
          <div key={i} className="flex flex-wrap items-center gap-3 px-5 py-4">
            <select className="input !w-44" value={s.day} onChange={(e) => upd(i, "day", e.target.value)}>{WEEKDAYS.map((d, n) => <option key={d} value={n}>{d}</option>)}</select>
            <input type="time" className="input !w-36" value={s.start} onChange={(e) => upd(i, "start", e.target.value)} />
            <span className="text-mute">to</span>
            <input type="time" className="input !w-36" value={s.end} onChange={(e) => upd(i, "end", e.target.value)} />
            <button className="ml-auto text-mute hover:text-red-400" onClick={() => setSlots(slots.filter((_, j) => j !== i))} aria-label="Remove"><Trash2 size={18} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
