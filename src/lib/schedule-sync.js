import Schedule from "@/models/Schedule";

/** Normalise class slots coming from a form: [{day, time}] */
export function cleanSlots(slots) {
  if (!Array.isArray(slots)) return [];
  const seen = new Set();
  return slots
    .map((s) => ({ day: Number(s.day), time: String(s.time || "") }))
    .filter((s) => Number.isInteger(s.day) && s.day >= 0 && s.day <= 6 && /^\d{2}:\d{2}$/.test(s.time))
    .filter((s) => { const k = `${s.day}-${s.time}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
}

/**
 * Keeps the weekly Schedule collection (used by "Today's Classes" on the
 * tutor/student dashboards) in step with the student's classSlots.
 */
export async function syncSchedule(student) {
  await Schedule.deleteMany({ student: student._id });
  if (student.role !== "student" || student.status !== "active" || !student.tutor) return;
  const slots = student.classSlots || [];
  if (!slots.length) return;
  await Schedule.insertMany(
    slots.map((s) => ({ tutor: student.tutor, student: student._id, dayOfWeek: s.day, time: s.time, joinLink: student.classroomLink || undefined }))
  );
}
