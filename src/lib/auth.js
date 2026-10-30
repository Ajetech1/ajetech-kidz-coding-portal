import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { connectDB } from "./db";
import { COOKIE, verifyToken } from "./token";
import User from "@/models/User";

/** Current user document (without password) or null. */
export async function getSessionUser() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  if (!payload?.sub) return null;
  await connectDB();
  const user = await User.findById(payload.sub).lean();
  if (!user || user.status !== "active") return null;
  delete user.password;
  return user;
}

export const json = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

/**
 * Wrap an API handler with role checking.
 * handler(req, { user, params }) ; allowed = array of roles.
 */
export function guard(allowed, handler) {
  return async (req, ctx = {}) => {
    try {
      const user = await getSessionUser();
      if (!user) return fail("Not authenticated", 401);
      if (allowed && !allowed.includes(user.role)) return fail("Forbidden", 403);
      return await handler(req, { user, params: ctx.params || {} });
    } catch (e) {
      console.error(e);
      if (e?.code === 11000) return fail("A record with that value already exists", 409);
      if (e?.name === "ValidationError") return fail(Object.values(e.errors)[0].message, 422);
      return fail(e.message || "Server error", 500);
    }
  };
}

export const serialize = (doc) => JSON.parse(JSON.stringify(doc));
