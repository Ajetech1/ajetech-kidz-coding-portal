import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { monthLabel } from "@/lib/dates";
import Report from "@/models/Report";
import { Empty, PageHeader } from "@/components/ui";

export default async function Page() {
  const me = await getSessionUser();
  await connectDB();
  const reports = await Report.find({ student: me._id, status: "approved" }).populate("tutor", "name").sort({ month: -1 }).lean();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Progress Reports" subtitle="Monthly feedback from your tutor" />
      {reports.length === 0 && <div className="card"><Empty>No approved reports yet.</Empty></div>}
      <div className="space-y-4">
        {reports.map((r) => (
          <article key={r._id} className="card space-y-3 p-5">
            <div className="flex items-center justify-between"><h3 className="text-lg font-bold">{monthLabel(r.month)}</h3><span className="badge bg-amber-500/15 text-amber-400">★ {r.rating} / 5</span></div>
            {[["Topics covered", r.topics], ["Progress", r.progress], ["Strengths", r.strengths], ["Areas to improve", r.improvements]].map(([k, v]) => v && <div key={k}><p className="text-xs font-semibold uppercase tracking-wide text-mute">{k}</p><p className="mt-1 whitespace-pre-line text-sm">{v}</p></div>)}
            <p className="text-xs text-mute">Tutor: {r.tutor?.name}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
