import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Plus,
  XCircle,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { dowOf } from "@/lib/attendance";
import { COURSES } from "@/lib/courses";
import { WEEKDAYS, fmtTime } from "@/lib/dates";
import AttendanceRecord from "@/models/AttendanceRecord";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const longDate = (d) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${MONTHS[m - 1]} ${day}, ${y}`;
};
// "Oct 28, 2026 9:03 PM" in Lagos time
function stamp(d) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Lagos",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    })
      .formatToParts(new Date(d))
      .map((x) => [x.type, x.value]),
  );
  return `${p.month} ${p.day}, ${p.year} ${p.hour}:${p.minute} ${p.dayPeriod}`;
}
const initials = (name = "") => {
  const p = name.trim().split(/\s+/);
  return (
    (p[0]?.[0] || "") + (p.length > 1 ? p[p.length - 1][0] : "")
  ).toUpperCase();
};

const BANNER = {
  approved: {
    Icon: CheckCircle2,
    box: "border-emerald-500/40 bg-emerald-500/10",
    icon: "border-emerald-500/60 text-emerald-400",
    title: "text-emerald-400",
    sub: "text-emerald-300",
    text: "This attendance has been approved",
  },
  pending: {
    Icon: Clock,
    box: "border-amber-500/40 bg-amber-500/10",
    icon: "border-amber-500/60 text-amber-400",
    title: "text-amber-400",
    sub: "text-amber-300",
    text: "This attendance is awaiting approval from an Admin",
  },
  rejected: {
    Icon: XCircle,
    box: "border-red-500/40 bg-red-500/10",
    icon: "border-red-500/60 text-red-400",
    title: "text-red-400",
    sub: "text-red-300",
    text: "This attendance was rejected",
  },
};
const LABEL = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
};

function Label({ children }) {
  return <p className="text-[13px] font-semibold text-mute">{children}</p>;
}

export default async function AttendanceDetails({ params }) {
  if (!mongoose.isValidObjectId(params.id)) notFound();
  const me = await getSessionUser();
  await connectDB();
  // A tutor can only open records they submitted.
  const r = await AttendanceRecord.findOne({ _id: params.id, tutor: me._id })
    .populate("student", "name")
    .populate("reviewedBy", "name")
    .lean();
  if (!r) notFound();

  const b = BANNER[r.status];
  const courses = (r.courses || []).map(
    (c) => COURSES.find((x) => x.code === c) || { code: c, name: "" },
  );
  const reviewed = r.status !== "pending";
  const edited = new Date(r.updatedAt) - new Date(r.createdAt) > 60000;

  return (
    <div className="mx-auto max-w-[1650px]">
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-extrabold leading-tight tracking-tight">
            Attendance Details
          </h1>
          <p className="mt-1 text-[15px] text-mute">
            View attendance record information
          </p>
        </div>
        <Link
          href="/tutor/attendance"
          className="flex items-center gap-2 pt-3 text-[15px] text-mute hover:text-fg"
        >
          <ArrowLeft size={18} /> Back to History
        </Link>
      </div>

      <div
        className={`mb-6 flex items-center gap-4 rounded-xl border px-6 py-5 ${b.box}`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${b.icon}`}
        >
          <b.Icon size={20} />
        </div>
        <div>
          <p className={`font-bold ${b.title}`}>{LABEL[r.status]}</p>
          <p className={`text-sm ${b.sub}`}>
            {r.status === "rejected" && r.reviewNote ? r.reviewNote : b.text}
          </p>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_520px]">
        <section className="card overflow-hidden">
          <div className="flex items-center gap-3 bg-gradient-to-r from-[#5b57c8] to-[#7a7de8] px-6 py-4 text-white">
            <ClipboardCheck size={20} />
            <h2 className="text-lg font-bold">Class Information</h2>
          </div>

          <div className="space-y-7 p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#7c7fe8] text-lg font-bold text-white">
                {initials(r.student?.name)}
              </div>
              <div>
                <p className="text-lg font-bold">{r.student?.name}</p>
                <p className="text-sm text-mute">
                  {r.standIn ? "Stand-in student" : "Your student"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span className="text-mute">Class transcript:</span>
              {r.transcriptUrl ? (
                <a
                  href={r.transcriptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-fg/90 px-3 py-0.5 text-xs font-semibold text-indigo-300 hover:bg-panel2"
                >
                  <BookOpen size={12} /> Transcript
                </a>
              ) : (
                <span className="text-mute">Not available</span>
              )}
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <Label>Class Date</Label>
                <p className="mt-2 text-lg font-bold">{longDate(r.date)}</p>
                <p className="mt-1 text-sm text-mute">
                  {WEEKDAYS[dowOf(r.date)]}
                </p>
              </div>
              <div>
                <Label>Class Time</Label>
                <p className="mt-2 text-lg font-bold">{fmtTime(r.time)}</p>
              </div>
              <div>
                <Label>Duration</Label>
                <p className="mt-2 text-lg font-bold">
                  {r.durationMins} minutes
                </p>
              </div>
            </div>

            <div>
              <Label>Course(s) Covered</Label>
              <div className="mt-3 flex flex-wrap gap-2">
                {courses.map((c) => (
                  <span
                    key={c.code}
                    className="inline-flex items-center gap-2 rounded-md bg-[#5b5bd6]/20 px-3 py-2 text-[13px] font-semibold text-indigo-300"
                  >
                    <BookOpen size={14} /> {c.code}
                    {c.name ? ` - ${c.name}` : ""}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <Label>Topic/Lesson Details</Label>
              <p className="mt-2 text-[15px]">{r.topic}</p>
            </div>

            <div>
              <Label>Notes</Label>
              <p className="mt-3 whitespace-pre-line rounded-lg bg-panel2/40 px-4 py-4 text-[15px]">
                {r.notes}
              </p>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <section className="card overflow-hidden">
            <h3 className="border-b border-line px-6 py-4 font-bold">
              Status Details
            </h3>
            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs font-semibold text-mute">
                  Current Status
                </p>
                <p className="mt-1.5 pl-3 text-sm font-semibold">
                  {LABEL[r.status]}
                </p>
              </div>
              {reviewed && (
                <div>
                  <p className="text-xs font-semibold text-mute">
                    {r.status === "approved" ? "Approved By" : "Rejected By"}
                  </p>
                  <p className="mt-1.5 text-[17px] font-semibold">
                    {r.reviewedBy?.name || "Admin"}
                  </p>
                  {r.reviewedAt && (
                    <p className="mt-1 text-xs text-mute">
                      {stamp(r.reviewedAt)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>

          <section className="card overflow-hidden">
            <h3 className="border-b border-line px-6 py-4 font-bold">
              Timeline
            </h3>
            <ol className="space-y-5 p-6">
              <TimelineItem
                dot="bg-indigo-400"
                title="Submitted"
                at={stamp(r.createdAt)}
              />
              {(edited || reviewed) && (
                <TimelineItem
                  dot="bg-slate-400"
                  title="Last Updated"
                  at={stamp(r.updatedAt)}
                />
              )}
              {reviewed && r.reviewedAt && (
                <TimelineItem
                  dot={
                    r.status === "approved" ? "bg-emerald-500" : "bg-red-500"
                  }
                  title={LABEL[r.status]}
                  at={stamp(r.reviewedAt)}
                />
              )}
            </ol>
          </section>
        </aside>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Link
          href="/tutor/attendance"
          className="flex items-center gap-2 px-4 py-3 text-[15px] text-mute hover:text-fg"
        >
          <ArrowLeft size={18} /> Back to History
        </Link>
        <Link
          href="/tutor/attendance/create"
          className="inline-flex items-center gap-2 rounded-xl bg-[#5b5bd6] px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-[#4f4fc4]"
        >
          <Plus size={18} /> Submit Another
        </Link>
      </div>
    </div>
  );
}

function TimelineItem({ dot, title, at }) {
  return (
    <li className="flex items-start gap-3">
      <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} />
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-mute">{at}</p>
      </div>
    </li>
  );
}
