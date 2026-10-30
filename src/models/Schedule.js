import mongoose from "mongoose";

// A recurring weekly class slot between a tutor and a student.
const ScheduleSchema = new mongoose.Schema(
  {
    tutor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    time: { type: String, required: true }, // "18:00"
    durationMins: { type: Number, default: 60 },
    joinLink: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.models.Schedule || mongoose.model("Schedule", ScheduleSchema);
