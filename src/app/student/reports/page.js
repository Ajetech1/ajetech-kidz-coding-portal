import { getSessionUser, serialize } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { monthLabel } from "@/lib/dates";
import Report from "@/models/Report";
import { Empty, PageHeader } from "@/components/ui";
import { ReportDetails } from "@/components/reports/ReportBits";

// Students only see reports the Director has approved.
export default async function Page() {
  const me = await getSessionUser();
  await connectDB();
  const reports = await Report.find({ student: me._id, status: "approved" })
    .populate("tutor", "name")
    .sort({ month: -1 })
    .lean();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Progress Reports"
        subtitle="Monthly feedback from your tutor"
      />
      {reports.length === 0 && (
        <div className="card">
          <Empty>No approved reports yet.</Empty>
        </div>
      )}
      <div className="space-y-4">
        {serialize(reports).map((r) => (
          <article key={r._id} className="card space-y-4 p-6">
            <h3 className="text-lg font-bold">{monthLabel(r.month)}</h3>
            <ReportDetails report={r} />
            <p className="text-xs text-mute">Tutor: {r.tutor?.name}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
