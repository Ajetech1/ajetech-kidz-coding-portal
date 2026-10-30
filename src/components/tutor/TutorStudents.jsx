"use client";
import { useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Home, ChevronRight } from "lucide-react";
import { Empty } from "@/components/ui";

// "Michael C Okoro" -> "MO", "Uche Igboanuze" -> "UI"
const initials = (name = "") => {
  const p = name.trim().split(/\s+/);
  return (
    (p[0]?.[0] || "") + (p.length > 1 ? p[p.length - 1][0] : "")
  ).toUpperCase();
};

export default function TutorStudents({ students }) {
  const sp = useSearchParams();
  const q = (sp.get("q") || "").toLowerCase(); // set by the top-bar search
  const rows = useMemo(
    () =>
      students.filter((s) =>
        `${s.name} ${s.email} ${s.studentId || ""}`.toLowerCase().includes(q),
      ),
    [students, q],
  );

  return (
    <div className="mx-auto max-w-[1650px]">
      <nav
        className="mb-5 flex items-center gap-2 text-sm"
        aria-label="Breadcrumb"
      >
        <Link
          href="/tutor/dashboard"
          className="text-mute hover:text-fg"
          aria-label="Dashboard"
        >
          <Home size={16} />
        </Link>
        <ChevronRight size={14} className="text-mute" />
        <span className="font-semibold">My Students</span>
      </nav>

      <h1 className="text-[40px] font-extrabold leading-tight tracking-tight">
        My Students
      </h1>
      <p className="mb-8 mt-1 text-[15px] text-mute">
        View and manage your assigned students
      </p>

      {rows.length === 0 && (
        <div className="card">
          <Empty>
            {students.length === 0
              ? "No students assigned yet."
              : "No students match your search."}
          </Empty>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((s) => (
          <Link
            key={s._id}
            href={`/tutor/students/${s._id}`}
            className="card block p-6 outline-none transition hover:border-fg hover:ring-1 hover:ring-fg focus-visible:border-fg focus-visible:ring-1 focus-visible:ring-fg"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5b5bd6] to-[#8b5cf6] text-base font-bold text-white">
                {initials(s.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-lg font-bold leading-tight">
                  {s.name}
                </p>
                <p className="mt-0.5 truncate text-[13px] uppercase text-mute">
                  {s.studentId || `STU-${String(s._id).toUpperCase()}`}
                </p>
              </div>
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-mute">Status:</dt>
                <dd className="font-semibold capitalize">{s.status}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-mute">Reports:</dt>
                <dd className="font-semibold">{s.reports}</dd>
              </div>
            </dl>
          </Link>
        ))}
      </div>
    </div>
  );
}
