"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Plus, ChevronRight, FileText, Video, Trash2 } from "lucide-react";
import { api } from "@/components/ui";

export default function TodoList({ auto = [] }) {
  const [todos, setTodos] = useState([]);
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");

  const load = () => api("/api/todos").then((r) => setTodos(r.todos)).catch(() => {});
  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    await api("/api/todos", { method: "POST", body: { text } });
    setText(""); setAdding(false); load();
  }
  const toggle = async (t) => { await api(`/api/todos/${t._id}`, { method: "PATCH", body: { done: !t.done } }); load(); };
  const remove = async (t) => { await api(`/api/todos/${t._id}`, { method: "DELETE" }); load(); };

  return (
    <section className="card overflow-hidden">
      <div className="card-head bg-gradient-to-r from-[#9a7fd6] via-[#c97aa8] to-[#f0707a]">
        <h3 className="flex items-center gap-3 text-xl font-bold"><ClipboardList size={22} /> My To-Do List</h3>
        <button onClick={() => setAdding(!adding)} className="flex items-center gap-1.5 rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold hover:bg-white/30"><Plus size={16} /> Add</button>
      </div>
      <div className="scroll-thin max-h-[310px] space-y-3 overflow-y-auto p-4">
        {adding && (
          <form onSubmit={add} className="flex gap-2">
            <input autoFocus className="input" placeholder="What needs doing?" value={text} onChange={(e) => setText(e.target.value)} />
            <button className="btn-primary">Save</button>
          </form>
        )}
        {auto.map((a) => (
          <Link key={a.title} href={a.href} className="flex items-center justify-between rounded-xl border border-line bg-panel2/60 px-4 py-4 hover:border-brand/50">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5b5bd6] text-white">{a.icon === "video" ? <Video size={18} /> : <FileText size={18} />}</div>
              <div><p className="font-bold">{a.title}</p><p className="text-sm text-mute">{a.sub}</p></div>
            </div>
            <ChevronRight size={18} className="text-mute" />
          </Link>
        ))}
        {todos.map((t) => (
          <div key={t._id} className="flex items-center justify-between rounded-xl border border-line bg-panel2/60 px-4 py-3.5">
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} className="h-4 w-4 accent-indigo-500" />
              <span className={t.done ? "text-mute line-through" : "font-medium"}>{t.text}</span>
            </label>
            <button onClick={() => remove(t)} className="text-mute hover:text-red-400" aria-label="Delete"><Trash2 size={16} /></button>
          </div>
        ))}
        {!adding && auto.length === 0 && todos.length === 0 && <p className="py-8 text-center text-sm text-mute">You&apos;re all caught up 🎉</p>}
      </div>
    </section>
  );
}
