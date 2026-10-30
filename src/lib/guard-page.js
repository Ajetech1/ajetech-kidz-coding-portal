import { redirect } from "next/navigation";
import { getSessionUser } from "./auth";
import { AREA_ACCESS, HOME } from "./roles";
import { connectDB } from "./db";
import Notice from "@/models/Notice";

/** For area layouts: authoritative role check against the DB. */
export async function requireArea(area) {
  const user = await getSessionUser();
  if (!user) redirect("/");
  if (!AREA_ACCESS[area].includes(user.role)) redirect(HOME[user.role]);
  await connectDB();
  const q = user.role === "director" ? {} : { audience: user.role };
  const unread = await Notice.countDocuments({ ...q, readBy: { $ne: user._id } });
  return { user: JSON.parse(JSON.stringify(user)), unread };
}
