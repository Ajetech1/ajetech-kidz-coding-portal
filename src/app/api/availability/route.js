import { guard, json, fail } from "@/lib/auth";
import User from "@/models/User";

export const PUT = guard(["tutor"], async (req, { user }) => {
  const { slots } = await req.json();
  if (!Array.isArray(slots)) return fail("slots must be an array");
  const clean = slots
    .filter((s) => Number.isInteger(s.day) && s.day >= 0 && s.day <= 6 && s.start && s.end && s.start < s.end)
    .map(({ day, start, end }) => ({ day, start, end }));
  await User.updateOne({ _id: user._id }, { availability: clean });
  return json({ ok: true, slots: clean });
});
