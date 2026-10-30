import { guard, json, fail } from "@/lib/auth";
import Schedule from "@/models/Schedule";

export const DELETE = guard(["tutor", "director"], async (_req, { user, params }) => {
  const s = await Schedule.findById(params.id);
  if (!s) return fail("Not found", 404);
  if (user.role === "tutor" && String(s.tutor) !== String(user._id)) return fail("Forbidden", 403);
  await s.deleteOne();
  return json({ ok: true });
});
