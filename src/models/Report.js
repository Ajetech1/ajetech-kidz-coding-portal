import mongoose from "mongoose";

const ReportSchema = new mongoose.Schema(
  {
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    month: { type: String, required: true }, // YYYY-MM
    topics: { type: String, trim: true },
    progress: { type: String, trim: true },
    strengths: { type: String, trim: true },
    improvements: { type: String, trim: true },
    rating: { type: Number, min: 1, max: 5, default: 3 },
    status: { type: String, enum: ["draft", "submitted", "approved", "returned"], default: "draft" },
    reviewerNote: { type: String, trim: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
ReportSchema.index({ student: 1, month: 1 }, { unique: true });

export default mongoose.models.Report || mongoose.model("Report", ReportSchema);
