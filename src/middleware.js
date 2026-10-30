import { NextResponse } from "next/server";
import { COOKIE, verifyToken } from "@/lib/token";
import { AREA_ACCESS, HOME } from "@/lib/roles";

// Coarse gate: needs a valid token, and the role must be allowed in that area.
// Layouts re-check against the database (role changes by a Director apply immediately).
export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE)?.value;
  const payload = token ? await verifyToken(token) : null;

  if (pathname === "/" || pathname === "/login") {
    if (payload?.role) return NextResponse.redirect(new URL(HOME[payload.role], req.url));
    return NextResponse.next();
  }

  if (!payload) {
    const url = new URL("/", req.url);
    return NextResponse.redirect(url);
  }

  const area = pathname.split("/")[1];
  const allowed = AREA_ACCESS[area];
  if (allowed && !allowed.includes(payload.role)) {
    return NextResponse.redirect(new URL(HOME[payload.role], req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/login", "/tutor/:path*", "/director/:path*", "/admin/:path*", "/student/:path*"] };
