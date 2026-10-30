import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  FileText,
  UserRound,
  Video,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import {
  fmtTime,
  longDate,
  monthLabel,
  nowLagos,
  timeAgo,
  WEEKDAYS,
} from "@/lib/dates";
import User from "@/models/User";
import Schedule from "@/models/Schedule";
import AttendanceRecord from "@/models/AttendanceRecord";
import Report from "@/models/Report";
import Notice from "@/models/Notice";
import { StatCard } from "@/components/ui";

export default async function Page() {
  const me = await getSessionUser();
  await connectDB();
  const now = nowLagos();
  const [tutor, slots, att, reports, notices] = await Promise.all([
    me.tutor ? User.findById(me.tutor).select("name email").lean() : null,
    Schedule.find({ student: me._id }).sort({ dayOfWeek: 1, time: 1 }).lean(),
    AttendanceRecord.find({ student: me._id }).select("status").lean(),
    Report.find({ student: me._id, status: "approved" })
      .sort({ month: -1 })
      .limit(5)
      .lean(),
    Notice.find({ audience: "student" })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
  ]);
  const today = slots.filter((s) => s.dayOfWeek === now.getDay());
  const rate = att.length
    ? Math.round(
        (att.filter((a) => a.status !== "rejected").length / att.length) * 100,
      )
    : 0;

  return (
    <div className="mx-auto max-w-[1650px]">
      <div className="mb-6">
        <h1 className="text-[32px] font-extrabold tracking-tight">
          Welcome back, {me.name.split(" ")[0]}!
        </h1>
        <p className="mt-1 text-[15px] text-mute">
          Here&apos;s your learning overview for {longDate(now)}
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="My Tutor"
          value={<span className="text-2xl">{tutor?.name || "Not yet"}</span>}
          sub={tutor ? "Assigned" : "Awaiting assignment"}
          icon={UserRound}
          tone="violet"
        />
        <StatCard
          label="Today's Classes"
          value={today.length}
          sub={`${slots.length} per week`}
          icon={CalendarDays}
          tone="green"
        />
        <StatCard
          label="Attendance"
          value={`${rate}%`}
          sub={`${att.length} sessions`}
          icon={CheckCircle2}
          tone="soft"
        />
        <StatCard
          label="Progress Reports"
          value={reports.length}
          sub="Approved"
          icon={FileText}
          tone="blue"
        />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="card-head bg-gradient-to-r from-[#5b5bd6] to-[#7a85ee]">
            <h3 className="text-xl font-bold">Today&apos;s Classes</h3>
          </div>
          <div className="divide-y divide-line">
            {today.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-mute">
                No class today.
              </p>
            )}
            {today.map((s) => (
              <div
                key={s._id}
                className="flex items-center justify-between px-6 py-5"
              >
                <div>
                  <p className="font-bold">{fmtTime(s.time)}</p>
                  <p className="text-sm text-mute">with {tutor?.name}</p>
                </div>
                {s.joinLink && (
                  <a
                    href={s.joinLink}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-violet !py-2"
                  >
                    <Video size={16} /> Join Class
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
        <section className="card overflow-hidden">
          <div className="card-head bg-gradient-to-r from-amber-500 to-orange-500">
            <h3 className="text-xl font-bold">Notice Board</h3>
            <Link
              href="/student/notices"
              className="text-sm font-semibold hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="divide-y divide-line">
            {notices.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-mute">
                No notices yet.
              </p>
            )}
            {notices.map((n) => (
              <div key={n._id} className="px-6 py-4">
                <p className="font-bold">{n.title}</p>
                <p className="mt-1 text-xs text-mute">{timeAgo(n.createdAt)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
