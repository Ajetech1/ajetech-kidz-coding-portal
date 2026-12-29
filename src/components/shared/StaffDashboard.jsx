import Link from "next/link";
import { GraduationCap, BookOpen, UserX, FileText, CalendarDays, Plus } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { longDate, nowLagos, timeAgo } from "@/lib/dates";
import User from "@/models/User";
import Report from "@/models/Report";
import Schedule from "@/models/Schedule";
import Notice from "@/models/Notice";
import { StatCard } from "@/components/ui";

export default async function StaffDashboard({ role }) {
  const me = await getSessionUser();
  await connectDB();
  const now = nowLagos();
  const [students, tutors, unassigned, pending, today, notices, tutorsList] = await Promise.all([
    User.countDocuments({ role: "student", status: "active" }),
    User.countDocuments({ role: "tutor", status: "active" }),
    User.countDocuments({ role: "student", status: "active", tutor: null }),
    Report.countDocuments({ status: { $in: ["pending", "submitted"] } }),
    Schedule.countDocuments({ dayOfWeek: now.getDay() }),
    Notice.find(role === "director" ? {} : { audience: "admin" }).sort({ createdAt: -1 }).limit(5).lean(),
    User.find({ role: "tutor", status: "active" }).select("name").lean(),
  ]);
  const loads = await User.aggregate([{ $match: { role: "student", tutor: { $ne: null } } }, { $group: { _id: "$tutor", n: { $sum: 1 } } }]);
  const loadMap = Object.fromEntries(loads.map((l) => [String(l._id), l.n]));
  const base = `/${role}`;

  return (
    <div className="mx-auto max-w-[1650px]">
      <div className="mb-6">
        <h1 className="text-[32px] font-extrabold tracking-tight">Welcome back, {me.name.split(" ")[0]}!</h1>
        <p className="mt-1 text-[15px] text-mute">Here&apos;s the club overview for {longDate(now)}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Active Students" value={students} sub="Enrolled" icon={GraduationCap} tone="violet" />
        <StatCard label="Active Tutors" value={tutors} sub="Teaching" icon={BookOpen} tone="soft" />
        <StatCard label="Unassigned" value={unassigned} sub="Students without a tutor" icon={UserX} tone="amber" />
        <StatCard label="Reports to Review" value={pending} sub="Submitted by tutors" icon={FileText} tone="blue" />
        <StatCard label="Today's Classes" value={today} sub="Across all tutors" icon={CalendarDays} tone="green" />
      </div>

      {role === "director" && (
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/director/students" className="btn-violet"><Plus size={16} /> Add student</Link>
          <Link href="/director/tutors" className="btn-ghost"><Plus size={16} /> Add tutor</Link>
          <Link href="/director/assignments" className="btn-ghost">Assign students</Link>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="card-head bg-gradient-to-r from-[#5b5bd6] to-[#7a85ee]"><h3 className="text-xl font-bold">Tutor workload</h3><Link href={`${base}/tutors`} className="text-sm font-semibold hover:underline">View all →</Link></div>
          <div className="divide-y divide-line">
            {tutorsList.length === 0 && <p className="px-6 py-10 text-center text-sm text-mute">No tutors yet.</p>}
            {tutorsList.map((t) => <div key={t._id} className="flex items-center justify-between px-6 py-4"><p className="font-semibold">{t.name}</p><span className="badge bg-[#5b5bd6]/20 text-indigo-300">{loadMap[String(t._id)] || 0} students</span></div>)}
          </div>
        </section>
        <section className="card overflow-hidden">
          <div className="card-head bg-gradient-to-r from-amber-500 to-orange-500"><h3 className="text-xl font-bold">Recent notices</h3><Link href={`${base}/notices`} className="text-sm font-semibold hover:underline">View all →</Link></div>
          <div className="divide-y divide-line">
            {notices.length === 0 && <p className="px-6 py-10 text-center text-sm text-mute">No notices yet.</p>}
            {notices.map((n) => <div key={n._id} className="px-6 py-4"><p className="font-bold">{n.title}</p><p className="mt-1 text-xs text-mute">{timeAgo(n.createdAt)}</p></div>)}
          </div>
        </section>
      </div>
    </div>
  );
}
