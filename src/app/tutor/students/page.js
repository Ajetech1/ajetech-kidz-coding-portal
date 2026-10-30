import { getSessionUser, serialize } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Report from "@/models/Report";
import TutorStudents from "@/components/tutor/TutorStudents";

export default async function Page() {
  const me = await getSessionUser();
  await connectDB();
  const students = await User.find({ tutor: me._id, role: "student" })
    .select("name email studentId status")
    .sort({ name: 1 })
    .lean();

  // Number of reports per student (shown on each card)
  const counts = await Report.aggregate([
    { $match: { student: { $in: students.map((s) => s._id) } } },
    { $group: { _id: "$student", n: { $sum: 1 } } },
  ]);
  const byStudent = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  const rows = students.map((s) => ({
    ...s,
    reports: byStudent[String(s._id)] || 0,
  }));

  return <TutorStudents students={serialize(rows)} />;
}
