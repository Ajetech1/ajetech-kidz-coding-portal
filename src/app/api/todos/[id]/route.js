import { guard, json } from "@/lib/auth";
import Todo from "@/models/Todo";

export const PATCH = guard(null, async (req, { user, params }) => {
  const { done } = await req.json();
  await Todo.updateOne({ _id: params.id, user: user._id }, { done: !!done });
  return json({ ok: true });
});

export const DELETE = guard(null, async (_req, { user, params }) => {
  await Todo.deleteOne({ _id: params.id, user: user._id });
  return json({ ok: true });
});
