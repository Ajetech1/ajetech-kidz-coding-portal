"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, Badge, Empty, PageHeader } from "@/components/ui";

export default function Assignments() {
  const [students, setStudents] = useState(null);
  const [tutors, setTutors] = useState([]);
  const [filter, setFilter] = useState("all");
  const [saving, setSaving] = useState(null);

  const load = useCallback(async () => {
    const [s, t] = await Promise.all([
      api("/api/users?role=student"),
      api("/api/users?role=tutor"),
    ]);
    setStudents(s.users);
    setTutors(t.users.filter((x) => x.status === "active"));
  }, []);
  useEffect(() => {
    load().catch(() => setStudents([]));
  }, [load]);

  async function assign(s, tutor) {
    setSaving(s._id);
    try {
      await api(`/api/users/${s._id}`, {
        method: "PATCH",
        body: { tutor: tutor || null },
      });
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(null);
    }
  }

  const rows = useMemo(
    () =>
      (students || []).filter((s) =>
        filter === "all"
          ? true
          : filter === "none"
            ? !s.tutor
            : s.tutor?._id === filter,
      ),
    [students, filter],
  );
  const counts = useMemo(
    () =>
      Object.fromEntries(
        tutors.map((t) => [
          t._id,
          (students || []).filter((s) => s.tutor?._id === t._id).length,
        ]),
      ),
    [students, tutors],
  );
  const unassigned = (students || []).filter((s) => !s.tutor).length;

  return (
    <div className="mx-auto max-w-[1650px]">
      <PageHeader
        title="Assignments"
        subtitle="Assign students to tutors. Assigned students appear in the tutor's My Students tab immediately."
      >
        <select
          className="input !w-64"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All students</option>
          <option value="none">Unassigned ({unassigned})</option>
          {tutors.map((t) => (
            <option key={t._id} value={t._id}>
              {t.name} ({counts[t._id]})
            </option>
          ))}
        </select>
      </PageHeader>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-line">
            <tr>
              <th className="th">Student</th>
              <th className="th">Grade / Course</th>
              <th className="th">Status</th>
              <th className="th">Tutor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((s) => (
              <tr key={s._id}>
                <td className="td">
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-mute">{s.email}</p>
                </td>
                <td className="td text-mute">
                  {[s.grade, s.course].filter(Boolean).join(" · ") || "—"}
                </td>
                <td className="td">
                  <Badge value={s.status} />
                </td>
                <td className="td">
                  <select
                    className="input !w-60"
                    disabled={saving === s._id}
                    value={s.tutor?._id || ""}
                    onChange={(e) => assign(s, e.target.value)}
                  >
                    <option value="">— Unassigned —</option>
                    {tutors.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {students === null && <Empty>Loading…</Empty>}
        {students && rows.length === 0 && <Empty>No students match.</Empty>}
      </div>
    </div>
  );
}
