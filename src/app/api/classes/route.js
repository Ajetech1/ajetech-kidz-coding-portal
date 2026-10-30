import { guard, json } from "@/lib/auth";
import Schedule from "@/models/Schedule";

// Classes for a given date (YYYY-MM-DD), derived from the weekly schedule.
export const GET = guard(["tutor", "student"], async (req, { user }) => {
  const date = new URL(req.url).searchParams.get("date");
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(y, m - 1, d).getDay();
  const q = { dayOfWeek: dow, ...(user.role === "tutor" ? { tutor: user._id } : { student: user._id }) };
  const items = await Schedule.find(q).populate("student", "name").populate("tutor", "name").sort({ time: 1 }).lean();
  return json({ items });
});
