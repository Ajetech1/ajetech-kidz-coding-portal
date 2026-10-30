import { getSessionUser, serialize } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { monthKey, nowLagos } from "@/lib/dates";
import User from "@/models/User";
import Report from "@/models/Report";
import TutorReports from "@/components/tutor/TutorReports";

export default async function Page() {
  const me = await getSessionUser();
  await connectDB();
  const [students, reports] = await Promise.all([
    User.find({ tutor: me._id, role: "student", status: "active" }).select("name").sort({ name: 1 }).lean(),
    Report.find({ tutor: me._id }).lean(),
  ]);
  return <TutorReports students={serialize(students)} reports={serialize(reports)} currentMonth={monthKey(nowLagos())} />;
}
