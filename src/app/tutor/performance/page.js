import { Users, CheckCircle2, Star, FileCheck2 } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { monthLabel } from "@/lib/dates";
import User from "@/models/User";
import Report from "@/models/Report";
import AttendanceRecord from "@/models/AttendanceRecord";
import { PageHeader, StatCard } from "@/components/ui";

export default async function Page() {
  const me = await getSessionUser();
  await connectDB();
  const [students, reports, att] = await Promise.all([
    User.countDocuments({ tutor: me._id, role: "student", status: "active" }),
    Report.find({ tutor: me._id }).lean(),
    AttendanceRecord.find({ tutor: me._id }).select("status").lean(),
  ]);
  const attApproved = att.filter((a) => a.status === "approved").length;
  const approved = reports.filter((r) => r.status === "approved");
  const avg = approved.length ? (approved.reduce((n, r) => n + (r.rating || 0), 0) / approved.length).toFixed(1) : "—";
  const submittedRate = reports.length ? Math.round((reports.filter((r) => r.status !== "draft").length / reports.length) * 100) : 0;
  const byMonth = {};
  for (const r of reports) (byMonth[r.month] ||= []).push(r);
  const months = Object.keys(byMonth).sort().reverse().slice(0, 6);

  return (
    <div className="mx-auto max-w-[1650px]">
      <PageHeader title="My Performance" subtitle="Your teaching metrics at a glance" />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Students" value={students} icon={Users} tone="violet" />
        <StatCard label="Attendance Submitted" value={att.length} sub={`${attApproved} approved`} icon={CheckCircle2} tone="green" />
        <StatCard label="Avg. Report Rating" value={avg} sub="Approved reports" icon={Star} tone="amber" />
        <StatCard label="Reports Submitted" value={`${submittedRate}%`} sub={`${approved.length} approved`} icon={FileCheck2} tone="soft" />
      </div>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full"><thead className="border-b border-line"><tr><th className="th">Month</th><th className="th">Reports</th><th className="th">Approved</th><th className="th">Returned</th></tr></thead>
          <tbody className="divide-y divide-line">
            {months.map((m) => (
              <tr key={m}><td className="td font-semibold">{monthLabel(m)}</td><td className="td">{byMonth[m].length}</td>
                <td className="td">{byMonth[m].filter((r) => r.status === "approved").length}</td><td className="td">{byMonth[m].filter((r) => r.status === "returned").length}</td></tr>
            ))}
            {months.length === 0 && <tr><td className="td text-mute" colSpan={4}>No report history yet.</td></tr>}
          </tbody></table>
      </div>
    </div>
  );
}
