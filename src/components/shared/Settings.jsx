"use client";
import { useState } from "react";
import { api, Field, PageHeader } from "@/components/ui";
import { ROLE_LABEL } from "@/lib/roles";

export default function Settings({ user }) {
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [msg, setMsg] = useState(null);
  async function submit(e) {
    e.preventDefault(); setMsg(null);
    if (f.next !== f.confirm) return setMsg({ bad: true, text: "Passwords do not match" });
    try { await api("/api/auth/password", { method: "POST", body: { current: f.current, next: f.next } }); setMsg({ text: "Password updated" }); setF({ current: "", next: "", confirm: "" }); }
    catch (e2) { setMsg({ bad: true, text: e2.message }); }
  }
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Settings" subtitle="Your account" />
      <section className="card p-6">
        <h3 className="mb-4 text-lg font-bold">Profile</h3>
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          {[["Name", user.name], ["Email", user.email], ["Role", ROLE_LABEL[user.role]], ["Phone", user.phone || "—"]].map(([k, v]) => (
            <div key={k}><dt className="text-mute">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-mute">Profile details are managed by the Director.</p>
      </section>
      <form onSubmit={submit} className="card space-y-4 p-6">
        <h3 className="text-lg font-bold">Change password</h3>
        <Field label="Current password"><input type="password" required className="input" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></Field>
        <Field label="New password (min 8 characters)"><input type="password" required minLength={8} className="input" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} /></Field>
        <Field label="Confirm new password"><input type="password" required className="input" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></Field>
        {msg && <p className={`rounded-lg px-3 py-2 text-sm ${msg.bad ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"}`}>{msg.text}</p>}
        <button className="btn-violet">Update password</button>
      </form>
    </div>
  );
}
