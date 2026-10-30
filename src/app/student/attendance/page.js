import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { courseLabel } from "@/lib/courses";
import { fmtTime } from "@/lib/dates";
import AttendanceRecord from "@/models/AttendanceRecord";
import { Empty, PageHeader } from "@/components/ui";

export default async function Page() {
  const me = await getSessionUser();
  await connectDB();
  // Students only see sessions that an Admin has approved.
  const recs = await AttendanceRecord.find({
    student: me._id,
    status: "approved",
  })
    .sort({ date: -1, time: -1 })
    .limit(60)
    .lean();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Attendance" subtitle="Classes you have attended" />
      <div className="card divide-y divide-line">
        {recs.length === 0 && <Empty>No attendance recorded yet.</Empty>}
        {recs.map((r) => (
          <div key={r._id} className="px-5 py-4">
            <p className="font-semibold">
              {r.date} · {fmtTime(r.time)}{" "}
              <span className="text-sm font-normal text-mute">
                ({r.durationMins} mins)
              </span>
            </p>
            <p className="mt-1 text-sm">{r.topic}</p>
            <p className="mt-1 text-xs text-mute">
              {(r.courses || []).map(courseLabel).join(" · ")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
