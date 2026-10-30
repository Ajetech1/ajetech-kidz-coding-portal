import { guard, json, fail } from "@/lib/auth";
import Notice from "@/models/Notice";

export const GET = guard(null, async (_req, { user }) => {
  const q = user.role === "director" ? {} : { audience: user.role };
  const notices = await Notice.find(q).populate("author", "name").sort({ createdAt: -1 }).lean();
  const out = notices.map(({ readBy, ...n }) => ({ ...n, read: (readBy || []).some((id) => String(id) === String(user._id)) }));
  return json({ notices: out });
});

export const POST = guard(["director", "admin"], async (req, { user }) => {
  const b = await req.json();
  if (!b.title || !b.body) return fail("Title and message are required");
  const n = await Notice.create({
    title: b.title, body: b.body, priority: b.priority === "high" ? "high" : "normal",
    audience: b.audience?.length ? b.audience : ["tutor", "student", "admin"], author: user._id,
  });
  return json({ notice: n }, 201);
});
