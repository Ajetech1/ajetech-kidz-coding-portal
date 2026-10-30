import Schedule from "@/models/Schedule";
import AttendanceRecord from "@/models/AttendanceRecord";
import { nowLagos } from "@/lib/dates";

export const WINDOW_DAYS = 14; // how far back a missed class can still be submitted
export const GRACE_HOURS = 24; // after the class ends, before a submission is marked late
const HOUR = 3600000;
const pad = (n) => String(n).padStart(2, "0");

// Lagos is UTC+1 all year, so Lagos wall-clock -> real instant is a fixed shift.
export function lagosMs(date, time) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  return Date.UTC(y, m - 1, d, hh, mm) - HOUR;
}
export function dowOf(date) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}
export const deadlineMs = (date, time, dur = 60) => lagosMs(date, time) + dur * 60000 + GRACE_HOURS * HOUR;

/** Today (Lagos) and the previous WINDOW_DAYS days as YYYY-MM-DD, newest first. */
export function recentDates(n = WINDOW_DAYS) {
  const t = nowLagos();
  const base = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
  return Array.from({ length: n + 1 }, (_, i) => {
    const d = new Date(base - i * 86400000);
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  });
}

/** How many scheduled sessions fall in a month (YYYY-MM) for a set of weekly slots. */
export function occurrencesInMonth(slots, month) {
  const [y, m] = month.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  let n = 0;
  for (let d = 1; d <= days; d++) {
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    n += slots.filter((s) => s.dayOfWeek === dow).length;
  }
  return n;
}

export const monthRange = (month) => ({ $gte: `${month}-01`, $lte: `${month}-31` });

/**
 * Classes that have started in the last WINDOW_DAYS days and have no active
 * attendance record yet. slotFilter selects which weekly schedule rows to use.
 * Returns [{ student:{_id,name}, classes:[{key,date,time,durationMins,deadlineMs}] }]
 */
export async function waitingClasses(slotFilter) {
  const slots = await Schedule.find(slotFilter).populate("student", "name status").lean();
  const live = slots.filter((s) => s.student && s.student.status === "active");
  if (!live.length) return [];
  const dates = recentDates();
  const taken = new Set(
    (
      await AttendanceRecord.find({ student: { $in: live.map((s) => s.student._id) }, date: { $gte: dates[dates.length - 1] }, status: { $ne: "rejected" } })
        .select("student date time")
        .lean()
    ).map((r) => `${r.student}|${r.date}|${r.time}`)
  );
  const now = Date.now();
  const byStudent = new Map();
  for (const s of live) {
    for (const date of dates) {
      if (dowOf(date) !== s.dayOfWeek || lagosMs(date, s.time) > now) continue;
      const key = `${s.student._id}|${date}|${s.time}`;
      if (taken.has(key)) continue;
      const entry = byStudent.get(String(s.student._id)) || { student: { _id: String(s.student._id), name: s.student.name }, classes: [] };
      entry.classes.push({ key, date, time: s.time, durationMins: s.durationMins || 60, deadlineMs: deadlineMs(date, s.time, s.durationMins || 60) });
      byStudent.set(String(s.student._id), entry);
    }
  }
  const out = [...byStudent.values()];
  out.forEach((e) => e.classes.sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time)));
  return out.sort((a, b) => a.student.name.localeCompare(b.student.name));
}
