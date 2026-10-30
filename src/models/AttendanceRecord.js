import mongoose from "mongoose";

// One submitted class session. Tutors submit, Admin/Director approve or reject.
const AttendanceRecordSchema = new mongoose.Schema(
  {
    tutor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    }, // who submitted
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    standIn: { type: Boolean, default: false, index: true }, // submitted by a tutor who isn't the student's tutor
    originalTutor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    date: { type: String, required: true }, // YYYY-MM-DD (class date, Lagos time)
    time: { type: String, required: true }, // HH:MM   (class start, Lagos time)
    durationMins: { type: Number, default: 60 },
    courses: [{ type: String }], // course codes, see lib/courses.js
    topic: { type: String, required: true, trim: true },
    notes: { type: String, required: true, trim: true },
    joinedOnTime: { type: Boolean, default: true },
    markedLate: { type: Boolean, default: false }, // submitted after the grace period
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
    reviewNote: { type: String, trim: true },
    transcriptUrl: { type: String, trim: true }, // optional link to the class transcript
  },
  { timestamps: true },
);
AttendanceRecordSchema.index(
  { student: 1, date: 1, time: 1 },
  { unique: true },
);

export default mongoose.models.AttendanceRecord ||
  mongoose.model("AttendanceRecord", AttendanceRecordSchema);
