"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronsLeft,
  ChevronsRight,
  Search,
  Bell,
  Sun,
  Moon,
  LogOut,
  Menu,
} from "lucide-react";
import { NAV, PORTAL_TITLE } from "@/lib/nav";
import { ROLE_LABEL } from "@/lib/roles";

const TITLES = {
  "/tutor/attendance": "Attendance History",
  "/tutor/attendance/create": "Submit Attendance",
  "/tutor/reports": "My Reports",
  "/tutor/reports/create": "Create Report",
  "/admin/reports": "Reports",
  "/director/reports": "Reports",
};
const initial = (n) => (n || "?").trim().charAt(0).toUpperCase();

export default function Shell({ user, unread, children }) {
  const role = user.role;
  const items = NAV[role];
  const path = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [light, setLight] = useState(false);
  const [now, setNow] = useState("");

  useEffect(() => {
    setLight(document.documentElement.classList.contains("light"));
    setNow(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "Africa/Lagos",
      }),
    );
  }, []);
  useEffect(() => setMobileOpen(false), [path]);

  function toggleTheme() {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("kc-theme", next ? "light" : "dark");
    } catch {}
  }
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  }

  const w = collapsed ? "w-[76px]" : "w-[255px]";
  return (
    <div className="app-bg flex h-screen overflow-hidden">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex ${w} flex-col border-r border-line bg-panel transition-all lg:static ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex h-[75px] items-center justify-between border-b border-line px-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {!collapsed && (
            <img
              src="/logo.png"
              alt="Kidz Coding Tech Club"
              className="h-10 w-auto invert-0 [.light_&]:invert"
            />
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-md p-1.5 text-mute hover:bg-panel2 hover:text-fg lg:block"
            aria-label="Collapse sidebar"
          >
            {collapsed ? (
              <ChevronsRight size={20} />
            ) : (
              <ChevronsLeft size={20} />
            )}
          </button>
        </div>

        <nav className="scroll-thin flex-1 space-y-1 overflow-y-auto p-3">
          {items.map((it) => {
            const active = path === it.href || path.startsWith(it.href + "/");
            const Icon = it.icon;
            const count = it.badge === "notices" ? unread : 0;
            return (
              <div key={it.href}>
                {it.divider && <div className="my-2 border-t border-line" />}
                <Link
                  href={it.href}
                  title={it.label}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-[15px] font-medium transition ${active ? "bg-gradient-to-r from-[#6366e8] to-[#7c7fe8] text-white shadow-md shadow-indigo-500/20" : "text-mute hover:bg-panel2 hover:text-fg"}`}
                >
                  <Icon size={20} className="shrink-0" />
                  {!collapsed && <span className="flex-1">{it.label}</span>}
                  {!collapsed && count > 0 && (
                    <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
                      {count}
                    </span>
                  )}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-line p-3">
          <button
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium text-mute hover:bg-panel2 hover:text-fg"
          >
            {light ? <Moon size={20} /> : <Sun size={20} />}
            {!collapsed && (light ? "Dark Mode" : "Light Mode")}
          </button>
          {!collapsed && (
            <div className="flex items-center gap-3 rounded-xl border border-line bg-panel2 px-3 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#5b5bd6] text-sm font-bold text-white">
                {initial(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="text-xs text-mute">{ROLE_LABEL[role]}</p>
              </div>
            </div>
          )}
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium text-red-400 hover:bg-red-500/10"
          >
            <LogOut size={20} />
            {!collapsed && "Logout"}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[64px] shrink-0 items-center justify-between border-b border-line bg-panel/60 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              className="rounded-md p-2 text-mute hover:bg-panel2 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 className="text-lg font-bold leading-tight">
                {TITLES[path] ||
                  (path.startsWith("/tutor/attendance/")
                    ? "Attendance Details"
                    : path.startsWith("/tutor/reports/")
                      ? "View Report"
                      : PORTAL_TITLE[role])}
              </h2>
              <p className="text-[13px] text-mute">{now}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="relative hidden md:block">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-mute"
              />
              <input
                placeholder="Search..."
                className="w-[255px] rounded-lg border border-line bg-panel2 py-2 pl-10 pr-3 text-sm outline-none placeholder:text-mute focus:border-brand"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.currentTarget.value)
                    router.push(
                      `${NAV[role][1].href}?q=${encodeURIComponent(e.currentTarget.value)}`,
                    );
                }}
              />
            </div>
            <Link
              href={`/${role}/notices`}
              className="relative rounded-lg p-2 text-mute hover:bg-panel2 hover:text-fg"
              aria-label="Notices"
            >
              <Bell size={20} />
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
            <div className="hidden items-center gap-3 rounded-xl border border-line bg-panel2 px-3 py-1.5 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#5b5bd6] text-sm font-bold text-white">
                {initial(user.name)}
              </div>
              <div className="leading-tight">
                <p className="text-sm font-bold">{user.name}</p>
                <p className="text-xs text-mute">{ROLE_LABEL[role]}</p>
              </div>
            </div>
          </div>
        </header>
        <main className="scroll-thin flex flex-1 flex-col overflow-y-auto">
          <div className="flex-1 p-4 sm:p-6">{children}</div>
          <footer className="border-t border-line px-6 py-5 text-center text-[13px] text-mute">
            © {new Date().getFullYear()} With{" "}
            <span className="text-red-500">♥</span> Ajetech Kidz Coding Club.
            All rights reserved.
          </footer>
        </main>
      </div>
    </div>
  );
}
