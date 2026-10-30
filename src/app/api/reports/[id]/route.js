import { guard, json, fail } from "@/lib/auth";
import Report from "@/models/Report";

// Admin/Director review: approve or return with a note.
export const PATCH = guard(["admin", "director"], async (req, { user, params }) => {
  const { action, note } = await req.json();
  const r = await Report.findById(params.id);
  if (!r) return fail("Not found", 404);
  if (action === "approve") r.status = "approved";
  else if (action === "return") r.status = "returned";
  else return fail("Invalid action");
  r.reviewerNote = note || "";
  r.reviewedBy = user._id;
  await r.save();
  return json({ ok: true });
});
