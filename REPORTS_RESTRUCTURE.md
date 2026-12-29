# Reports restructure

The Reports section now matches the Kidz Tech portal pages
`/tutor/reports` and `/tutor/reports/create`, on the project's existing
MongoDB Atlas connection (`MONGODB_URI` in `src/lib/db.js` — unchanged).

## Routes

| Route | What it does |
| --- | --- |
| `/tutor/reports` | "My Reports" — submitted reports with stat cards (Total / Drafts / Pending / Approved / Returned), Student/Month/Year/Status filters, report cards, pagination, Import from Artifact |
| `/tutor/reports/create` | "Create Report" — Basic Information, Courses Covered (12 courses), Skills Mastered + New Skills Introduced (skills modal, 228 predefined skills + custom), Projects Completed, Assessment; Cancel / Save as Draft / Submit for Review |
| `/tutor/reports/[id]` | "View Report" — Report Details, Courses, Skills, New Skills, Projects, Assessment cards; Back to Reports / Print Report / Download PDF |
| `/admin/reports`, `/director/reports` | Review queue: approve, or send back for modification with a note |

Clicking **Reports** in the tutor sidebar routes to `/tutor/reports`;
**+ Create Report** routes to `/tutor/reports/create`. Draft/returned
reports reopen in the create form via
`/tutor/reports/create?student=<id>&month=YYYY-MM`.

## Workflow / statuses (`src/lib/reports.js`, `src/models/Report.js`)

```
Save as Draft      -> draft
Submit for Review  -> pending            (awaiting management review)
Admin approves     -> approved_admin     ("Approved (Manager)")
Director approves  -> approved           ("Approved (Director)", student-visible)
Admin/Director     -> returned           (sent back for modification,
  sends it back                            reviewerNote required)
Tutor edits and    -> pending
  resubmits
```

Only Admin/Director can review (`PATCH /api/reports/[id]`, role-guarded);
tutors only see/edit their own reports; students only see
Director-approved reports. Legacy reports with status `submitted` are
treated as `pending`, and legacy content fields still display, so no
Atlas data migration is needed.

## Report schema (Mongoose, `reports` collection)

`tutor`, `student` (ObjectId refs to User), `month` ("YYYY-MM"),
`coursesCovered[]`, `skillsMastered[]`, `newSkillsIntroduced[]`,
`projects[{title, link}]`, `areasForImprovement`, `nextMonthGoals`,
`assignmentsGiven`, `overallComments`, `status`, `reviewerNote`,
`reviewedBy`, `submittedAt`, `reviewedAt`, plus timestamps.
Indexes: unique `{student, month}`, `{tutor, createdAt}`,
`{status, createdAt}`.

## Files

New: `src/lib/reports.js`, `src/app/tutor/reports/create/page.js`,
`src/app/tutor/reports/[id]/page.js`,
`src/components/tutor/CreateReportForm.jsx`,
`src/components/reports/ReportBits.jsx`,
`src/components/reports/PrintButtons.jsx`.

Changed: `src/models/Report.js`, `src/app/api/reports/route.js`,
`src/app/api/reports/[id]/route.js`, `src/app/tutor/reports/page.js`,
`src/components/tutor/TutorReports.jsx`,
`src/components/shared/ReportsReview.jsx`,
`src/app/student/reports/page.js`, `src/components/Shell.jsx`
(topbar titles), `src/app/tutor/dashboard/page.js`,
`src/components/shared/StaffDashboard.jsx`,
`src/app/tutor/students/[id]/page.js` (Create Report link).

## Notes

- No new dependencies and no environment changes.
- This code was written but not installed/run/tested, per request —
  please run `npm install` (if needed) and `npm run build` locally,
  then try the flow with a tutor, an admin, and a director account.
