import "dotenv/config";
import bcrypt from "bcryptjs";
import { createLocalUser, getUserByUsername } from "../server/db";

const name = process.env.ADMIN_NAME?.trim();
const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() || undefined;
const password = process.env.ADMIN_PASSWORD;

if (!name || !username || !password) {
  throw new Error("ADMIN_NAME, ADMIN_USERNAME and ADMIN_PASSWORD are required");
}

if (!/^[a-zA-Z0-9._-]{3,64}$/.test(username)) {
  throw new Error("ADMIN_USERNAME must contain 3-64 letters, numbers, dots, dashes or underscores");
}

if (email && !/^\S+@\S+\.\S+$/.test(email)) {
  throw new Error("ADMIN_EMAIL must be a valid email address when provided");
}

if (password.length < 12) {
  throw new Error("ADMIN_PASSWORD must contain at least 12 characters");
}

const existing = await getUserByUsername(username);
if (existing) {
  console.log(`Administrator already exists: ${username}`);
  process.exit(0);
}

const passwordHash = await bcrypt.hash(password, 12);
await createLocalUser({ name, username, email, passwordHash, role: "admin" });
console.log(`Administrator created: ${username}`);
process.exit(0);
