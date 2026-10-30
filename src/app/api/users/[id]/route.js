// import bcrypt from "bcryptjs";
// import crypto from "crypto";
// import { guard, json, fail } from "@/lib/auth";
// import { ROLES } from "@/lib/roles";
// import User from "@/models/User";
// import Schedule from "@/models/Schedule";

// export const GET = guard(["director", "admin"], async (_req, { params }) => {
//   const u = await User.findById(params.id).populate("tutor", "name email").lean();
//   if (!u) return fail("Not found", 404);
//   return json({ user: u });
// });

// // Director only: profile edits, role updates, tutor assignment, activation, password reset.
// export const PATCH = guard(["director"], async (req, { user: me, params }) => {
//   const b = await req.json();
//   const u = await User.findById(params.id);
//   if (!u) return fail("Not found", 404);

//   const fields = ["name", "email", "phone", "grade", "age", "course", "parentName", "parentPhone", "bio", "status"];
//   for (const f of fields) if (b[f] !== undefined) u[f] = b[f];

//   if (b.role !== undefined && b.role !== u.role) {
//     if (!ROLES.includes(b.role)) return fail("Invalid role");
//     if (String(u._id) === String(me._id)) return fail("You cannot change your own role");
//     if (u.role === "tutor") {
//       await User.updateMany({ tutor: u._id }, { tutor: null });
//       await Schedule.deleteMany({ tutor: u._id });
//     }
//     if (u.role === "student") {
//       u.tutor = null;
//       await Schedule.deleteMany({ student: u._id });
//     }
//     u.role = b.role;
//   }
//   if (b.status === "inactive" && String(u._id) === String(me._id)) return fail("You cannot deactivate yourself");

//   if (b.tutor !== undefined) {
//     if (u.role !== "student") return fail("Only students can be assigned to a tutor");
//     if (b.tutor) {
//       const t = await User.findOne({ _id: b.tutor, role: "tutor", status: "active" });
//       if (!t) return fail("Selected tutor not found");
//     }
//     if (String(u.tutor || "") !== String(b.tutor || "")) await Schedule.deleteMany({ student: u._id });
//     u.tutor = b.tutor || null;
//   }

//   let temporaryPassword;
//   if (b.resetPassword) {
//     temporaryPassword = crypto.randomBytes(5).toString("hex");
//     u.password = await bcrypt.hash(temporaryPassword, 10);
//     u.mustChangePassword = true;
//   }
//   await u.save();
//   return json({ ok: true, temporaryPassword });
// });

// export const DELETE = guard(["director"], async (_req, { user: me, params }) => {
//   if (String(me._id) === params.id) return fail("You cannot delete your own account");
//   const u = await User.findById(params.id);
//   if (!u) return fail("Not found", 404);
//   if (u.role === "tutor") await User.updateMany({ tutor: u._id }, { tutor: null });
//   await Schedule.deleteMany({ $or: [{ tutor: u._id }, { student: u._id }] });
//   await u.deleteOne();
//   return json({ ok: true });
// });

import bcrypt from "bcryptjs";
import crypto from "crypto";
import { guard, json, fail } from "@/lib/auth";
import { ROLES } from "@/lib/roles";
import { cleanSlots, syncSchedule } from "@/lib/schedule-sync";
import User from "@/models/User";
import Schedule from "@/models/Schedule";

export const GET = guard(["director", "admin"], async (_req, { params }) => {
  const u = await User.findById(params.id)
    .populate("tutor", "name email")
    .lean();
  if (!u) return fail("Not found", 404);
  return json({ user: u });
});

// Director only: profile edits, role updates, tutor assignment, activation, password reset.
export const PATCH = guard(["director"], async (req, { user: me, params }) => {
  const b = await req.json();
  const u = await User.findById(params.id);
  if (!u) return fail("Not found", 404);

  const fields = [
    "name",
    "email",
    "phone",
    "bio",
    "status",
    "grade",
    "age",
    "course",
    "parentName",
    "parentPhone",
    "enrollmentDate",
    "startingCourse",
    "currentCourse",
    "careerInterest",
    "classroomLink",
  ];
  for (const f of fields)
    if (b[f] !== undefined) u[f] = b[f] === "" ? undefined : b[f];
  if (b.classesPerWeek !== undefined)
    u.classesPerWeek =
      b.classesPerWeek === "" || b.classesPerWeek === null
        ? undefined
        : Number(b.classesPerWeek);
  if (b.classSlots !== undefined) u.classSlots = cleanSlots(b.classSlots);

  if (b.role !== undefined && b.role !== u.role) {
    if (!ROLES.includes(b.role)) return fail("Invalid role");
    if (String(u._id) === String(me._id))
      return fail("You cannot change your own role");
    if (u.role === "tutor") {
      await User.updateMany({ tutor: u._id }, { tutor: null });
      await Schedule.deleteMany({ tutor: u._id });
    }
    if (u.role === "student") u.tutor = null;
    u.role = b.role;
  }
  if (b.status === "inactive" && String(u._id) === String(me._id))
    return fail("You cannot deactivate yourself");

  if (b.tutor !== undefined) {
    if (u.role !== "student")
      return fail("Only students can be assigned to a tutor");
    if (b.tutor) {
      const t = await User.findOne({
        _id: b.tutor,
        role: "tutor",
        status: "active",
      });
      if (!t) return fail("Selected tutor not found");
    }
    u.tutor = b.tutor || null;
  }

  let temporaryPassword;
  if (b.resetPassword) {
    temporaryPassword = crypto.randomBytes(5).toString("hex");
    u.password = await bcrypt.hash(temporaryPassword, 10);
    u.mustChangePassword = true;
  }
  await u.save();
  await syncSchedule(u); // keeps Today's Classes in step with class days/times, tutor and status
  return json({ ok: true, temporaryPassword });
});

export const DELETE = guard(
  ["director"],
  async (_req, { user: me, params }) => {
    if (String(me._id) === params.id)
      return fail("You cannot delete your own account");
    const u = await User.findById(params.id);
    if (!u) return fail("Not found", 404);
    if (u.role === "tutor")
      await User.updateMany({ tutor: u._id }, { tutor: null });
    await Schedule.deleteMany({ $or: [{ tutor: u._id }, { student: u._id }] });
    await u.deleteOne();
    return json({ ok: true });
  },
);
