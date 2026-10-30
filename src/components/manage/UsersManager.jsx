"use client";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Pencil, Trash2, KeyRound, Search, Copy, Check, X } from "lucide-react";
import { api, Badge, Empty, Field, Modal, PageHeader } from "@/components/ui";
import { ROLE_LABEL } from "@/lib/roles";
import { WEEKDAYS } from "@/lib/dates";

const blank = (role) => ({
  name: "", email: "", phone: "", role, password: "", bio: "", tutor: "", status: "active",
  enrollmentDate: "", startingCourse: "", currentCourse: "", careerInterest: "", classesPerWeek: "",
  classSlots: [], classroomLink: "", parentName: "", parentPhone: "",
});

export default function UsersManager({ title, subtitle, roles, createRole, canEdit, meId }) {
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") || "");
  const [users, setUsers] = useState(null);
  const [tutors, setTutors] = useState([]);
  const [form, setForm] = useState(null); // null | {…, _id?}
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [creds, setCreds] = useState(null);
  const [copied, setCopied] = useState(false);
  const showStudent = roles.includes("student");

  const load = useCallback(async () => {
    const r = await api(`/api/users?role=${roles.join(",")}${q ? `&q=${encodeURIComponent(q)}` : ""}`);
    setUsers(r.users);
  }, [roles, q]);
  useEffect(() => { const t = setTimeout(() => load().catch(() => setUsers([])), 200); return () => clearTimeout(t); }, [load]);
  useEffect(() => { api("/api/users?role=tutor").then((r) => setTutors(r.users.filter((t) => t.status === "active"))).catch(() => {}); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const isStudent = form?.role === "student";
  const isTutor = form?.role === "tutor";

  const addSlot = () => setForm({ ...form, classSlots: [...form.classSlots, { day: 1, time: "18:00" }] });
  const updSlot = (i, k, v) => setForm({ ...form, classSlots: form.classSlots.map((s, j) => (j === i ? { ...s, [k]: k === "day" ? Number(v) : v } : s)) });
  const delSlot = (i) => setForm({ ...form, classSlots: form.classSlots.filter((_, j) => j !== i) });

  async function save(e) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const body = { ...form };
      if (form._id) {
        for (const k of ["_id", "password", "createdAt", "updatedAt", "__v", "studentId", "availability", "mustChangePassword"]) delete body[k];
        body.tutor = body.role === "student" ? (form.tutor || null) : undefined;
        await api(`/api/users/${form._id}`, { method: "PATCH", body });
      } else {
        const r = await api("/api/users", { method: "POST", body });
        setCreds({ name: r.user.name, email: r.user.email, password: r.temporaryPassword, studentId: r.user.studentId });
      }
      setForm(null); load();
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  }
  async function reset(u) {
    if (!confirm(`Reset password for ${u.name}?`)) return;
    const r = await api(`/api/users/${u._id}`, { method: "PATCH", body: { resetPassword: true } });
    setCreds({ name: u.name, email: u.email, password: r.temporaryPassword, studentId: u.studentId });
  }
  async function remove(u) {
    if (!confirm(`Delete ${u.name}? This cannot be undone.`)) return;
    try { await api(`/api/users/${u._id}`, { method: "DELETE" }); load(); } catch (e) { alert(e.message); }
  }
  const edit = (u) => setForm({
    ...blank(u.role), ...u,
    tutor: u.tutor?._id || "",
    enrollmentDate: u.enrollmentDate ? String(u.enrollmentDate).slice(0, 10) : "",
    classesPerWeek: u.classesPerWeek ?? "",
    classSlots: u.classSlots || [],
  });

  return (
    <div className="mx-auto max-w-[1650px]">
      <PageHeader title={title} subtitle={subtitle}>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
          <input className="input !w-64 !pl-9" placeholder="Search name, email or ID…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {canEdit && <button className="btn-violet" onClick={() => setForm(blank(createRole))}><Plus size={16} /> Add {ROLE_LABEL[createRole]}</button>}
      </PageHeader>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead className="border-b border-line"><tr>
            <th className="th">Name</th><th className="th">Role</th>
            {showStudent && <th className="th">Student ID</th>}
            {showStudent && <th className="th">Tutor</th>}
            {showStudent && <th className="th">Current course</th>}
            <th className="th">Phone</th><th className="th">Status</th>{canEdit && <th className="th text-right">Actions</th>}
          </tr></thead>
          <tbody className="divide-y divide-line">
            {users?.map((u) => (
              <tr key={u._id} className="hover:bg-panel2/40">
                <td className="td"><p className="font-semibold">{u.name}</p><p className="text-xs text-mute">{u.email}</p></td>
                <td className="td"><Badge value={u.role}>{ROLE_LABEL[u.role]}</Badge></td>
                {showStudent && <td className="td font-mono text-xs text-mute">{u.role === "student" ? (u.studentId || `STU-${String(u._id).toUpperCase()}`) : "—"}</td>}
                {showStudent && <td className="td">{u.role === "student" ? (u.tutor?.name || <span className="text-amber-400">Unassigned</span>) : "—"}</td>}
                {showStudent && <td className="td text-mute">{u.currentCourse || "—"}</td>}
                <td className="td text-mute">{u.phone || "—"}</td>
                <td className="td"><Badge value={u.status} /></td>
                {canEdit && (
                  <td className="td">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => edit(u)} className="rounded-md p-2 text-mute hover:bg-panel2 hover:text-fg" title="Edit"><Pencil size={16} /></button>
                      <button onClick={() => reset(u)} className="rounded-md p-2 text-mute hover:bg-panel2 hover:text-fg" title="Reset password"><KeyRound size={16} /></button>
                      {u._id !== meId && <button onClick={() => remove(u)} className="rounded-md p-2 text-mute hover:bg-red-500/10 hover:text-red-400" title="Delete"><Trash2 size={16} /></button>}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {users === null && <Empty>Loading…</Empty>}
        {users?.length === 0 && <Empty>No {title.toLowerCase()} found.</Empty>}
      </div>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?._id ? `Edit ${form?.name}` : `Add ${ROLE_LABEL[form?.role] || ""}`} wide>
        {form && (
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            {form._id && isStudent && (
              <div className="sm:col-span-2"><Field label="Student ID"><input className="input font-mono" readOnly value={form.studentId || `STU-${String(form._id).toUpperCase()}`} /></Field></div>
            )}
            {!form._id && isStudent && <p className="rounded-lg bg-brand/10 px-3 py-2 text-xs text-brand-soft sm:col-span-2">A Student ID is generated automatically when the student is created.</p>}
            <Field label="Full name"><input required className="input" value={form.name} onChange={set("name")} /></Field>
            <Field label="Email"><input required type="email" className="input" value={form.email} onChange={set("email")} /></Field>
            <Field label="Phone"><input className="input" value={form.phone || ""} onChange={set("phone")} /></Field>
            <Field label="Role">
              <select className="input" value={form.role} onChange={set("role")} disabled={form._id === meId}>
                {["student", "tutor", "admin", "director"].map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </select>
            </Field>
            {!form._id && <Field label="Password (leave blank to auto-generate)"><input className="input" value={form.password} onChange={set("password")} minLength={8} /></Field>}
            <Field label="Status">
              <select className="input" value={form.status} onChange={set("status")} disabled={form._id === meId}>
                <option value="active">Active</option><option value="inactive">Inactive</option>
              </select>
            </Field>

            {isStudent && (<>
              <Field label="Assigned tutor">
                <select className="input" value={form.tutor || ""} onChange={set("tutor")}>
                  <option value="">— Unassigned —</option>
                  {tutors.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
              </Field>
              <Field label="Enrollment date"><input type="date" className="input" value={form.enrollmentDate} onChange={set("enrollmentDate")} /></Field>
              <Field label="Starting course"><input className="input" placeholder="e.g. Level 1 - Introduction to Computer Science" value={form.startingCourse || ""} onChange={set("startingCourse")} /></Field>
              <Field label="Current course"><input className="input" placeholder="e.g. Level 6 - Game Development" value={form.currentCourse || ""} onChange={set("currentCourse")} /></Field>
              <Field label="Career interest"><input className="input" value={form.careerInterest || ""} onChange={set("careerInterest")} /></Field>
              <Field label="Classes per week"><input type="number" min="0" max="14" className="input" value={form.classesPerWeek} onChange={set("classesPerWeek")} /></Field>

              <div className="sm:col-span-2">
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="label !mb-0">Class days &amp; times <span className="font-normal text-amber-500">(NG Time)</span></label>
                  <button type="button" onClick={addSlot} className="flex items-center gap-1 text-xs font-semibold text-brand-soft hover:underline"><Plus size={14} /> Add day</button>
                </div>
                <div className="space-y-2">
                  {form.classSlots.length === 0 && <p className="rounded-lg border border-dashed border-line px-3 py-3 text-center text-xs text-mute">No class days added yet.</p>}
                  {form.classSlots.map((s, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <select className="input" value={s.day} onChange={(e) => updSlot(i, "day", e.target.value)}>{WEEKDAYS.map((d, n) => <option key={d} value={n}>{d}</option>)}</select>
                      <input type="time" required className="input" value={s.time} onChange={(e) => updSlot(i, "time", e.target.value)} />
                      <button type="button" onClick={() => delSlot(i)} className="rounded-md p-2 text-mute hover:bg-red-500/10 hover:text-red-400" aria-label="Remove"><X size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2"><Field label="Google Classroom / class link"><input type="url" className="input" placeholder="https://classroom.google.com/…" value={form.classroomLink || ""} onChange={set("classroomLink")} /></Field></div>
              <Field label="Parent / Guardian"><input className="input" value={form.parentName || ""} onChange={set("parentName")} /></Field>
              <Field label="Parent phone"><input className="input" value={form.parentPhone || ""} onChange={set("parentPhone")} /></Field>
            </>)}
            {isTutor && <div className="sm:col-span-2"><Field label="Bio"><textarea rows={3} className="input" value={form.bio || ""} onChange={set("bio")} /></Field></div>}
            {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400 sm:col-span-2">{err}</p>}
            <div className="flex justify-end gap-2 sm:col-span-2">
              <button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-violet" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!creds} onClose={() => { setCreds(null); setCopied(false); }} title="Login credentials">
        {creds && (
          <div className="space-y-4">
            <p className="text-sm text-mute">Share these with <b className="text-fg">{creds.name}</b>. The password is shown only once and must be changed at first login.</p>
            <div className="rounded-xl border border-line bg-panel2 p-4 font-mono text-sm">
              {creds.studentId && <p>Student ID: {creds.studentId}</p>}
              <p>Email: {creds.email}</p><p>Password: {creds.password}</p>
            </div>
            <button className="btn-violet w-full" onClick={() => { navigator.clipboard?.writeText(`${creds.studentId ? `Student ID: ${creds.studentId}\n` : ""}Email: ${creds.email}\nPassword: ${creds.password}`); setCopied(true); }}>
              {copied ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy credentials</>}
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
