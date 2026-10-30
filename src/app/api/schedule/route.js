import { guard, json, fail } from "@/lib/auth";
import Schedule from "@/models/Schedule";
import User from "@/models/User";

export const GET = guard(["tutor", "director", "admin"], async (_req, { user }) => {
  const q = user.role === "tutor" ? { tutor: user._id } : {};
  const items = await Schedule.find(q).populate("student", "name").populate("tutor", "name").sort({ dayOfWeek: 1, time: 1 }).lean();
  return json({ items });
});

export const POST = guard(["tutor", "director"], async (req, { user }) => {
  const { student, dayOfWeek, time, durationMins, joinLink } = await req.json();
  const s = await User.findOne({ _id: student, role: "student" });
  if (!s || !s.tutor) return fail("Student must exist and be assigned to a tutor");
  if (user.role === "tutor" && String(s.tutor) !== String(user._id)) return fail("Not your student", 403);
  if (dayOfWeek === undefined || !time) return fail("Day and time are required");
  const item = await Schedule.create({ tutor: s.tutor, student: s._id, dayOfWeek, time, durationMins: durationMins || 60, joinLink });
  return json({ item }, 201);
});
