import mongoose from "mongoose";
import { REPORT_STATUSES } from "@/lib/reports";

// Monthly student progress report written by a tutor, matching the
// Kidz Tech portal's /tutor/reports and /tutor/reports/create pages.
//
// Stored in the same MongoDB Atlas database as the rest of the portal
// (src/lib/db.js connects with process.env.MONGODB_URI); Mongoose
// creates/uses the "reports" collection for this model.
//
// Workflow:
//   tutor saves a draft             -> status "draft"
//   tutor submits for review        -> status "pending"
//   Admin approves                  -> status "approved_admin"
//                                      ("Approved (Manager)")
//   Director approves               -> status "approved"
//                                      ("Approved (Director)", student-visible)
//   Admin/Director sends it back    -> status "returned" + reviewerNote;
//                                      tutor edits and resubmits -> "pending"
const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: "" },
    link: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const ReportSchema = new mongoose.Schema(
  {
    tutor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // Report period, "YYYY-MM" (e.g. "2026-12"). The create form's
    // Month + Year selects are combined into this value.
    month: {
      type: String,
      required: true,
      match: [/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be in YYYY-MM format"],
    },

    // ---- Content from /tutor/reports/create ----
    coursesCovered: { type: [String], default: [] },
    skillsMastered: { type: [String], default: [] },
    newSkillsIntroduced: { type: [String], default: [] },
    projects: { type: [ProjectSchema], default: [] },
    areasForImprovement: { type: String, trim: true, default: "" },
    nextMonthGoals: { type: String, trim: true, default: "" },
    assignmentsGiven: { type: String, trim: true, default: "" },
    overallComments: { type: String, trim: true, default: "" },

    // ---- Legacy fields from the previous report form ----
    // Kept so reports written before this restructure still display.
    topics: { type: String, trim: true, default: "" },
    progress: { type: String, trim: true, default: "" },
    strengths: { type: String, trim: true, default: "" },
    improvements: { type: String, trim: true, default: "" },
    rating: { type: Number, min: 1, max: 5 },

    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: "draft",
      index: true,
    },

    // ---- Review trail ----
    reviewerNote: { type: String, trim: true, default: "" },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    submittedAt: { type: Date, default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// One monthly report per student; editing a draft/returned report
// updates the same document instead of creating a duplicate.
ReportSchema.index({ student: 1, month: 1 }, { unique: true });
// Tutor's report list, newest first.
ReportSchema.index({ tutor: 1, createdAt: -1 });
// Admin/Director review queue.
ReportSchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.Report || mongoose.model("Report", ReportSchema);
