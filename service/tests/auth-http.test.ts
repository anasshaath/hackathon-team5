import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

process.env.DATABASE_URL = "postgresql://test:test@127.0.0.1:1/test";
process.env.JWT_SECRET = "0123456789abcdef0123456789abcdef";
process.env.PORT = "41989";
process.env.FRONTEND_ORIGIN = "http://localhost:5173";
process.env.NODE_ENV = "development";

const { prisma } = await import("../src/lib/prisma.js");
let user: any = null;
(prisma.user as any).create = async ({ data }: any) => {
  if (user) throw Object.assign(new Error("unique"), { code: "P2002" });
  return user = { id: 1, ...data, avatarUrl: null, bio: null, createdAt: new Date("2026-01-01T00:00:00Z"), tokenVersion: 0 };
};
(prisma.user as any).findUnique = async ({ where }: any) => user && (where.email === user.email || where.id === user.id) ? user : null;
await import("../src/index.js");
const base = "http://localhost:41989/api/auth";
const origin = "http://localhost:5173";
const signup = { fullName: " Demo ", email: " TEST@example.com ", password: "password123", passwordConfirmation: "password123" };
const post = (path: string, body: unknown) => fetch(base + path, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify(body) });
const signed = (expiresIn?: number) => jwt.sign({ ver: 0 }, process.env.JWT_SECRET!, { algorithm: "HS256", subject: "1", issuer: "mini-lms-api", audience: "mini-lms-web", ...(expiresIn === undefined ? {} : { expiresIn }) });
let checks = 0;
try {
  let r = await post("/register", { ...signup, role: "admin" }); assert.equal(r.status, 400); assert.equal((await r.json() as any).error.code, "VALIDATION_ERROR"); checks++;
  r = await post("/register", signup); assert.equal(r.status, 201); const body = (await r.json()) as any; assert.equal(body.data.user.role, "student"); assert.equal(body.data.user.email, "test@example.com"); assert.equal("passwordHash" in body.data.user, false); assert.equal("tokenVersion" in body.data.user, false); const cookie = r.headers.get("set-cookie")!; for (const pattern of [/HttpOnly/, /SameSite=Lax/, /Path=\/api/, /Max-Age=3600/]) assert.match(cookie, pattern); assert.doesNotMatch(cookie, /Domain=/); assert.notEqual(user.passwordHash, signup.password); const session = cookie.split(";")[0]; checks++;
  r = await fetch(base + "/me", { headers: { cookie: session } }); assert.equal(r.status, 200); assert.equal((await r.json() as any).data.user.id, 1); checks++;
  r = await post("/register", signup); assert.equal(r.status, 409); assert.equal((await r.json() as any).error.code, "EMAIL_TAKEN"); checks++;
  r = await post("/login", { email: "test@example.com", password: "wrongpass" }); assert.equal(r.status, 401); assert.equal((await r.json() as any).error.code, "INVALID_CREDENTIALS"); checks++;
  r = await post("/login", { email: " TEST@example.com ", password: "password123" }); assert.equal(r.status, 200); assert.match(r.headers.get("set-cookie")!, /lms_token=/); checks++;
  r = await fetch(base + "/logout", { method: "POST", headers: { Origin: origin, cookie: session } }); assert.equal(r.status, 204); assert.match(r.headers.get("set-cookie")!, /Expires=Thu, 01 Jan 1970/); checks++;
  r = await fetch(base + "/me"); assert.equal(r.status, 401); checks++;
  for (const token of [signed(), signed(-10)]) { r = await fetch(base + "/me", { headers: { cookie: `lms_token=${token}` } }); assert.equal(r.status, 401); assert.equal((await r.json() as any).error.code, "UNAUTHENTICATED"); checks++; }
  r = await fetch(base + "/me", { headers: { cookie: `lms_token=${signed(3600)}` } }); assert.equal(r.status, 200); checks++;
  console.log(`${checks} isolated Auth HTTP checks passed (including missing, expired, and valid exp).`);
} catch (error) { console.error(error); process.exitCode = 1; }
finally { await prisma.$disconnect(); process.exit(process.exitCode ?? 0); }
