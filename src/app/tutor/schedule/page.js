import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { fmtTime, monthKey, monthLabel, nowLagos } from "@/lib/dates";
import Schedule from "@/models/Schedule";
import { PageHeader } from "@/components/ui";

export default async function Page({ searchParams }) {
  const me = await getSessionUser();
  await connectDB();
  const now = nowLagos();
  const mk = /^\d{4}-\d{2}$/.test(searchParams?.m || "") ? searchParams.m : monthKey(now);
  const [y, m] = mk.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const days = new Date(y, m, 0).getDate();
  const prev = monthKey(new Date(y, m - 2, 1));
  const next = monthKey(new Date(y, m, 1));
  const slots = await Schedule.find({ tutor: me._id }).populate("student", "name").sort({ time: 1 }).lean();

  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const isToday = (d) => d && mk === monthKey(now) && d === now.getDate();

  return (
    <div className="mx-auto max-w-[1650px]">
      <PageHeader title="Monthly Schedule" subtitle={monthLabel(mk)}>
        <Link href={`?m=${prev}`} className="btn-ghost"><ChevronLeft size={16} /></Link>
        <Link href="?" className="btn-ghost">Today</Link>
        <Link href={`?m=${next}`} className="btn-ghost"><ChevronRight size={16} /></Link>
      </PageHeader>
      <div className="card overflow-x-auto">
        <div className="grid min-w-[840px] grid-cols-7 border-b border-line text-center text-xs font-semibold uppercase tracking-wide text-mute">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="py-3">{d}</div>)}
        </div>
        <div className="grid min-w-[840px] grid-cols-7">
          {cells.map((d, i) => {
            const dow = d ? new Date(y, m - 1, d).getDay() : null;
            const todays = d ? slots.filter((s) => s.dayOfWeek === dow) : [];
            return (
              <div key={i} className={`min-h-[116px] border-b border-r border-line p-2 ${!d ? "bg-panel2/30" : ""}`}>
                {d && <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${isToday(d) ? "bg-[#5b5bd6] text-white" : "text-mute"}`}>{d}</span>}
                <div className="mt-1 space-y-1">
                  {todays.map((s) => <p key={s._id} className="truncate rounded-md bg-[#5b5bd6]/20 px-2 py-1 text-[11px] font-medium text-indigo-300">{fmtTime(s.time)} · {s.student?.name}</p>)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
