// import mongoose from "mongoose";
// import { ROLES } from "@/lib/roles";

// const UserSchema = new mongoose.Schema(
//   {
//     name: { type: String, required: [true, "Name is required"], trim: true },
//     email: { type: String, required: [true, "Email is required"], unique: true, lowercase: true, trim: true },
//     password: { type: String, required: true, select: false },
//     role: { type: String, enum: ROLES, required: true },
//     status: { type: String, enum: ["active", "inactive"], default: "active" },
//     phone: { type: String, trim: true },
//     // student fields
//     tutor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
//     grade: { type: String, trim: true },
//     age: { type: Number },
//     course: { type: String, trim: true },
//     parentName: { type: String, trim: true },
//     parentPhone: { type: String, trim: true },
//     // tutor fields
//     bio: { type: String, trim: true },
//     availability: [{ day: Number, start: String, end: String, _id: false }],
//     mustChangePassword: { type: Boolean, default: false },
//   },
//   { timestamps: true }
// );

// export default mongoose.models.User || mongoose.model("User", UserSchema);

import mongoose from "mongoose";
import { ROLES } from "@/lib/roles";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    phone: { type: String, trim: true },

    // ---- student fields ----
    studentId: { type: String, unique: true, sparse: true }, // generated: STU-<id>
    tutor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    enrollmentDate: { type: Date },
    startingCourse: { type: String, trim: true },
    currentCourse: { type: String, trim: true },
    careerInterest: { type: String, trim: true },
    classesPerWeek: { type: Number, min: 0, max: 14 },
    classSlots: [
      { day: { type: Number, min: 0, max: 6 }, time: String, _id: false },
    ], // NG time
    classroomLink: { type: String, trim: true }, // Google Classroom / meeting link
    parentName: { type: String, trim: true },
    parentPhone: { type: String, trim: true },

    // ---- tutor fields ----
    bio: { type: String, trim: true },
    availability: [{ day: Number, start: String, end: String, _id: false }],
    mustChangePassword: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Generate the Student ID the first time a user is saved as a student.
UserSchema.pre("validate", function (next) {
  if (this.role === "student" && !this.studentId)
    this.studentId = `STU-${String(this._id).toUpperCase()}`;
  next();
});

export default mongoose.models.User || mongoose.model("User", UserSchema);
