export const ROLES = ["student", "tutor", "admin", "director"];
export const HOME = {
  student: "/student/dashboard",
  tutor: "/tutor/dashboard",
  admin: "/admin/dashboard",
  director: "/director/dashboard",
};
// Which roles may enter which area. Director supersedes Admin.
export const AREA_ACCESS = {
  student: ["student"],
  tutor: ["tutor"],
  admin: ["admin", "director"],
  director: ["director"],
};
export const ROLE_LABEL = { student: "Student", tutor: "Tutor", admin: "Admin", director: "Director" };
