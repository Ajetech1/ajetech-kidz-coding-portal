import { guard, json, fail } from "@/lib/auth";
import Attendance from "@/models/Attendance";
import User from "@/models/User";

export const GET = guard(["tutor", "admin", "director", "student"], async (req, { user }) => {
  const sp = new URL(req.url).searchParams;
  const q = {};
  if (sp.get("date")) q.date = sp.get("date");
  if (sp.get("month")) q.date = { $regex: `^${sp.get("month")}` };
  if (user.role === "tutor") q.tutor = user._id;
  if (user.role === "student") q.student = user._id;
  const records = await Attendance.find(q).populate("student", "name").sort({ date: -1 }).lean();
  return json({ records });
});

export const POST = guard(["tutor"], async (req, { user }) => {
  const { date, records } = await req.json();
  if (!date || !Array.isArray(records)) return fail("date and records are required");
  const mine = await User.find({ tutor: user._id, role: "student" }).select("_id").lean();
  const ids = new Set(mine.map((s) => String(s._id)));
  const ops = records
    .filter((r) => ids.has(String(r.student)) && r.status)
    .map((r) => ({
      updateOne: {
        filter: { student: r.student, date },
        update: { $set: { tutor: user._id, status: r.status, note: r.note || "" } },
        upsert: true,
      },
    }));
  if (ops.length) await Attendance.bulkWrite(ops);
  return json({ ok: true, saved: ops.length });
});
