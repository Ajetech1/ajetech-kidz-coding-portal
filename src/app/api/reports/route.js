import { guard, json, fail } from "@/lib/auth";
import Report from "@/models/Report";
import User from "@/models/User";

export const GET = guard(null, async (req, { user }) => {
  const sp = new URL(req.url).searchParams;
  const q = {};
  if (sp.get("month")) q.month = sp.get("month");
  if (sp.get("status")) q.status = sp.get("status");
  if (user.role === "tutor") q.tutor = user._id;
  if (user.role === "student") { q.student = user._id; q.status = "approved"; }
  const reports = await Report.find(q).populate("student", "name").populate("tutor", "name").sort({ updatedAt: -1 }).lean();
  return json({ reports });
});

// Tutor creates/updates a monthly report; submit=true sends it for review.
export const POST = guard(["tutor"], async (req, { user }) => {
  const b = await req.json();
  const s = await User.findOne({ _id: b.student, role: "student", tutor: user._id });
  if (!s) return fail("Not your student", 403);
  let r = await Report.findOne({ student: s._id, month: b.month });
  if (r && ["submitted", "approved"].includes(r.status)) return fail("This report is locked (submitted or approved)", 409);
  if (!r) r = new Report({ student: s._id, tutor: user._id, month: b.month });
  for (const f of ["topics", "progress", "strengths", "improvements", "rating"]) if (b[f] !== undefined) r[f] = b[f];
  r.status = b.submit ? "submitted" : "draft";
  await r.save();
  return json({ report: r }, 201);
});
