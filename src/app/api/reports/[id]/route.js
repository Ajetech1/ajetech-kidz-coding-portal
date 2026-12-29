import { guard, json, fail } from "@/lib/auth";
import { isPendingReview } from "@/lib/reports";
import Report from "@/models/Report";

// Director/Admin review of a submitted report:
//   Admin    "approve" : pending        -> approved_admin
//                        ("Approved (Manager)")
//   Director "approve" : pending or     -> approved
//                        approved_admin    ("Approved (Director)")
//   Either   "return"  : pending or     -> returned, sent back to the
//                        approved_admin    tutor for modification.
//                        A note is required so the tutor knows
//                        what to change.
export const PATCH = guard(["admin", "director"], async (req, { user, params }) => {
  const { action, note } = await req.json();

  if (!["approve", "return"].includes(action)) return fail("Invalid action");
  if (action === "return" && !String(note || "").trim())
    return fail("Add a note telling the tutor what to modify");

  const report = await Report.findById(params.id);
  if (!report) return fail("Report not found", 404);

  const reviewable =
    isPendingReview(report.status) || report.status === "approved_admin";
  if (!reviewable)
    return fail(`This report cannot be reviewed (status: ${report.status})`, 409);
  if (user.role === "admin" && report.status === "approved_admin")
    return fail("This report is awaiting Director approval", 409);

  if (action === "return") {
    report.status = "returned";
    report.reviewerNote = String(note).trim();
  } else if (user.role === "director") {
    report.status = "approved";
    report.reviewerNote = String(note || "").trim();
  } else {
    report.status = "approved_admin";
    report.reviewerNote = String(note || "").trim();
  }
  report.reviewedBy = user._id;
  report.reviewedAt = new Date();
  await report.save();

  return json({ ok: true, report });
});
