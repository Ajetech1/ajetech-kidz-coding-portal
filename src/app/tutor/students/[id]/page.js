import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { CalendarDays, BookOpen, ArrowRight } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { WEEKDAYS, fmtTime } from "@/lib/dates";
import User from "@/models/User";
import Report from "@/models/Report";
import AttendanceRecord from "@/models/AttendanceRecord";

const dash = (v) => (v === undefined || v === null || v === "" ? "N/A" : v);
const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        timeZone: "UTC",
      })
    : "N/A";

function Info({ label, value }) {
  return (
    <div>
      <p className="text-[13px] text-mute">{label}:</p>
      <p className="mt-0.5 text-[15px] font-semibold">{value}</p>
    </div>
  );
}

export default async function StudentDetail({ params }) {
  if (!mongoose.isValidObjectId(params.id)) notFound();
  const me = await getSessionUser();
  await connectDB();
  // A tutor can only open students assigned to them.
  const s = await User.findOne({
    _id: params.id,
    role: "student",
    tutor: me._id,
  }).lean();
  if (!s) notFound();

  const [reportCount, att] = await Promise.all([
    Report.countDocuments({ student: s._id }),
    AttendanceRecord.find({ student: s._id }).select("status").lean(),
  ]);
  const rate = att.length
    ? Math.round(
        (att.filter((a) => a.status !== "rejected").length / att.length) * 100,
      )
    : null;
  const slots = [...(s.classSlots || [])].sort(
    (a, b) => a.day - b.day || a.time.localeCompare(b.time),
  );

  return (
    <div className="mx-auto max-w-[1650px]">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">{s.name}</h1>
          <p className="mt-2 text-[15px] text-mute">
            Student ID: {s.studentId || `STU-${String(s._id).toUpperCase()}`}
          </p>
        </div>
        <Link
          href={`/tutor/reports/create?student=${s._id}`}
          className="rounded-xl bg-[#5b5bd6] px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-[#4f4fc4]"
        >
          Create Report
        </Link>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_520px]">
        <div className="space-y-6">
          <section className="card p-7">
            <h2 className="mb-6 text-2xl font-bold">Student Information</h2>
            <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
              <Info label="Email" value={dash(s.email)} />
              <Info
                label="Status"
                value={s.status === "active" ? "Active" : "Inactive"}
              />
              <Info label="Enrollment Date" value={fmtDate(s.enrollmentDate)} />
              <Info
                label="Attendance Rate"
                value={rate === null ? "N/A" : `${rate}%`}
              />
              <Info label="Starting Course" value={dash(s.startingCourse)} />
              <Info label="Current Course" value={dash(s.currentCourse)} />
              <Info label="Career Interest" value={dash(s.careerInterest)} />
              <Info
                label="Classes Per Week"
                value={dash(s.classesPerWeek ?? (slots.length || undefined))}
              />
            </div>
          </section>

          <section className="card p-7">
            <h2 className="mb-5 text-2xl font-bold">
              Class Schedule &amp; Links
            </h2>
            <p className="text-[15px] text-mute">
              Class Days &amp; Times{" "}
              <span className="text-xs font-semibold text-amber-400">
                (NG Time)
              </span>
              :
            </p>
            <div className="mt-4 space-y-5">
              {slots.length === 0 && (
                <p className="text-sm text-mute">
                  No class days set. The Director sets these on the
                  student&apos;s profile.
                </p>
              )}
              {slots.map((c, i) => (
                <p
                  key={i}
                  className="flex items-center gap-3 rounded-lg bg-panel2/40 px-3 py-3 font-semibold"
                >
                  <CalendarDays size={16} className="text-indigo-400" />
                  {WEEKDAYS[c.day]} At {fmtTime(c.time)}
                </p>
              ))}
            </div>
            <p className="mb-3 mt-7 text-[15px] text-mute">
              Google Classroom Link:
            </p>
            {s.classroomLink ? (
              <a
                href={s.classroomLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
              >
                <BookOpen size={16} /> View Classroom
              </a>
            ) : (
              <p className="text-sm text-mute">N/A</p>
            )}
          </section>

          <section className="card p-7">
            <h2 className="mb-6 text-2xl font-bold">Course Progression</h2>
            {s.startingCourse || s.currentCourse ? (
              <div className="flex flex-wrap items-center gap-4">
                <div className="rounded-xl border border-line bg-panel2/60 px-5 py-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-mute">
                    Starting
                  </p>
                  <p className="mt-1 font-semibold">{dash(s.startingCourse)}</p>
                </div>
                <ArrowRight className="text-mute" />
                <div className="rounded-xl border border-[#5b5bd6]/50 bg-[#5b5bd6]/10 px-5 py-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-400">
                    Current
                  </p>
                  <p className="mt-1 font-semibold">{dash(s.currentCourse)}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-mute">No course information yet.</p>
            )}
          </section>
        </div>

        <aside className="card p-7">
          <h2 className="mb-5 text-xl font-bold">Quick Stats</h2>
          <p className="text-sm text-mute">Total Reports</p>
          <p className="mb-5 mt-1 text-3xl font-extrabold">{reportCount}</p>
          <p className="text-sm text-mute">Attendance Records</p>
          <p className="mt-1 text-3xl font-extrabold">{att.length}</p>
        </aside>
      </div>
    </div>
  );
}
