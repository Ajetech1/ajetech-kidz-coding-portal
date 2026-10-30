import bcrypt from "bcryptjs";
import { guard, json, fail } from "@/lib/auth";
import User from "@/models/User";

export const POST = guard(null, async (req, { user }) => {
  const { current, next } = await req.json();
  if (!next || next.length < 8) return fail("New password must be at least 8 characters");
  const doc = await User.findById(user._id).select("+password");
  if (!(await bcrypt.compare(current || "", doc.password))) return fail("Current password is incorrect", 401);
  doc.password = await bcrypt.hash(next, 10);
  doc.mustChangePassword = false;
  await doc.save();
  return json({ ok: true });
});
