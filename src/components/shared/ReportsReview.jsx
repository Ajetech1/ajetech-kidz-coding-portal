"use client";
import { useCallback, useEffect, useState } from "react";
import { BookOpen, CheckCircle2, Clock, Eye } from "lucide-react";
import { api, Empty, Modal, PageHeader } from "@/components/ui";
import { monthLabel, timeAgo } from "@/lib/dates";
import { isPendingReview, normalizeReportStatus } from "@/lib/reports";
import { ReportBadge, ReportDetails } from "@/components/reports/ReportBits";

// Shared Director/Admin review queue. A pending report can be approved
// (Admin -> "Approved (Manager)", Director -> "Approved (Director)")
// or sent back to the tutor for modification with a note.
export default function ReportsReview() {
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState(null);
  const [view, setView] = useState(null);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [acting, setActing] = useState(false);

  const load = useCallback(
    () =>
      api(`/api/reports${status ? `?status=${status}` : ""}`)
        .then((r) => setItems(r.reports))
        .catch(() => setItems([])),
    [status]
  );
  useEffect(() => {
    setItems(null);
    load();
  }, [load]);

  async function act(action) {
    setErr("");
    setActing(true);
    try {
      await api(`/api/reports/${view._id}`, {
        method: "PATCH",
        body: { action, note },
      });
      setView(null);
      setNote("");
      load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setActing(false);
    }
  }

  const reviewable = (r) =>
    isPendingReview(r.status) || r.status === "approved_admin";

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Reports"
        subtitle="Review reports submitted by tutors — approve them or send them back for modification"
      >
        <select
          className="input !w-56"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="pending">Pending review</option>
          <option value="approved_admin">Approved (Manager)</option>
          <option value="approved">Approved (Director)</option>
          <option value="returned">Returned</option>
          <option value="">All reports</option>
        </select>
      </PageHeader>

      {items === null && (
        <div className="card">
          <Empty>Loading…</Empty>
        </div>
      )}
      {items?.length === 0 && (
        <div className="card">
          <Empty>No reports here.</Empty>
        </div>
      )}
      <div className="space-y-4">
        {items?.map((r) => {
          const skills =
            (r.skillsMastered?.length || 0) +
            (r.newSkillsIntroduced?.length || 0);
          return (
            <article key={r._id} className="card flex items-center gap-4 p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    className="text-left text-[17px] font-bold hover:underline"
                    onClick={() => {
                      setView(r);
                      setNote("");
                      setErr("");
                    }}
                  >
                    {r.student?.name} - {monthLabel(r.month)}
                  </button>
                  <ReportBadge status={r.status} />
                </div>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-mute">
                  <span>Tutor: {r.tutor?.name}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen size={14} /> {r.coursesCovered?.length || 0} courses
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
              </div>
              <button
                className="shrink-0 rounded-lg p-2 text-mute hover:bg-panel2 hover:text-fg"
                aria-label="View report"
                title="View"
                onClick={() => {
                  setView(r);
                  setNote("");
                  setErr("");
                }}
              >
                <Eye size={20} />
              </button>
            </article>
          );
        })}
      </div>

      <Modal
        open={!!view}
        onClose={() => setView(null)}
        wide
        title={view ? `${view.student?.name} - ${monthLabel(view.month)}` : ""}
      >
        {view && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <ReportBadge status={view.status} />
              <span className="text-xs text-mute">Tutor: {view.tutor?.name}</span>
            </div>
            <ReportDetails report={view} />
            {view.reviewerNote && normalizeReportStatus(view.status) === "returned" && (
              <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-500">
                Sent back for modification: {view.reviewerNote}
              </p>
            )}

            {reviewable(view) && (
              <>
                <textarea
                  className="input"
                  rows={3}
                  placeholder="Note to tutor (required when sending back for modification)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                {err && (
                  <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-500">
                    {err}
                  </p>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    className="btn-danger"
                    disabled={acting || !note.trim()}
                    onClick={() => act("return")}
                  >
                    Send back for modification
                  </button>
                  <button
                    className="btn-violet"
                    disabled={acting}
                    onClick={() => act("approve")}
                  >
                    Approve
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
