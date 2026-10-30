import { guard, json } from "@/lib/auth";
import Notice from "@/models/Notice";

// Mark as read (any user).
export const PATCH = guard(null, async (_req, { user, params }) => {
  await Notice.updateOne({ _id: params.id }, { $addToSet: { readBy: user._id } });
  return json({ ok: true });
});

export const DELETE = guard(["director", "admin"], async (_req, { params }) => {
  await Notice.deleteOne({ _id: params.id });
  return json({ ok: true });
});
