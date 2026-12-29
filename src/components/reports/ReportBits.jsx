import { normalizeReportStatus, REPORT_STATUS_LABEL } from "@/lib/reports";

const BADGE_STYLES = {
  draft: "bg-amber-100 text-amber-700",
  pending: "bg-blue-100 text-blue-700",
  approved_admin: "bg-emerald-100 text-emerald-700",
  approved: "bg-emerald-100 text-emerald-700",
  returned: "bg-red-100 text-red-700",
};

export function ReportBadge({ status }) {
  const s = normalizeReportStatus(status);
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        BADGE_STYLES[s] || BADGE_STYLES.draft
      }`}
    >
      {REPORT_STATUS_LABEL[s] || s}
    </span>
  );
}

function Section({ title, children }) {
  return (
    <section>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-mute">
        {title}
      </h3>
      <div className="mt-1.5 text-sm">{children}</div>
    </section>
  );
}

function Chips({ items }) {
  if (!items?.length) return <p className="text-mute">—</p>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-full bg-panel2 px-2.5 py-1 text-xs font-medium"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function Text({ value }) {
  return <p className="whitespace-pre-line">{value || "—"}</p>;
}

// Full report content, shared by the tutor View page, the
// Director/Admin review modal, and the student reports page.
// Falls back to the legacy fields for older reports.
export function ReportDetails({ report }) {
  const r = report;
  const hasNewContent =
    r.coursesCovered?.length ||
    r.skillsMastered?.length ||
    r.newSkillsIntroduced?.length ||
    r.projects?.length ||
    r.overallComments;

  if (!hasNewContent) {
    return (
      <div className="space-y-5">
        <Section title="Topics covered">
          <Text value={r.topics} />
        </Section>
        <Section title="Progress">
          <Text value={r.progress} />
        </Section>
        <div className="grid gap-5 sm:grid-cols-2">
          <Section title="Strengths">
            <Text value={r.strengths} />
          </Section>
          <Section title="Areas to improve">
            <Text value={r.improvements} />
          </Section>
        </div>
        {r.rating ? (
          <Section title="Overall rating">
            <Text value={`${r.rating} / 5`} />
          </Section>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Section title="Courses Covered">
        <Chips items={r.coursesCovered} />
      </Section>
      <Section title="Skills Mastered">
        <Chips items={r.skillsMastered} />
      </Section>
      <Section title="New Skills Introduced">
        <Chips items={r.newSkillsIntroduced} />
      </Section>
      <Section title="Projects Completed">
        {r.projects?.length ? (
          <ul className="space-y-1.5">
            {r.projects.map((p, i) => (
              <li key={i}>
                {p.link ? (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-brand hover:underline"
                  >
                    {p.title || p.link}
                  </a>
                ) : (
                  p.title
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-mute">—</p>
        )}
      </Section>
      <Section title="Areas for Improvement">
        <Text value={r.areasForImprovement} />
      </Section>
      <Section title="Next Month Goals">
        <Text value={r.nextMonthGoals} />
      </Section>
      <Section title="Assignments Given">
        <Text value={r.assignmentsGiven} />
      </Section>
      <Section title="Overall Comments">
        <Text value={r.overallComments} />
      </Section>
    </div>
  );
}
