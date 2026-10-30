"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardCheck, Info } from "lucide-react";
import { api } from "@/components/ui";
import { COURSES } from "@/lib/courses";
import { WEEKDAYS, fmtTime } from "@/lib/dates";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const addMins = (t, mins) => { const [h, m] = t.split(":").map(Number); const x = h * 60 + m + mins; return `${String(Math.floor(x / 60) % 24).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
function fmtClass(c) {
  const [y, m, d] = c.date.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${WEEKDAYS[dow].slice(0, 3)} ${d} ${MONTHS[m - 1]}, ${fmtTime(c.time)} – ${fmtTime(addMins(c.time, c.durationMins))}`;
}
function fmtLen(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  return [h ? `${h} hr${h > 1 ? "s" : ""}` : "", m ? `${m} mins` : ""].filter(Boolean).join(" ");
}
function fmtLeft(ms) {
  const mins = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60;
  return `${d ? `${d}d ` : ""}${h ? `${h}h ` : ""}${m}m left`;
}

const Req = () => <span className="text-red-500"> *</span>;

export default function SubmitAttendance() {
  const router = useRouter();
  const [tab, setTab] = useState("my");
  const [waiting, setWaiting] = useState(null);
  const [studentId, setStudentId] = useState("");
  const [classKey, setClassKey] = useState("");
  const [courses, setCourses] = useState([]);
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [onTime, setOnTime] = useState(true);
  const [now, setNow] = useState(Date.now());
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { api("/api/attendance/waiting").then(setWaiting).catch(() => setWaiting({ my: [], standin: [], myCount: 0 })); }, []);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(t); }, []);

  const list = waiting ? (tab === "my" ? waiting.my : waiting.standin) : [];
  // keep the selection valid when the tab or data changes
  useEffect(() => { setStudentId(list[0]?.student._id || ""); }, [waiting, tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const student = list.find((s) => s.student._id === studentId);
  useEffect(() => { setClassKey(student?.classes[0]?.key || ""); }, [studentId, tab, waiting]); // eslint-disable-line react-hooks/exhaustive-deps
  const cls = student?.classes.find((c) => c.key === classKey);
  const left = cls ? cls.deadlineMs - now : 0;
  const graceOver = cls && left <= 0;

  const toggleCourse = (code) => setCourses((c) => (c.includes(code) ? c.filter((x) => x !== code) : [...c, code]));

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (!cls) return setErr("Select a student and class");
    if (!courses.length) return setErr("Select at least one course covered");
    setBusy(true);
    try {
      await api("/api/attendance", { method: "POST", body: { standIn: tab === "standin", student: studentId, date: cls.date, time: cls.time, courses, topic, notes, joinedOnTime: onTime } });
      router.push("/tutor/attendance");
      router.refresh();
    } catch (e2) { setErr(e2.message); setBusy(false); }
  }

  const pill = (id, label, count) => (
    <button type="button" onClick={() => setTab(id)}
      className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${tab === id ? "bg-[#6d6fe0] text-white" : "bg-panel2 text-fg/80 hover:text-fg"}`}>
      {label}
      {count > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-black">{count}</span>}
    </button>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-[34px] font-extrabold leading-tight tracking-tight">Submit Attendance</h1>
      <p className="mt-1 text-[15px] text-mute">Record class attendance for your assigned students</p>
      <div className="mb-5 mt-5 flex gap-2">{pill("my", "My Students", waiting?.myCount || 0)}{pill("standin", "Stand-in", 0)}</div>

      <form onSubmit={submit} className="card overflow-hidden">
        <div className="flex items-center gap-3 bg-gradient-to-r from-[#5b5bd6] to-[#7a85ee] px-6 py-4 text-white">
          <ClipboardCheck size={20} /><h2 className="text-lg font-bold">Attendance Details</h2>
        </div>

        <div className="space-y-5 p-6">
          {waiting && list.length === 0 && (
            <p className="rounded-lg border border-dashed border-line px-4 py-10 text-center text-sm text-mute">
              {tab === "my" ? "You have no classes waiting for attendance. 🎉" : "There are no classes from other tutors that need a stand-in."}
            </p>
          )}

          {list.length > 0 && (<>
            <div>
              <label className="label">Student<Req /></label>
              <select required className="input" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                {list.map((s) => <option key={s.student._id} value={s.student._id}>{s.student.name} ({s.classes.length} class{s.classes.length > 1 ? "es" : ""} waiting)</option>)}
              </select>
            </div>

            <div>
              <label className="label">Class<Req /></label>
              <select required className="input" value={classKey} onChange={(e) => setClassKey(e.target.value)}>
                {student?.classes.map((c) => <option key={c.key} value={c.key}>{fmtClass(c)} ({fmtLen(c.durationMins)})</option>)}
              </select>
            </div>

            {cls && (
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-line bg-panel2/40 p-3">
                  <p className="text-[10px] text-mute">Time (from the schedule)</p>
                  <p className="mt-1 text-xs font-bold">{fmtClass(cls)}</p>
                </div>
                <div className="rounded-lg border border-line bg-panel2/40 p-3">
                  <p className="text-[10px] text-mute">Length (from the schedule)</p>
                  <p className="mt-1 text-xs font-bold">{fmtLen(cls.durationMins)}</p>
                </div>
                <div className={`rounded-lg border p-3 ${graceOver ? "border-orange-500/60 bg-orange-500/10" : "border-line bg-panel2/40"}`}>
                  <p className={`text-[10px] ${graceOver ? "text-orange-300" : "text-mute"}`}>Time left to submit</p>
                  <p className={`mt-1 text-xs font-bold ${graceOver ? "text-amber-400" : "text-emerald-400"}`}>{graceOver ? "Grace period over: this will be marked late" : fmtLeft(left)}</p>
                </div>
              </div>
            )}

            <div>
              <p className="text-sm font-semibold">
                {onTime ? "You were on time to class 👍" : "You joined the class late ⏰"}
                <button type="button" onClick={() => setOnTime(!onTime)} className="ml-3 text-[11px] font-normal text-mute underline hover:text-fg">{onTime ? "I joined late" : "I was on time"}</button>
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-mute">The time and length can&apos;t be changed here. A longer class, a different time or an extra day is a rescheduled class: ask the Admin to add it to the daily schedule first.</p>
            </div>

            <div className="opacity-60">
              <label className="flex items-center gap-2.5 text-xs font-semibold"><input type="checkbox" disabled className="h-4 w-4" /> This class was rescheduled</label>
              <p className="mt-1 pl-6 text-[11px] text-mute">Not available: this class is not on the daily schedule as rescheduled. Ask the Admin to reschedule it first.</p>
            </div>

            <div>
              <label className="label">Course(s) Covered<Req /></label>
              <p className="mb-2 text-[11px] text-mute">Select the course(s) you covered in this class. You can select multiple courses if needed.</p>
              <div className="scroll-thin h-[190px] overflow-y-auto rounded-lg border border-line bg-panel2/40">
                {COURSES.map((c) => (
                  <label key={c.code} className="flex cursor-pointer items-center gap-3 px-4 py-3 text-[13px] hover:bg-panel2">
                    <input type="checkbox" className="h-4 w-4 accent-indigo-500" checked={courses.includes(c.code)} onChange={() => toggleCourse(c.code)} />
                    <span><span className="font-bold text-amber-500">{c.code}</span> <span className="text-mute">-</span> <span className="text-blue-400">{c.name}</span></span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Topic Covered<Req /></label>
              <input required className="input" placeholder="e.g., Variables and Data Types, Creating First Animation" value={topic} onChange={(e) => setTopic(e.target.value)} />
              <p className="mt-1 text-[11px] text-mute">Specific topic or lesson within the selected course(s)</p>
            </div>

            <div>
              <label className="label">Notes<Req /></label>
              <textarea required rows={4} className="input" placeholder="Any additional notes about the class, student progress, homework assigned..." value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-line px-4 py-3.5 text-xs text-mute">
              <Info size={15} className="shrink-0" /> Attendance will be reviewed by an Admin before approval. You&apos;ll be notified once it&apos;s processed.
            </div>
            {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400" role="alert">{err}</p>}
          </>)}
        </div>

        <div className="flex items-center justify-end gap-5 border-t border-line px-6 py-4">
          <Link href="/tutor/attendance" className="text-sm font-semibold text-mute hover:text-fg">Cancel</Link>
          <button disabled={busy || !cls} className="rounded-lg bg-[#5b5bd6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4f4fc4] disabled:opacity-50">{busy ? "Submitting…" : "Submit Attendance"}</button>
        </div>
      </form>
    </div>
  );
}
