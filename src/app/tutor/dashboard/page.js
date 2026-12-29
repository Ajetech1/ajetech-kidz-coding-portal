import Link from "next/link";
import { Users, FileText, PencilLine, CalendarDays, Clock3 } from "lucide-react";
import { getSessionUser, serialize } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { longDate, monthKey, monthLabel, nowLagos, timeAgo, ymd } from "@/lib/dates";
import User from "@/models/User";
import Report from "@/models/Report";
import Notice from "@/models/Notice";
import Schedule from "@/models/Schedule";
import { StatCard } from "@/components/ui";
import TodayClasses from "@/components/tutor/TodayClasses";
import TodoList from "@/components/tutor/TodoList";

export default async function TutorDashboard() {
  const me = await getSessionUser();
  await connectDB();
  const now = nowLagos();
  const mk = monthKey(now);

  const [students, reports, notices, todayCount] = await Promise.all([
    User.find({ tutor: me._id, role: "student", status: "active" }).select("name").lean(),
    Report.find({ tutor: me._id }).populate("student", "name").sort({ updatedAt: -1 }).lean(),
    Notice.find({ audience: "tutor" }).sort({ createdAt: -1 }).limit(6).lean(),
    Schedule.countDocuments({ tutor: me._id, dayOfWeek: now.getDay() }),
  ]);
  const thisMonth = reports.filter((r) => r.month === mk);
  const done = thisMonth.filter((r) => ["pending", "submitted", "approved_admin", "approved"].includes(r.status));
  const pending = thisMonth.filter((r) => ["pending", "submitted", "returned"].includes(r.status));
  const needReport = students.length - done.length;

  const auto = [];
  if (needReport > 0) auto.push({ title: "Submit Monthly Reports", sub: `${needReport} student${needReport > 1 ? "s" : ""} need ${monthLabel(mk).split(" ")[0]} report`, href: "/tutor/reports", icon: "file" });
  if (todayCount > 0) auto.push({ title: "Classes Today", sub: `${todayCount} class${todayCount > 1 ? "es" : ""} scheduled`, href: "/tutor/schedule", icon: "video" });

  return (
    <div className="mx-auto max-w-[1650px]">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-[32px] font-extrabold tracking-tight">Welcome back, {me.name.split(" ")[0]}!</h1>
          <p className="mt-1 text-[15px] text-mute">Here&apos;s your teaching overview for {longDate(now)}</p>
        </div>
        <p className="hidden items-center gap-2 text-[13px] text-mute sm:flex">
          <Clock3 size={15} /> Last updated: {now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My Students" value={students.length} sub="Active students" icon={Users} tone="violet" />
        <StatCard label="Reports This Month" value={done.length} sub={monthLabel(mk)} icon={FileText} tone="soft" />
        <StatCard label="Pending Reports" value={pending.length} sub="Pending / Returned" icon={PencilLine} tone="violet" />
        <StatCard label="Today's Classes" value={todayCount} sub={now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} icon={CalendarDays} tone="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <TodayClasses initialDate={ymd(now)} />
        <TodoList auto={auto} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="card-head bg-gradient-to-r from-amber-500 to-orange-500">
            <h3 className="flex items-center gap-3 text-xl font-bold"><BellIcon /> Notice Board</h3>
            <Link href="/tutor/notices" className="text-sm font-semibold hover:underline">View all →</Link>
          </div>
          <div className="scroll-thin max-h-[300px] divide-y divide-line overflow-y-auto">
            {notices.length === 0 && <p className="px-6 py-10 text-center text-sm text-mute">No notices yet.</p>}
            {notices.map((n) => {
              const unread = !(n.readBy || []).some((id) => String(id) === String(me._id));
              return (
                <Link key={n._id} href="/tutor/notices" className="block px-6 py-5 hover:bg-panel2/50">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${unread ? (n.priority === "high" ? "bg-red-500" : "bg-blue-500") : "bg-transparent"}`} />
                    {n.priority === "high" && <span className="badge bg-red-500/15 text-red-400">High</span>}
                    <p className="font-bold">{n.title}</p>
                  </div>
                  <p className="mt-1.5 line-clamp-1 pl-4 text-sm text-mute">{n.body}</p>
                  <p className="mt-1.5 pl-4 text-xs text-mute">{timeAgo(n.createdAt)}</p>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="card-head bg-gradient-to-r from-[#7a88f0] to-[#93b4f8]">
            <h3 className="flex items-center gap-3 text-xl font-bold"><FileText size={22} /> Recent Reports</h3>
            <Link href="/tutor/reports" className="text-sm font-semibold hover:underline">View all →</Link>
          </div>
          <div className="scroll-thin max-h-[300px] divide-y divide-line overflow-y-auto">
            {reports.length === 0 && <p className="px-6 py-10 text-center text-sm text-mute">No reports yet.</p>}
            {reports.slice(0, 8).map((r) => (
              <div key={r._id} className="flex items-start justify-between px-6 py-5">
                <div>
                  <p className="font-bold">{r.student?.name} - {monthLabel(r.month)}</p>
                  <p className="mt-1 text-sm text-mute">{r.student?.name}</p>
                  <p className="mt-1 text-xs text-mute">{timeAgo(r.updatedAt)}</p>
                </div>
                <StatusMark status={r.status} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function BellIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>;
}
function StatusMark({ status }) {
  const map = { approved: ["✓ Approved (Director)", "text-emerald-400"], approved_admin: ["✓ Approved (Manager)", "text-emerald-400"], pending: ["Pending", "text-amber-400"], submitted: ["Pending", "text-amber-400"], draft: ["Draft", "text-slate-400"], returned: ["Returned", "text-amber-400"] };
  const [t, c] = map[status] || map.draft;
  return <span className={`text-sm font-semibold ${c}`}>{t}</span>;
}
