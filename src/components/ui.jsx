export { Modal } from "./Modal";

export async function api(url, opts = {}) {
  const res = await fetch(url, {
    method: opts.method || "GET",
    headers: opts.body ? { "Content-Type": "application/json" } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-[15px] text-mute">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function StatCard({ label, value, sub, icon: Icon, tone = "violet" }) {
  const tones = {
    violet: "bg-[#6366e8]",
    soft: "bg-[#8b8ff0]",
    green: "bg-emerald-500",
    amber: "bg-amber-500",
    blue: "bg-blue-500",
  };
  return (
    <div className="card flex items-start justify-between p-5">
      <div>
        <p className="text-sm font-medium text-mute">{label}</p>
        <p className="mt-2 text-4xl font-extrabold leading-none">{value}</p>
        {sub && <p className="mt-2 text-xs text-mute">{sub}</p>}
      </div>
      <div
        className={`flex h-[52px] w-[52px] items-center justify-center rounded-xl text-white ${tones[tone]}`}
      >
        <Icon size={24} />
      </div>
    </div>
  );
}

const BADGES = {
  draft: "bg-slate-500/20 text-slate-300",
  submitted: "bg-blue-500/20 text-blue-300",
  approved: "bg-emerald-500/20 text-emerald-400",
  rejected: "bg-red-500/20 text-red-400",
  pending: "bg-amber-500/20 text-amber-400",
  returned: "bg-amber-500/20 text-amber-400",
  present: "bg-emerald-500/20 text-emerald-400",
  absent: "bg-red-500/20 text-red-400",
  late: "bg-amber-500/20 text-amber-400",
  excused: "bg-slate-500/20 text-slate-300",
  active: "bg-emerald-500/20 text-emerald-400",
  inactive: "bg-red-500/20 text-red-400",
  director: "bg-fuchsia-500/20 text-fuchsia-300",
  admin: "bg-indigo-500/20 text-indigo-300",
  tutor: "bg-sky-500/20 text-sky-300",
  student: "bg-teal-500/20 text-teal-300",
  high: "bg-red-500/15 text-red-400",
  normal: "bg-blue-500/15 text-blue-400",
};
export function Badge({ value, children }) {
  return (
    <span className={`badge capitalize ${BADGES[value] || BADGES.draft}`}>
      {children || value}
    </span>
  );
}

export function Empty({ children }) {
  return (
    <div className="px-6 py-10 text-center text-sm text-mute">{children}</div>
  );
}

export function Field({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
