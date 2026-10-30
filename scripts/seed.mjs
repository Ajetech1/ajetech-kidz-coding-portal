// Usage: npm run seed   (reads MONGODB_URI from .env.local)
import fs from "fs";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

if (fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI missing");
const PASSWORD = process.env.SEED_PASSWORD || "Password123!";

const User = mongoose.model("User", new mongoose.Schema({}, { strict: false, timestamps: true }), "users");
await mongoose.connect(uri);
const hash = await bcrypt.hash(PASSWORD, 10);

async function upsert(doc) {
  await User.updateOne({ email: doc.email }, { $set: { ...doc, status: "active" }, $setOnInsert: { password: hash } }, { upsert: true });
  return User.findOne({ email: doc.email });
}

const director = await upsert({ name: "Director Account", email: "director@kidztech.local", role: "director" });
await upsert({ name: "Admin Account", email: "admin@kidztech.local", role: "admin" });
const tutor = await upsert({ name: "Jeleel Ajetunmobi", email: "tutor@kidztech.local", role: "tutor" });
for (const [name, email, course] of [["Uche Igboanuze", "uche@kidztech.local", "Python"], ["Sisian Etukudo", "sisian@kidztech.local", "Scratch"]]) {
  await upsert({ name, email, role: "student", course, tutor: tutor._id });
}
console.log(`Seeded. Default password for new accounts: ${PASSWORD}\n  director@kidztech.local\n  admin@kidztech.local\n  tutor@kidztech.local\n  uche@kidztech.local / sisian@kidztech.local`);
await mongoose.disconnect();
