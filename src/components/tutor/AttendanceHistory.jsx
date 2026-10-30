"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Users,
  UserPlus,
  CalendarDays,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { api } from "@/components/ui";
import { fmtTime, timeAgo } from "@/lib/dates";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const fmtDate = (d) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${MONTHS[m - 1]} ${String(day).padStart(2, "0")}, ${y}`;
};
const initials = (name = "") => {
  const p = name.trim().split(/\s+/);
  return (
    (p[0]?.[0] || "") + (p.length > 1 ? p[p.length - 1][0] : "")
  ).toUpperCase();
};
const STATUS = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

function pageList(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const arr = [...set]
    .filter((p) => p >= 1 && p <= pages)
    .sort((a, b) => a - b);
  const out = [];
  arr.forEach((p, i) => {
    if (i && p - arr[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

function Stat({ label, value, sub, color }) {
  return (
    <div className="card px-5 py-5">
      <p className="text-sm font-semibold">{label}</p>
      <p
        className={`mt-2 text-[28px] font-extrabold leading-none ${color || ""}`}
      >
        {value}
      </p>
      <p className="mt-3 text-xs text-mute">{sub}</p>
    </div>
  );
}

export default function AttendanceHistory({ currentMonth }) {
  const [tab, setTab] = useState("my");
  const [draft, setDraft] = useState({ month: currentMonth, status: "" });
  const [applied, setApplied] = useState({ month: currentMonth, status: "" });
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);

  const load = useCallback(async () => {
    const p = new URLSearchParams({
      tab,
      month: applied.month,
      status: applied.status,
      page: String(page),
    });
    try {
      setData(await api(`/api/attendance?${p}`));
    } catch {
      setData({
        records: [],
        total: 0,
        page: 1,
        pages: 1,
        stats: { total: 0, approved: 0, pending: 0, standIn: 0 },
      });
    }
  }, [tab, applied, page]);
  useEffect(() => {
    load();
  }, [load]);

  const s = data?.stats || { total: 0, approved: 0, pending: 0, standIn: 0 };
  const limit = 10;
  const from = data && data.total ? (data.page - 1) * limit + 1 : 0;
  const to = data ? Math.min(data.page * limit, data.total) : 0;

  const tabBtn = (id, Icon, label) => (
    <button
      onClick={() => {
        setTab(id);
        setPage(1);
      }}
      className={`flex flex-1 items-center justify-center gap-2 border-b-2 py-4 text-[15px] font-semibold transition ${tab === id ? "border-[#6d6fe0] bg-[#6d6fe0]/10 text-indigo-300" : "border-transparent text-fg/80 hover:bg-panel2/40"}`}
    >
      <Icon size={18} /> {label}
    </button>
  );

  return (
    <div className="mx-auto max-w-[1650px]">
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-extrabold leading-tight tracking-tight">
            Attendance History
          </h1>
          <p className="mt-1 text-[15px] text-mute">
            View and manage your submitted attendance records
          </p>
        </div>
        <Link
          href="/tutor/attendance/create"
          className="inline-flex items-center gap-2 rounded-xl bg-[#5b5bd6] px-6 py-3 text-[15px] font-semibold text-white transition hover:bg-[#4f4fc4]"
        >
          <Plus size={18} /> Submit Attendance
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="This Month" value={s.total} sub="Total submissions" />
        <Stat
          label="Approved"
          value={s.approved}
          sub="This month"
          color="text-emerald-500"
        />
        <Stat
          label="Pending"
          value={s.pending}
          sub="Awaiting approval"
          color="text-amber-500"
        />
        <Stat
          label="Stand-in"
          value={s.standIn}
          sub="This month"
          color="text-blue-500"
        />
      </div>

      <section className="card mt-6 overflow-hidden">
        <div className="flex border-b border-line">
          {tabBtn("my", Users, "My Students")}
          {tabBtn("standin", UserPlus, "Stand-in")}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setApplied(draft);
            setPage(1);
          }}
          className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-5 py-4"
        >
          <label className="text-sm font-semibold text-mute">Month:</label>
          <input
            type="month"
            required
            value={draft.month}
            onChange={(e) => setDraft({ ...draft, month: e.target.value })}
            className="input !w-[165px] !py-2"
          />
          <label className="text-sm font-semibold text-mute">Status:</label>
          <select
            value={draft.status}
            onChange={(e) => setDraft({ ...draft, status: e.target.value })}
            className="input !w-[130px] !py-2"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <button className="rounded-md bg-[#6d6fe0] px-5 py-2 text-sm font-semibold text-white hover:bg-[#5f61d4]">
            Filter
          </button>
          <button
            type="button"
            className="px-2 py-2 text-sm font-semibold text-mute hover:text-fg"
            onClick={() => {
              const d = { month: currentMonth, status: "" };
              setDraft(d);
              setApplied(d);
              setPage(1);
            }}
          >
            Reset
          </button>
        </form>

        <div className="divide-y divide-line/60">
          {data === null && (
            <p className="px-6 py-16 text-center text-sm text-mute">Loading…</p>
          )}
          {data && data.records.length === 0 && (
            <p className="px-6 py-16 text-center text-sm text-mute">
              No attendance records found.
            </p>
          )}
          {data?.records.map((r) => (
            // <div key={r._id} className="flex items-start justify-between gap-4 px-8 py-6">
            <Link
              key={r._id}
              href={`/tutor/attendance/${r._id}`}
              className="flex items-start justify-between gap-4 px-8 py-6 outline-none transition hover:bg-panel2/50 focus-visible:bg-panel2/50"
            >
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#7c7fe8] text-[15px] font-bold text-white">
                  {initials(r.student?.name)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[17px] font-bold">{r.student?.name}</p>
                    {r.joinedOnTime ? (
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                        Joined on time 👍
                      </span>
                    ) : (
                      <span className="rounded bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-400">
                        Joined late
                      </span>
                    )}
                    {r.markedLate && (
                      <span className="rounded bg-orange-500/15 px-2 py-0.5 text-xs font-semibold text-orange-400">
                        Submitted late
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-mute">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      {fmtDate(r.date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} />
                      {fmtTime(r.time)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} />
                      {r.durationMins} mins
                    </span>
                    {r.monthProgress && (
                      <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                        <CheckCircle2 size={14} />
                        {r.monthProgress.done}/{r.monthProgress.total} this
                        month
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-fg/85">{r.topic}</p>
                  {r.status === "rejected" && r.reviewNote && (
                    <p className="mt-1 text-xs text-red-400">
                      Rejected: {r.reviewNote}
                    </p>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p
                  className={`text-[13px] font-bold ${r.status === "rejected" ? "text-red-400" : ""}`}
                >
                  {STATUS[r.status]}
                </p>
                <p className="mt-3 text-[13px] text-mute">
                  {timeAgo(r.createdAt)}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {data && data.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4">
            <p className="text-sm text-mute">
              Showing {from}–{to} of {data.total}
            </p>
            <nav className="flex items-center gap-1.5" aria-label="Pagination">
              <button
                disabled={data.page <= 1}
                onClick={() => setPage(data.page - 1)}
                className="flex h-9 items-center gap-1 rounded-lg border border-line px-3 text-sm font-semibold text-mute hover:bg-panel2 hover:text-fg disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronLeft size={16} /> Previous
              </button>
              {pageList(data.page, data.pages).map((p, i) =>
                p === "…" ? (
                  <span key={`e${i}`} className="px-1.5 text-mute">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    aria-current={p === data.page ? "page" : undefined}
                    className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold ${p === data.page ? "bg-[#6d6fe0] text-white" : "border border-line text-mute hover:bg-panel2 hover:text-fg"}`}
                  >
                    {p}
                  </button>
                ),
              )}
              <button
                disabled={data.page >= data.pages}
                onClick={() => setPage(data.page + 1)}
                className="flex h-9 items-center gap-1 rounded-lg border border-line px-3 text-sm font-semibold text-mute hover:bg-panel2 hover:text-fg disabled:opacity-40 disabled:hover:bg-transparent"
              >
                Next <ChevronRight size={16} />
              </button>
            </nav>
          </div>
        )}
      </section>
    </div>
  );
}
