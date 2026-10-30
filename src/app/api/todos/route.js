import { guard, json, fail } from "@/lib/auth";
import Todo from "@/models/Todo";

export const GET = guard(null, async (_req, { user }) => json({ todos: await Todo.find({ user: user._id }).sort({ done: 1, createdAt: -1 }).lean() }));

export const POST = guard(null, async (req, { user }) => {
  const { text } = await req.json();
  if (!text?.trim()) return fail("Text is required");
  return json({ todo: await Todo.create({ user: user._id, text }) }, 201);
});
