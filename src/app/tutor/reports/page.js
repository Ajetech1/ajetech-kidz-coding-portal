import { getSessionUser, serialize } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { reportStatusFilter } from "@/lib/reports";
import User from "@/models/User";
import Report from "@/models/Report";
import TutorReports from "@/components/tutor/TutorReports";

const PAGE_SIZE = 15;

// /tutor/reports — "My Reports": details of the reports this tutor has
// submitted, with stats, filters (student / month / year / status),
// and pagination, matching the Kidz Tech portal.
export default async function Page({ searchParams }) {
  const me = await getSessionUser();
  await connectDB();

  const filters = {
    student_id: searchParams?.student_id || "",
    month: searchParams?.month || "",
    year: searchParams?.year || "",
    status: searchParams?.status || "",
  };
  const page = Math.max(1, Number(searchParams?.page) || 1);

  const q = { tutor: me._id };
  if (filters.student_id) q.student = filters.student_id;
  if (filters.status) q.status = reportStatusFilter(filters.status);
  if (filters.month && filters.year)
    q.month = `${filters.year}-${String(filters.month).padStart(2, "0")}`;
  else if (filters.year) q.month = new RegExp(`^${filters.year}-`);
  else if (filters.month)
    q.month = new RegExp(`-${String(filters.month).padStart(2, "0")}$`);

  const [students, total, reports, statusCounts] = await Promise.all([
    User.find({ tutor: me._id, role: "student", status: "active" })
      .select("name")
      .sort({ name: 1 })
      .lean(),
    Report.countDocuments(q),
    Report.find(q)
      .populate("student", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Report.aggregate([
      { $match: { tutor: me._id } },
      { $group: { _id: "$status", n: { $sum: 1 } } },
    ]),
  ]);

  const byStatus = Object.fromEntries(statusCounts.map((s) => [s._id, s.n]));
  const stats = {
    total: Object.values(byStatus).reduce((a, b) => a + b, 0),
    drafts: byStatus.draft || 0,
    // Legacy "submitted" reports count as pending.
    pending: (byStatus.pending || 0) + (byStatus.submitted || 0),
    approved: (byStatus.approved || 0) + (byStatus.approved_admin || 0),
    returned: byStatus.returned || 0,
  };

  return (
    <TutorReports
      students={serialize(students)}
      reports={serialize(reports)}
      stats={stats}
      filters={filters}
      page={page}
      pageSize={PAGE_SIZE}
      total={total}
    />
  );
}
