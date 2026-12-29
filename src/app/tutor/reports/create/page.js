import { getSessionUser, serialize } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { monthKey, nowLagos } from "@/lib/dates";
import User from "@/models/User";
import Report from "@/models/Report";
import CreateReportForm from "@/components/tutor/CreateReportForm";

// /tutor/reports/create — tutor creates a report. "Save as Draft" keeps
// it editable; "Submit for Review" saves it as "pending" for
// Director/Admin approval. With ?student=<id>&month=YYYY-MM it reopens
// a draft or a report returned for modification, prefilled.
export default async function Page({ searchParams }) {
  const me = await getSessionUser();
  await connectDB();

  const students = await User.find({
    tutor: me._id,
    role: "student",
    status: "active",
  })
    .select("name")
    .sort({ name: 1 })
    .lean();

  let existing = null;
  if (searchParams?.student && searchParams?.month) {
    existing = await Report.findOne({
      tutor: me._id,
      student: searchParams.student,
      month: searchParams.month,
      status: { $in: ["draft", "returned"] },
    }).lean();
  }

  return (
    <CreateReportForm
      students={serialize(students)}
      currentMonth={monthKey(nowLagos())}
      preselectedStudent={searchParams?.student || ""}
      existing={existing ? serialize(existing) : null}
    />
  );
}
