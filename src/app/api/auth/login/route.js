import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { COOKIE, signToken } from "@/lib/token";
import { HOME } from "@/lib/roles";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { email, password, remember } = await req.json();
    if (!email || !password) return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    await connectDB();
    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");
    const ok = user && (await bcrypt.compare(password, user.password));
    if (!ok) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    if (user.status !== "active")
      return NextResponse.json({ error: "This account is inactive. Contact the Director." }, { status: 403 });

    const token = await signToken({ sub: String(user._id), role: user.role }, !!remember);
    const res = NextResponse.json({ ok: true, role: user.role, redirect: HOME[user.role] });
    res.cookies.set(COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      ...(remember ? { maxAge: 60 * 60 * 24 * 30 } : {}),
    });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
