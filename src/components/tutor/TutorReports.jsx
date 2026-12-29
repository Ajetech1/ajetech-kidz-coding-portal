"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  CornerUpLeft,
  Eye,
  FileText,
  Pencil,
  Plus,
  Upload,
} from "lucide-react";
import { Modal } from "@/components/ui";
import { monthLabel, timeAgo } from "@/lib/dates";
import { MONTH_NAMES, normalizeReportStatus } from "@/lib/reports";
import { ReportBadge } from "@/components/reports/ReportBits";

function pageHref(filters, page) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v) sp.set(k, v);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return `/tutor/reports${qs ? `?${qs}` : ""}`;
}

export default function TutorReports({
  students,
  reports,
  stats,
  filters,
  page,
  pageSize,
  total,
}) {
  const router = useRouter();
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importErr, setImportErr] = useState("");

  const hasFilters = Object.values(filters).some(Boolean);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2];

  const statCards = [
    { label: "Total", value: stats.total, icon: FileText, tone: "bg-indigo-100 text-indigo-600", num: "" },
    { label: "Drafts", value: stats.drafts, icon: Pencil, tone: "bg-amber-100 text-amber-600", num: "text-amber-500" },
    { label: "Pending", value: stats.pending, icon: Clock, tone: "bg-blue-100 text-blue-600", num: "text-blue-500" },
    { label: "Approved", value: stats.approved, icon: CheckCircle2, tone: "bg-emerald-100 text-emerald-600", num: "text-emerald-500" },
    { label: "Returned", value: stats.returned, icon: CornerUpLeft, tone: "bg-red-100 text-red-600", num: "text-red-500" },
  ];

  function importArtifact() {
    setImportErr("");
    try {
      const data = JSON.parse(importText);
      sessionStorage.setItem("report-import", JSON.stringify(data));
      router.push("/tutor/reports/create?import=1");
    } catch {
      setImportErr("That doesn't look like valid JSON. Check the artifact contents and try again.");
    }
  }

  function onImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then(setImportText).catch(() => setImportErr("Could not read that file."));
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">My Reports</h1>
          <p className="mt-1 text-[15px] text-mute">Manage student progress reports</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => setImportOpen(true)}>
            <Upload size={16} /> Import from Artifact
          </button>
          <Link href="/tutor/reports/create" className="btn-violet">
            <Plus size={16} /> Create Report
          </Link>
        </div>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map(({ label, value, icon: Icon, tone, num }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon size={22} />
            </div>
            <div>
              <p className={`text-3xl font-extrabold leading-none ${num}`}>{value}</p>
              <p className="mt-1 text-sm text-mute">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <form method="get" action="/tutor/reports" className="card mb-5 p-5">
        <div className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <div>
            <label className="label" htmlFor="f-student">Student</label>
            <select id="f-student" name="student_id" className="input" defaultValue={filters.student_id}>
              <option value="">All Students</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="f-month">Month</label>
            <select id="f-month" name="month" className="input" defaultValue={filters.month}>
              <option value="">All Months</option>
              {MONTH_NAMES.map((name, i) => (
                <option key={name} value={i + 1}>{name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="f-year">Year</label>
            <select id="f-year" name="year" className="input" defaultValue={filters.year}>
              <option value="">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="f-status">Status</label>
            <select id="f-status" name="status" className="input" defaultValue={filters.status}>
              <option value="">All Statuses</option>
              <option value="todo">To do (draft or returned)</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="approved_admin">Approved (Manager)</option>
              <option value="approved">Approved (Director)</option>
              <option value="returned">Returned</option>
            </select>
          </div>
          <button type="submit" className="btn bg-[#7b7bf0] text-white hover:bg-[#6a6ae0]">
            Filter
          </button>
        </div>
        {hasFilters && (
          <div className="mt-3 text-right">
            <Link href="/tutor/reports" className="text-sm font-semibold text-brand hover:underline">
              Reset
            </Link>
          </div>
        )}
      </form>

      {reports.length === 0 ? (
        <div className="card">
          <div className="px-6 py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-panel2 text-mute">
              <FileText size={26} />
            </div>
            <p className="text-lg font-bold">No reports found</p>
            <p className="mt-1 text-sm text-mute">
              Try adjusting your filters or create a new report.
            </p>
            <Link href="/tutor/reports/create" className="btn-violet mt-5">
              <Plus size={16} /> Create Report
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((r) => {
            const status = normalizeReportStatus(r.status);
            const skills =
              (r.skillsMastered?.length || 0) + (r.newSkillsIntroduced?.length || 0);
            return (
              <article key={r._id} className="card flex items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/tutor/reports/${r._id}`}
                      className="text-[17px] font-bold hover:underline"
                    >
                      {r.student?.name || "Student"} - {monthLabel(r.month)}
                    </Link>
                    <ReportBadge status={r.status} />
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-mute">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen size={14} /> {r.coursesCovered?.length || 0} course
                      {(r.coursesCovered?.length || 0) === 1 ? "" : "s"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 size={14} /> {skills} skills
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={14} /> {timeAgo(r.submittedAt || r.createdAt)}
                    </span>
                  </p>
                  {(r.overallComments || r.progress) && (
                    <p className="mt-1.5 truncate text-sm text-mute">
                      {r.overallComments || r.progress}
                    </p>
                  )}
                  {status === "returned" && r.reviewerNote && (
                    <p className="mt-1.5 text-sm text-red-500">
                      Returned: {r.reviewerNote}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {(status === "draft" || status === "returned") && (
                    <Link
                      href={`/tutor/reports/create?student=${r.student?._id || r.student}&month=${r.month}`}
                      className="btn-ghost !px-3 !py-1.5"
                    >
                      <Pencil size={15} /> Edit
                    </Link>
                  )}
                  <Link
                    href={`/tutor/reports/${r._id}`}
                    className="rounded-lg p-2 text-mute hover:bg-panel2 hover:text-fg"
                    aria-label="View report"
                    title="View"
                  >
                    <Eye size={20} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {total > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-mute">
            Showing {from} to {to} of {total} results
          </p>
          <nav className="flex items-center gap-1.5">
            {page > 1 ? (
              <Link className="btn-ghost !px-3 !py-1.5" href={pageHref(filters, page - 1)}>
                « Previous
              </Link>
            ) : (
              <span className="btn-ghost pointer-events-none !px-3 !py-1.5 opacity-50">
                « Previous
              </span>
            )}
            {Array.from({ length: pageCount }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === pageCount || Math.abs(p - page) <= 2)
              .map((p) => (
                <Link
                  key={p}
                  href={pageHref(filters, p)}
                  className={
                    p === page
                      ? "btn-violet !px-3 !py-1.5"
                      : "btn-ghost !px-3 !py-1.5"
                  }
                >
                  {p}
                </Link>
              ))}
            {page < pageCount ? (
              <Link className="btn-ghost !px-3 !py-1.5" href={pageHref(filters, page + 1)}>
                Next »
              </Link>
            ) : (
              <span className="btn-ghost pointer-events-none !px-3 !py-1.5 opacity-50">
                Next »
              </span>
            )}
          </nav>
        </div>
      )}

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        wide
        title="Import Report from Artifact"
      >
        <div className="space-y-4">
          <p className="text-sm text-mute">
            Upload an artifact JSON file (or paste its contents) to pre-fill a
            new report. You can review and edit everything before saving.
          </p>
          <div>
            <label className="label" htmlFor="import-file">Artifact file (.json)</label>
            <input
              id="import-file"
              type="file"
              accept=".json,application/json"
              className="input"
              onChange={onImportFile}
            />
          </div>
          <div>
            <label className="label" htmlFor="import-json">…or paste JSON</label>
            <textarea
              id="import-json"
              rows={6}
              className="input font-mono text-xs"
              placeholder={'{ "student": "...", "month": "...", ... }'}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />
          </div>
          {importErr && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
              {importErr}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={() => setImportOpen(false)}>
              Cancel
            </button>
            <button className="btn-violet" onClick={importArtifact}>
              Import &amp; Continue
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
