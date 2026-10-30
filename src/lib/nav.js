import {
  LayoutGrid,
  GraduationCap,
  ClipboardCheck,
  Clock,
  CalendarDays,
  FileText,
  TrendingUp,
  Bell,
  Settings,
  Users,
  UserCog,
  Link2,
  BookOpen,
} from "lucide-react";

const common = (base) => [
  { href: `${base}/notices`, label: "Notices", icon: Bell, badge: "notices" },
  {
    href: `${base}/settings`,
    label: "Settings",
    icon: Settings,
    divider: true,
  },
];

export const NAV = {
  tutor: [
    { href: "/tutor/dashboard", label: "Dashboard", icon: LayoutGrid },
    { href: "/tutor/students", label: "My Students", icon: GraduationCap },
    { href: "/tutor/attendance", label: "Attendance", icon: ClipboardCheck },
    { href: "/tutor/availability", label: "Availability", icon: Clock },
    { href: "/tutor/schedule", label: "Monthly Schedule", icon: CalendarDays },
    { href: "/tutor/reports", label: "Reports", icon: FileText },
    { href: "/tutor/performance", label: "My Performance", icon: TrendingUp },
    ...common("/tutor"),
  ],
  director: [
    { href: "/director/dashboard", label: "Dashboard", icon: LayoutGrid },
    { href: "/director/students", label: "Students", icon: GraduationCap },
    { href: "/director/tutors", label: "Tutors", icon: BookOpen },
    { href: "/director/assignments", label: "Assignments", icon: Link2 },
    { href: "/director/staff", label: "Staff & Roles", icon: UserCog },
    { href: "/director/attendance", label: "Attendance", icon: ClipboardCheck },
    { href: "/director/reports", label: "Reports", icon: FileText },
    ...common("/director"),
  ],
  admin: [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutGrid },
    { href: "/admin/students", label: "Students", icon: GraduationCap },
    { href: "/admin/tutors", label: "Tutors", icon: Users },
    { href: "/admin/attendance", label: "Attendance", icon: ClipboardCheck },
    { href: "/admin/reports", label: "Reports", icon: FileText },
    ...common("/admin"),
  ],
  student: [
    { href: "/student/dashboard", label: "Dashboard", icon: LayoutGrid },
    { href: "/student/classes", label: "My Classes", icon: CalendarDays },
    { href: "/student/attendance", label: "Attendance", icon: ClipboardCheck },
    { href: "/student/reports", label: "Progress Reports", icon: FileText },
    ...common("/student"),
  ],
};

export const PORTAL_TITLE = {
  tutor: "Tutor Portal",
  director: "Director Portal",
  admin: "Admin Portal",
  student: "Student Portal",
};
