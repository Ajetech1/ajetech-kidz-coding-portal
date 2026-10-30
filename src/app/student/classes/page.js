import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { fmtTime, WEEKDAYS } from "@/lib/dates";
import Schedule from "@/models/Schedule";
import { Empty, PageHeader } from "@/components/ui";

export default async function Page() {
  const me = await getSessionUser();
  await connectDB();
  const slots = await Schedule.find({ student: me._id }).populate("tutor", "name").sort({ dayOfWeek: 1, time: 1 }).lean();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="My Classes" subtitle="Your weekly class schedule" />
      <div className="card divide-y divide-line">
        {slots.length === 0 && <Empty>No classes scheduled yet.</Empty>}
        {slots.map((s) => (
          <div key={s._id} className="flex items-center justify-between px-5 py-4">
            <div><p className="font-bold">{WEEKDAYS[s.dayOfWeek]}</p><p className="text-sm text-mute">{fmtTime(s.time)} · {s.durationMins} mins · {s.tutor?.name}</p></div>
            {s.joinLink && <a className="btn-violet !py-2" href={s.joinLink} target="_blank" rel="noreferrer">Join</a>}
          </div>
        ))}
      </div>
    </div>
  );
}
