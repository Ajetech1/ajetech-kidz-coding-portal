import { guard, json, fail } from "@/lib/auth";
import { COURSES } from "@/lib/courses";
import { deadlineMs, dowOf, lagosMs, monthRange, occurrencesInMonth, recentDates } from "@/lib/attendance";
import { monthKey, nowLagos } from "@/lib/dates";
import AttendanceRecord from "@/models/AttendanceRecord";
import Schedule from "@/models/Schedule";
import User from "@/models/User";

/**
 * Tutor: own submissions (tab = my | standin, month, status, page) + month stats.
 * Admin/Director: all submissions (optional tab / month / status filters).
 */
export const GET = guard(["tutor", "admin", "director"], async (req, { user }) => {
  const sp = new URL(req.url).searchParams;
  const isTutor = user.role === "tutor";
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
  const limit = Math.min(50, Math.max(1, parseInt(sp.get("limit") || "10", 10)));
  const month = sp.get("month") || (isTutor ? monthKey(nowLagos()) : "");
  const status = sp.get("status");

  const scope = isTutor ? { tutor: user._id } : {};
  const monthQ = month ? { date: monthRange(month) } : {};
  const filter = { ...scope, ...monthQ };
  if (sp.get("tab")) filter.standIn = sp.get("tab") === "standin";
  else if (isTutor) filter.standIn = false;
  if (["pending", "approved", "rejected"].includes(status)) filter.status = status;

  const [total, records, agg] = await Promise.all([
    AttendanceRecord.countDocuments(filter),
    AttendanceRecord.find(filter)
      .populate("student", "name")
      .populate("tutor", "name")
      .sort({ date: -1, time: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    AttendanceRecord.aggregate([
      { $match: { ...scope, ...monthQ } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
          standIn: { $sum: { $cond: ["$standIn", 1, 0] } },
        },
      },
    ]),
  ]);

  // "8/9 this month": sessions on record for that student vs sessions on their weekly schedule.
  const slotCache = new Map();
  const doneCache = new Map();
  for (const r of records) {
    if (r.standIn || !r.student) continue;
    const sid = String(r.student._id);
    const m = r.date.slice(0, 7);
    if (!slotCache.has(sid)) slotCache.set(sid, await Schedule.find({ student: r.student._id }).select("dayOfWeek").lean());
    const k = `${sid}|${m}`;
    if (!doneCache.has(k)) doneCache.set(k, await AttendanceRecord.countDocuments({ student: r.student._id, date: monthRange(m), status: { $ne: "rejected" } }));
    const t = occurrencesInMonth(slotCache.get(sid), m);
    if (t > 0) r.monthProgress = { done: doneCache.get(k), total: t };
  }

  const s = agg[0] || { total: 0, approved: 0, pending: 0, standIn: 0 };
  return json({
    records, total, page, pages: Math.max(1, Math.ceil(total / limit)),
    stats: { total: s.total, approved: s.approved, pending: s.pending, standIn: s.standIn },
  });
});

// Tutor submits attendance for one class.
export const POST = guard(["tutor"], async (req, { user }) => {
  const b = await req.json();
  const { student, date, time } = b;
  if (!student || !/^\d{4}-\d{2}-\d{2}$/.test(date || "") || !/^\d{2}:\d{2}$/.test(time || "")) return fail("Student and class are required");

  const courses = Array.isArray(b.courses) ? b.courses.filter((c) => COURSES.some((x) => x.code === c)) : [];
  if (!courses.length) return fail("Select at least one course covered");
  if (!b.topic?.trim()) return fail("Topic covered is required");
  if (!b.notes?.trim()) return fail("Notes are required");

  const stu = await User.findOne({ _id: student, role: "student", status: "active" });
  if (!stu || !stu.tutor) return fail("Student not found", 404);
  const standIn = String(stu.tutor) !== String(user._id);
  if (!!b.standIn !== standIn) return fail(standIn ? "This student is not assigned to you. Use the Stand-in tab." : "Use the My Students tab for your own students.");

  const slot = await Schedule.findOne({ student: stu._id, tutor: stu.tutor, dayOfWeek: dowOf(date), time });
  if (!slot) return fail("That class is not on the schedule");
  if (lagosMs(date, time) > Date.now()) return fail("This class has not started yet");
  if (!recentDates().includes(date)) return fail("This class is too old to submit. Ask the Admin.");

  const dur = slot.durationMins || 60;
  const data = {
    tutor: user._id, student: stu._id, standIn, originalTutor: stu.tutor, date, time, durationMins: dur,
    courses, topic: b.topic, notes: b.notes, joinedOnTime: b.joinedOnTime !== false,
    markedLate: Date.now() > deadlineMs(date, time, dur), status: "pending",
  };

  const existing = await AttendanceRecord.findOne({ student: stu._id, date, time });
  if (existing && existing.status !== "rejected") return fail("Attendance for this class has already been submitted", 409);
  const record = existing ? Object.assign(existing, data, { reviewedBy: undefined, reviewedAt: undefined, reviewNote: "" }) : new AttendanceRecord(data);
  await record.save(); // a rejected record can be resubmitted
  return json({ record }, 201);
});
