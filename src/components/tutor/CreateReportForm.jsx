"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Send, Trash2, X } from "lucide-react";
import { api, Modal } from "@/components/ui";
import {
  COURSE_SKILLS,
  MONTH_NAMES,
  REPORT_COURSES,
} from "@/lib/reports";

function Section({ number, title, helper, children }) {
  return (
    <section className="border-b border-line py-6 first:pt-0 last:border-b-0 last:pb-0">
      <h2 className="flex items-center gap-2.5 text-[17px] font-bold">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5b5bd6] text-xs font-bold text-white">
          {number}
        </span>
        {title}
      </h2>
      {helper && <p className="mt-1.5 pl-9 text-sm text-mute">{helper}</p>}
      <div className="mt-4 pl-0 sm:pl-9">{children}</div>
    </section>
  );
}

function Required() {
  return <span className="text-red-500"> *</span>;
}

export default function CreateReportForm({
  students,
  currentMonth,
  preselectedStudent,
  existing,
}) {
  const router = useRouter();
  const [curYear, curMonth] = currentMonth.split("-").map(Number);
  const [form, setForm] = useState({
    student: existing?.student || preselectedStudent || "",
    month: existing ? Number(existing.month.split("-")[1]) : curMonth,
    year: existing ? Number(existing.month.split("-")[0]) : curYear,
    coursesCovered: existing?.coursesCovered || [],
    skillsMastered: existing?.skillsMastered || [],
    newSkillsIntroduced: existing?.newSkillsIntroduced || [],
    projects: existing?.projects || [],
    areasForImprovement: existing?.areasForImprovement || "",
    nextMonthGoals: existing?.nextMonthGoals || "",
    assignmentsGiven: existing?.assignmentsGiven || "",
    overallComments: existing?.overallComments || "",
  });
  const [customSkills, setCustomSkills] = useState([]);
  const [skillsModal, setSkillsModal] = useState(null); // "mastered" | "new" | null
  const [skillSearch, setSkillSearch] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState("");

  // Pre-fill from "Import from Artifact" on the reports list.
  useEffect(() => {
    if (existing || !window.location.search.includes("import=1")) return;
    try {
      const raw = sessionStorage.getItem("report-import");
      if (!raw) return;
      const d = JSON.parse(raw);
      sessionStorage.removeItem("report-import");
      const studentMatch = students.find(
        (s) => s._id === d.student || s.name === d.student || s.name === d.studentName
      );
      const monthMatch =
        typeof d.month === "string" && /^\d{4}-\d{2}$/.test(d.month)
          ? d.month.split("-").map(Number)
          : null;
      setForm((f) => ({
        ...f,
        student: studentMatch?._id || f.student,
        year: monthMatch?.[0] || d.year || f.year,
        month:
          monthMatch?.[1] ||
          (MONTH_NAMES.indexOf(d.month) >= 0
            ? MONTH_NAMES.indexOf(d.month) + 1
            : f.month),
        coursesCovered: d.coursesCovered || d.courses || f.coursesCovered,
        skillsMastered: d.skillsMastered || d.skills || f.skillsMastered,
        newSkillsIntroduced:
          d.newSkillsIntroduced || d.newSkills || f.newSkillsIntroduced,
        projects: d.projects || f.projects,
        areasForImprovement: d.areasForImprovement || f.areasForImprovement,
        nextMonthGoals: d.nextMonthGoals || f.nextMonthGoals,
        assignmentsGiven: d.assignmentsGiven || f.assignmentsGiven,
        overallComments:
          d.overallComments || d.comments || f.overallComments,
      }));
    } catch {
      // Ignore malformed import data; the tutor can fill the form manually.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function toggleCourse(course) {
    setForm((f) => ({
      ...f,
      coursesCovered: f.coursesCovered.includes(course)
        ? f.coursesCovered.filter((c) => c !== course)
        : [...f.coursesCovered, course],
    }));
  }

  const skillsKey =
    skillsModal === "new" ? "newSkillsIntroduced" : "skillsMastered";

  function toggleSkill(skill) {
    setForm((f) => ({
      ...f,
      [skillsKey]: f[skillsKey].includes(skill)
        ? f[skillsKey].filter((s) => s !== skill)
        : [...f[skillsKey], skill],
    }));
  }

  function addCustomSkill() {
    const skill = newSkill.trim();
    if (!skill) return;
    if (!customSkills.includes(skill)) setCustomSkills([...customSkills, skill]);
    if (!form[skillsKey].includes(skill))
      setForm({ ...form, [skillsKey]: [...form[skillsKey], skill] });
    setNewSkill("");
  }

  const skillGroups = useMemo(() => {
    const groups = form.coursesCovered.map((course) => ({
      course,
      skills: (COURSE_SKILLS[course] || []).filter((s) =>
        s.toLowerCase().includes(skillSearch.trim().toLowerCase())
      ),
    }));
    if (customSkills.length) {
      groups.push({
        course: "Custom Skills",
        skills: customSkills.filter((s) =>
          s.toLowerCase().includes(skillSearch.trim().toLowerCase())
        ),
      });
    }
    return groups;
  }, [form.coursesCovered, customSkills, skillSearch]);

  async function save(submit) {
    setErr("");
    if (!form.student) return setErr("Select a student");
    if (submit && form.coursesCovered.length === 0)
      return setErr("Select at least one course covered");
    setSaving(submit ? "submit" : "draft");
    try {
      await api("/api/reports", {
        method: "POST",
        body: {
          student: form.student,
          month: `${form.year}-${String(form.month).padStart(2, "0")}`,
          coursesCovered: form.coursesCovered,
          skillsMastered: form.skillsMastered,
          newSkillsIntroduced: form.newSkillsIntroduced,
          projects: form.projects,
          areasForImprovement: form.areasForImprovement,
          nextMonthGoals: form.nextMonthGoals,
          assignmentsGiven: form.assignmentsGiven,
          overallComments: form.overallComments,
          submit,
        },
      });
      router.push("/tutor/reports");
      router.refresh();
    } catch (e) {
      setErr(e.message);
      setSaving("");
    }
  }

  function SkillsBlock({ title, helper, field, buttonLabel, modalKind }) {
    const selected = form[field];
    return (
      <div>
        {title && <h3 className="font-bold">{title}</h3>}
        {helper && <p className="mt-1 text-sm text-mute">{helper}</p>}
        <div className="mt-3 rounded-xl border border-dashed border-line bg-panel2/50 p-4">
          {selected.length === 0 ? (
            <p className="text-sm text-mute">No skills selected yet</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {selected.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-full bg-[#5b5bd6]/15 px-2.5 py-1 text-xs font-medium text-indigo-400"
                >
                  {skill}
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() =>
                      setForm({
                        ...form,
                        [field]: selected.filter((s) => s !== skill),
                      })
                    }
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <button
            type="button"
            className="btn-ghost mt-3 !border-[#5b5bd6] !text-indigo-400"
            onClick={() => {
              setSkillSearch("");
              setSkillsModal(modalKind);
            }}
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <p className="mb-3 text-sm text-mute">
        <Link href="/tutor/reports" className="hover:underline">
          Reports
        </Link>{" "}
        <span aria-hidden="true">›</span>{" "}
        <span className="font-semibold text-fg">Create</span>
      </p>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Create Report</h1>
        <p className="mt-1 text-[15px] text-mute">
          Fill in the details for the student progress report
        </p>
      </div>

      {existing?.status === "returned" && existing.reviewerNote && (
        <p className="mb-5 rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-500">
          Sent back for modification: {existing.reviewerNote}
        </p>
      )}

      <div className="card p-6 sm:p-8">
        <Section number={1} title="Basic Information">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="r-student">
                Student
                <Required />
              </label>
              <select
                id="r-student"
                className="input"
                value={form.student}
                onChange={set("student")}
                disabled={Boolean(existing)}
              >
                <option value="">Select a student</option>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="r-month">
                Month
                <Required />
              </label>
              <select
                id="r-month"
                className="input"
                value={form.month}
                onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}
                disabled={Boolean(existing)}
              >
                {MONTH_NAMES.map((name, i) => (
                  <option key={name} value={i + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="r-year">
                Year
                <Required />
              </label>
              <select
                id="r-year"
                className="input"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                disabled={Boolean(existing)}
              >
                {[curYear, curYear - 1, curYear - 2].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Section>

        <Section
          number={2}
          title={
            <>
              Courses Covered
              <Required />
            </>
          }
          helper="Select all courses covered this month"
        >
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {REPORT_COURSES.map((course) => {
              const checked = form.coursesCovered.includes(course);
              return (
                <label
                  key={course}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-[10px] border px-3.5 py-3 text-sm font-medium transition ${
                    checked
                      ? "border-[#5b5bd6] bg-[#5b5bd6]/10"
                      : "border-line hover:bg-panel2/60"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 shrink-0 accent-[#5b5bd6]"
                    checked={checked}
                    onChange={() => toggleCourse(course)}
                  />
                  {course}
                </label>
              );
            })}
          </div>
        </Section>

        <Section
          number={3}
          title="Skills Mastered"
          helper="Select skills the student has mastered"
        >
          <div className="space-y-6">
            <SkillsBlock
              title=""
              helper=""
              field="skillsMastered"
              buttonLabel="Select Skills"
              modalKind="mastered"
            />
            <SkillsBlock
              title="New Skills Introduced"
              helper="Select new skills introduced this month"
              field="newSkillsIntroduced"
              buttonLabel="Select New Skills"
              modalKind="new"
            />
          </div>
        </Section>

        <Section
          number={4}
          title="Projects Completed"
          helper="Add projects the student completed this month (optional)"
        >
          {form.projects.length === 0 && (
            <p className="text-sm text-mute">No projects added yet.</p>
          )}
          <div className="space-y-3">
            {form.projects.map((project, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl bg-panel2/60 p-3"
              >
                <input
                  className="input"
                  placeholder="Project Title"
                  value={project.title}
                  onChange={(e) => {
                    const projects = [...form.projects];
                    projects[i] = { ...projects[i], title: e.target.value };
                    setForm({ ...form, projects });
                  }}
                />
                <input
                  className="input"
                  placeholder="Project Link (optional)"
                  value={project.link}
                  onChange={(e) => {
                    const projects = [...form.projects];
                    projects[i] = { ...projects[i], link: e.target.value };
                    setForm({ ...form, projects });
                  }}
                />
                <button
                  type="button"
                  aria-label="Remove project"
                  className="shrink-0 rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                  onClick={() =>
                    setForm({
                      ...form,
                      projects: form.projects.filter((_, j) => j !== i),
                    })
                  }
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn-ghost mt-3 !border-[#5b5bd6] !text-indigo-400"
            onClick={() =>
              setForm({
                ...form,
                projects: [...form.projects, { title: "", link: "" }],
              })
            }
          >
            <Plus size={16} /> Add Project
          </button>
        </Section>

        <Section number={5} title="Assessment">
          <div className="space-y-5">
            {[
              [
                "areasForImprovement",
                "Areas for Improvement",
                "Describe areas where the student needs improvement...",
              ],
              [
                "nextMonthGoals",
                "Next Month Goals",
                "What goals should the student work towards next month?",
              ],
              [
                "assignmentsGiven",
                "Assignments Given",
                "List assignments given to the student...",
              ],
              [
                "overallComments",
                "Overall Comments",
                "General comments about the student's progress...",
              ],
            ].map(([key, label, placeholder]) => (
              <div key={key}>
                <label className="label" htmlFor={`r-${key}`}>
                  {label}
                </label>
                <textarea
                  id={`r-${key}`}
                  rows={4}
                  className="input"
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={set(key)}
                />
              </div>
            ))}
          </div>
        </Section>

        {err && (
          <p className="mt-5 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-500">
            {err}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <p className="max-w-md text-sm text-mute">
            Save as draft to continue editing later. Once submitted, the
            report will be reviewed by management.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/tutor/reports" className="btn-ghost">
              Cancel
            </Link>
            <button
              type="button"
              disabled={Boolean(saving)}
              onClick={() => save(false)}
              className="btn-ghost !border-[#5b5bd6] !text-indigo-400"
            >
              {saving === "draft" ? "Saving…" : "Save as Draft"}
            </button>
            <button
              type="button"
              disabled={Boolean(saving)}
              onClick={() => save(true)}
              className="btn-violet"
            >
              <Send size={16} />
              {saving === "submit" ? "Submitting…" : "Submit for Review"}
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(skillsModal)}
        onClose={() => setSkillsModal(null)}
        wide
        title={skillsModal === "new" ? "Select New Skills" : "Select Skills Mastered"}
      >
        <div className="space-y-4">
          <p className="-mt-2 text-sm text-mute">
            {skillsModal === "new"
              ? "Choose new skills introduced this month"
              : "Choose skills the student has mastered"}
          </p>
          <input
            className="input"
            placeholder="Search skills..."
            value={skillSearch}
            onChange={(e) => setSkillSearch(e.target.value)}
          />
          <div className="scroll-thin max-h-[380px] space-y-5 overflow-y-auto pr-1">
            {form.coursesCovered.length === 0 && customSkills.length === 0 ? (
              <p className="py-6 text-center text-sm text-mute">
                Select a course first to see available skills
              </p>
            ) : (
              skillGroups.map(({ course, skills }) => (
                <div key={course}>
                  <p className="mb-2 flex items-center gap-2 font-bold">
                    {course}
                    <span className="rounded-full bg-panel2 px-2 py-0.5 text-xs font-semibold text-mute">
                      {skills.length}
                    </span>
                  </p>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {skills.map((skill) => (
                      <label
                        key={skill}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-panel2/60"
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[#5b5bd6]"
                          checked={form[skillsKey].includes(skill)}
                          onChange={() => toggleSkill(skill)}
                        />
                        {skill}
                      </label>
                    ))}
                    {skills.length === 0 && (
                      <p className="px-2.5 text-sm text-mute">No matching skills</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          <div>
            <p className="font-bold">+ Add a New Skill</p>
            <p className="mt-1 text-sm text-mute">
              Can&apos;t find a skill? Add a custom one below.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <select className="input" defaultValue="" aria-label="Select Course (Optional)">
                <option value="">Select Course (Optional)</option>
                {REPORT_COURSES.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
              <input
                id="new-skill"
                className="input"
                placeholder="Type new skill name..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomSkill();
                  }
                }}
              />
              <button
                type="button"
                disabled={!newSkill.trim()}
                className="btn shrink-0 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 disabled:opacity-50"
                onClick={addCustomSkill}
              >
                Add &amp; Select
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
            <p className="text-sm text-mute">
              {form[skillsKey].length} skills selected
            </p>
            <div className="flex gap-2">
            <button className="btn-ghost" onClick={() => setSkillsModal(null)}>
              Cancel
            </button>
            <button
              className={
                skillsModal === "new"
                  ? "btn bg-cyan-500 text-white hover:bg-cyan-600"
                  : "btn-violet"
              }
              onClick={() => setSkillsModal(null)}
            >
              Done
            </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
