# Ajetech Kidz Coding Club Portal

Next.js 14 (App Router) + MongoDB Atlas (Mongoose) + Tailwind. Roles: **Student, Tutor, Admin, Director** (Director supersedes Admin).

## Setup
```bash
npm install
cp .env.example .env.local     # set MONGODB_URI (Atlas) and JWT_SECRET
npm run seed                   # demo accounts, password: Password123! (override with SEED_PASSWORD)
npm run dev                    # http://localhost:3000
```
Atlas: create a cluster, add a DB user, allow your IP (Network Access), paste the connection string into `MONGODB_URI`.

## Access rules
| Action | Director | Admin | Tutor | Student |
|---|---|---|---|---|
| Create / edit tutors, students, admins; change roles; reset passwords; assign students to tutors | yes | no (view only) | no | no |
| See assigned students in **My Students** | - | - | yes | - |
| Review/approve reports, post notices | yes | yes | no | no |

Enforced three ways: `src/middleware.js` (route area per role), area layouts (re-check role in the DB, so role changes apply immediately), and `guard([...roles], handler)` on every API route.

Login redirects: `/tutor/dashboard`, `/director/dashboard`, `/admin/dashboard`, `/student/dashboard`.

## Flow
1. Director: **Tutors** > Add Tutor; **Students** > Add Student (a tutor can be picked right away; a temporary password is shown once).
2. Director: **Assignments** to (re)assign. The student appears instantly in that tutor's **My Students**.
3. Tutor schedules weekly classes per student; they show in *Today's Classes* and on the student's dashboard.
4. Tutor writes monthly reports; Admin/Director approve or return them; approved reports are visible to the student.

## Notes
- `public/logo.png` was cropped from the login screenshot; replace it with the original logo file.
- Seed accounts are for local testing only. Change or delete them before going live.
