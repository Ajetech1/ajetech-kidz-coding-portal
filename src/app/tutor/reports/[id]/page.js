import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, CheckCircle2, Pencil } from "lucide-react";
import { getSessionUser, serialize } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { monthLabel } from "@/lib/dates";
import { normalizeReportStatus } from "@/lib/reports";
import Report from "@/models/Report";
import { ReportBadge } from "@/components/reports/ReportBits";
import PrintButtons from "@/components/reports/PrintButtons";

function fmtDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function Card({ title, children }) {
  return (
    <section className="card p-6">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Chips({ items, tone, icon: Icon }) {
  if (!items?.length) return <p className="text-sm text-mute">—</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium ${tone}`}
        >
          <Icon size={14} /> {item}
        </span>
      ))}
    </div>
  );
}

// /tutor/reports/[id] — "View Report", matching the Kidz Tech portal.
export default async function Page({ params }) {
  const me = await getSessionUser();
  await connectDB();
  const report = await Report.findOne({ _id: params.id, tutor: me._id })
    .populate("student", "name")
    .populate("tutor", "name")
    .populate("reviewedBy", "name role")
    .lean()
    .catch(() => null);
  if (!report) notFound();

  const r = serialize(report);
  const status = normalizeReportStatus(r.status);
  const editable = status === "draft" || status === "returned";
  const assessment = [
    ["Areas for Improvement", r.areasForImprovement || r.improvements],
    ["Next Month Goals", r.nextMonthGoals],
    ["Assignments Given", r.assignmentsGiven],
    ["Overall Comments", r.overallComments || r.progress],
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <p className="mb-3 text-sm text-mute">
        <Link href="/tutor/reports" className="hover:underline">
          Reports
        </Link>{" "}
        <span aria-hidden="true">›</span>{" "}
        <span className="font-semibold text-fg">View</span>
      </p>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex flex-wrap items-center gap-3 text-3xl font-extrabold tracking-tight">
            {r.student?.name} - {monthLabel(r.month)}
            <ReportBadge status={r.status} />
          </h1>
          <p className="mt-1 text-[15px] text-mute">
            Report for {monthLabel(r.month)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/tutor/reports" className="btn-ghost">
            <ArrowLeft size={16} /> Back to Reports
          </Link>
          {editable && (
            <Link
              href={`/tutor/reports/create?student=${r.student?._id || r.student}&month=${r.month}`}
              className="btn-ghost"
            >
              <Pencil size={16} /> Edit Report
            </Link>
          )}
          <PrintButtons />
        </div>
      </div>

      {status === "returned" && r.reviewerNote && (
        <p className="mb-5 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-500">
          Sent back for modification: {r.reviewerNote}
        </p>
      )}

      <div className="space-y-5">
        <Card title="Report Details">
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Student", r.student?.name],
              ["Tutor", r.tutor?.name],
              ["Month/Year", monthLabel(r.month)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-semibold uppercase tracking-wide text-mute">
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-medium">{value || "—"}</dd>
              </div>
            ))}
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-mute">
                Status
              </dt>
              <dd className="mt-1">
                <ReportBadge status={r.status} />
              </dd>
            </div>
            {[
              ["Created", fmtDateTime(r.createdAt)],
              ["Submitted", fmtDateTime(r.submittedAt)],
              ["Reviewed", fmtDateTime(r.reviewedAt)],
              ["Last Updated", fmtDateTime(r.updatedAt)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-semibold uppercase tracking-wide text-mute">
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          {r.reviewedBy?.name && (
            <p className="mt-4 text-sm text-mute">
              Reviewed by {r.reviewedBy.name}
            </p>
          )}
        </Card>

        <Card title="Courses Covered">
          <Chips
            items={r.coursesCovered?.length ? r.coursesCovered : r.topics ? [r.topics] : []}
            tone="bg-indigo-100 text-indigo-700"
            icon={BookOpen}
          />
        </Card>

        <Card title="Skills Mastered">
          <Chips
            items={r.skillsMastered}
            tone="bg-emerald-100 text-emerald-700"
            icon={CheckCircle2}
          />
        </Card>

        <Card title="New Skills Introduced">
          <Chips
            items={r.newSkillsIntroduced}
            tone="bg-cyan-100 text-cyan-700"
            icon={CheckCircle2}
          />
        </Card>

        <Card title="Projects Completed">
          {r.projects?.length ? (
            <ul className="space-y-3">
              {r.projects.map((p, i) => (
                <li key={i}>
                  <p className="font-semibold">{p.title || "Untitled project"}</p>
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-brand hover:underline"
                    >
                      {p.link}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-mute">No projects added.</p>
          )}
        </Card>

        <Card title="Assessment">
          <div className="space-y-5">
            {assessment.map(([label, value]) => (
              <div key={label}>
                <h3 className="font-bold">{label}</h3>
                <p className="mt-1 whitespace-pre-line text-sm">
                  {value || "—"}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <Link href="/tutor/reports" className="btn-ghost">
          <ArrowLeft size={16} /> Back to Reports
        </Link>
      </div>
    </div>
  );
}
