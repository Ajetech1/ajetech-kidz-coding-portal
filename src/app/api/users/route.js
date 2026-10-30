// import bcrypt from "bcryptjs";
// import crypto from "crypto";
// import { guard, json, fail } from "@/lib/auth";
// import { ROLES } from "@/lib/roles";
// import User from "@/models/User";

// // Director + Admin can list. Only Director can create.
// export const GET = guard(["director", "admin"], async (req) => {
//   const sp = new URL(req.url).searchParams;
//   const q = {};
//   if (sp.get("role")) q.role = { $in: sp.get("role").split(",") };
//   if (sp.get("tutor")) q.tutor = sp.get("tutor") === "none" ? null : sp.get("tutor");
//   if (sp.get("q")) {
//     const rx = new RegExp(sp.get("q").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
//     q.$or = [{ name: rx }, { email: rx }];
//   }
//   const users = await User.find(q).populate("tutor", "name email").sort({ createdAt: -1 }).lean();
//   return json({ users });
// });

// export const POST = guard(["director"], async (req) => {
//   const b = await req.json();
//   if (!ROLES.includes(b.role)) return fail("Invalid role");
//   if (!b.name || !b.email) return fail("Name and email are required");

//   const plain = b.password || crypto.randomBytes(5).toString("hex"); // shown once to the Director
//   if (plain.length < 8) return fail("Password must be at least 8 characters");

//   let tutor = null;
//   if (b.role === "student" && b.tutor) {
//     const t = await User.findOne({ _id: b.tutor, role: "tutor" });
//     if (!t) return fail("Selected tutor not found");
//     tutor = t._id;
//   }
//   const user = await User.create({
//     name: b.name, email: b.email, role: b.role, phone: b.phone,
//     password: await bcrypt.hash(plain, 10),
//     grade: b.grade, age: b.age || undefined, course: b.course,
//     parentName: b.parentName, parentPhone: b.parentPhone, bio: b.bio,
//     tutor, mustChangePassword: true,
//   });
//   return json({ user: { _id: user._id, name: user.name, email: user.email, role: user.role }, temporaryPassword: plain }, 201);
// });

import bcrypt from "bcryptjs";
import crypto from "crypto";
import { guard, json, fail } from "@/lib/auth";
import { ROLES } from "@/lib/roles";
import { cleanSlots, syncSchedule } from "@/lib/schedule-sync";
import User from "@/models/User";

// Director + Admin can list. Only Director can create.
export const GET = guard(["director", "admin"], async (req) => {
  const sp = new URL(req.url).searchParams;
  const q = {};
  if (sp.get("role")) q.role = { $in: sp.get("role").split(",") };
  if (sp.get("tutor"))
    q.tutor = sp.get("tutor") === "none" ? null : sp.get("tutor");
  if (sp.get("q")) {
    const rx = new RegExp(
      sp.get("q").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
    q.$or = [{ name: rx }, { email: rx }, { studentId: rx }];
  }
  const users = await User.find(q)
    .populate("tutor", "name email")
    .sort({ createdAt: -1 })
    .lean();
  return json({ users });
});

export const POST = guard(["director"], async (req) => {
  const b = await req.json();
  if (!ROLES.includes(b.role)) return fail("Invalid role");
  if (!b.name || !b.email) return fail("Name and email are required");

  const plain = b.password || crypto.randomBytes(5).toString("hex"); // shown once to the Director
  if (plain.length < 8) return fail("Password must be at least 8 characters");

  let tutor = null;
  if (b.role === "student" && b.tutor) {
    const t = await User.findOne({ _id: b.tutor, role: "tutor" });
    if (!t) return fail("Selected tutor not found");
    tutor = t._id;
  }
  const isStudent = b.role === "student";
  const user = await User.create({
    name: b.name,
    email: b.email,
    role: b.role,
    phone: b.phone,
    status: b.status === "inactive" ? "inactive" : "active",
    password: await bcrypt.hash(plain, 10),
    bio: b.bio,
    tutor,
    mustChangePassword: true,
    grade: b.grade,
    age: b.age || undefined,
    course: b.course,

    ...(isStudent && {
      enrollmentDate: b.enrollmentDate || undefined,
      startingCourse: b.startingCourse,
      currentCourse: b.currentCourse,
      careerInterest: b.careerInterest,
      classesPerWeek:
        b.classesPerWeek === "" || b.classesPerWeek == null
          ? undefined
          : Number(b.classesPerWeek),
      classSlots: cleanSlots(b.classSlots),
      classroomLink: b.classroomLink,
      parentName: b.parentName,
      parentPhone: b.parentPhone,
    }),
  });
  if (isStudent) await syncSchedule(user);
  return json(
    {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.studentId,
      },
      temporaryPassword: plain,
    },
    201,
  );
});
