"use client";
import { useEffect, useState } from "react";
import { CalendarDays, Video, ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "@/components/ui";
import { fmtTime } from "@/lib/dates";

function shift(ymdStr, days) {
  const [y, m, d] = ymdStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

export default function TodayClasses({ initialDate }) {
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState(null);
  const date = shift(initialDate, offset);
  const [y, m, d] = date.split("-").map(Number);
  const label = new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  useEffect(() => {
    setItems(null);
    api(`/api/classes?date=${date}`).then((r) => setItems(r.items)).catch(() => setItems([]));
  }, [date]);

  const tab = (o, text) => (
    <button onClick={() => setOffset(o)} className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${offset === o ? "bg-white text-[#4f52d9]" : "text-white/90 hover:bg-white/15"}`}>{text}</button>
  );

  return (
    <section className="card overflow-hidden">
      <div className="bg-gradient-to-r from-[#5b5bd6] to-[#7a85ee] px-6 pb-5 pt-5 text-white">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-3 text-xl font-bold"><CalendarDays size={22} /> Today&apos;s Classes</h3>
          <span className="text-sm opacity-90">{label}</span>
        </div>
        <div className="mt-4 inline-flex items-center gap-1 rounded-lg bg-white/15 p-1">
          <button onClick={() => setOffset(offset - 1)} className="flex items-center rounded-md px-2 py-1.5 text-sm font-semibold hover:bg-white/15"><ChevronLeft size={14} />{offset === 0 ? "Yesterday" : ""}</button>
          {tab(0, "Today")}
          <button onClick={() => setOffset(offset + 1)} className="flex items-center rounded-md px-2 py-1.5 text-sm font-semibold hover:bg-white/15">{offset === 0 ? "Tomorrow" : ""}<ChevronRight size={14} /></button>
        </div>
      </div>
      <div className="scroll-thin max-h-[190px] min-h-[120px] overflow-y-auto">
        {items === null && <p className="px-6 py-10 text-center text-sm text-mute">Loading…</p>}
        {items?.length === 0 && <p className="px-6 py-10 text-center text-sm text-mute">No classes scheduled.</p>}
        {items?.map((c, i) => (
          <div key={c._id} className="flex items-center justify-between px-6 py-5">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5b5bd6] font-bold text-white">{i + 1}</div>
              <div>
                <p className="font-bold">{c.student?.name}</p>
                <p className="text-sm text-mute">{fmtTime(c.time)}</p>
              </div>
            </div>
            {c.joinLink ? (
              <a href={c.joinLink} target="_blank" rel="noreferrer" className="btn-violet !px-4 !py-2"><Video size={16} /> Join Class</a>
            ) : (
              <span className="text-xs text-mute">No link</span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
