import { guard, json, fail } from "@/lib/auth";
import AttendanceRecord from "@/models/AttendanceRecord";

// Admin / Director review: approve or reject (a note is required to reject).
export const PATCH = guard(["admin", "director"], async (req, { user, params }) => {
  const { action, note } = await req.json();
  const r = await AttendanceRecord.findById(params.id);
  if (!r) return fail("Not found", 404);
  if (action === "approve") r.status = "approved";
  else if (action === "reject") {
    if (!note?.trim()) return fail("Add a note so the tutor knows why it was rejected");
    r.status = "rejected";
  } else return fail("Invalid action");
  r.reviewNote = note || "";
  r.reviewedBy = user._id;
  r.reviewedAt = new Date();
  await r.save();
  return json({ ok: true });
});
