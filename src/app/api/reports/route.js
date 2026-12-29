import { guard, json, fail } from "@/lib/auth";
import { reportStatusFilter } from "@/lib/reports";
import Report from "@/models/Report";
import User from "@/models/User";

// List reports, scoped by role:
//   tutor          -> only their own reports
//   student        -> only their own Director-approved reports
//   admin/director -> every report (the review queue)
// Optional filters (as used by the reports filter card):
//   ?student_id=  ?month=1-12  ?year=YYYY
//   ?status=todo|draft|pending|approved_admin|approved|returned
export const GET = guard(null, async (req, { user }) => {
  const sp = new URL(req.url).searchParams;
  const q = {};
  if (sp.get("student_id")) q.student = sp.get("student_id");
  if (sp.get("status")) q.status = reportStatusFilter(sp.get("status"));

  const month = sp.get("month");
  const year = sp.get("year");
  if (month && year) q.month = `${year}-${String(month).padStart(2, "0")}`;
  else if (year) q.month = new RegExp(`^${year}-`);
  else if (month) q.month = new RegExp(`-${String(month).padStart(2, "0")}$`);

  if (user.role === "tutor") q.tutor = user._id;
  if (user.role === "student") {
    q.student = user._id;
    q.status = "approved";
  }

  const reports = await Report.find(q)
    .populate("student", "name")
    .populate("tutor", "name")
    .populate("reviewedBy", "name role")
    .sort({ createdAt: -1 })
    .lean();
  return json({ reports });
});

const CONTENT_FIELDS = [
  "coursesCovered",
  "skillsMastered",
  "newSkillsIntroduced",
  "projects",
  "areasForImprovement",
  "nextMonthGoals",
  "assignmentsGiven",
  "overallComments",
];

// Tutor saves a report from /tutor/reports/create:
//   submit=false -> "Save as Draft"     (status "draft")
//   submit=true  -> "Submit for Review" (status "pending")
// Editing a draft or a report returned for modification updates the
// same document; pending/approved reports are locked.
export const POST = guard(["tutor"], async (req, { user }) => {
  const b = await req.json();
  const submit = Boolean(b.submit);

  if (!b.student) return fail("Select a student");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(b.month || ""))
    return fail("Select a month and year");
  if (submit && !(Array.isArray(b.coursesCovered) && b.coursesCovered.length))
    return fail("Select at least one course covered");

  const student = await User.findOne({
    _id: b.student,
    role: "student",
    tutor: user._id,
    status: "active",
  });
  if (!student) return fail("Not your student", 403);

  let report = await Report.findOne({ student: student._id, month: b.month });

  if (report && String(report.tutor) !== String(user._id))
    return fail("This report belongs to another tutor", 403);
  if (report && !["draft", "returned"].includes(report.status))
    return fail(
      report.status === "approved" || report.status === "approved_admin"
        ? "This report has already been approved"
        : "This report is already pending review",
      409
    );

  const isNew = !report;
  if (!report)
    report = new Report({ student: student._id, tutor: user._id, month: b.month });

  for (const field of CONTENT_FIELDS) {
    if (b[field] !== undefined) report[field] = b[field];
  }
  // Drop blank project rows added in the form but never filled in.
  report.projects = (report.projects || []).filter(
    (p) => String(p.title || "").trim() || String(p.link || "").trim()
  );

  report.status = submit ? "pending" : "draft";
  if (submit) {
    report.submittedAt = new Date();
    // Clear the previous review outcome on (re)submission.
    report.reviewerNote = "";
    report.reviewedBy = null;
    report.reviewedAt = null;
  }
  await report.save();

  return json({ report }, isNew ? 201 : 200);
});
