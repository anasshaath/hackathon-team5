/**
 * Creates an admin account. Repeatable and non-destructive: an existing account is
 * never changed. Usage (from the repository root, PowerShell):
 *
 *   $env:ADMIN_EMAIL = "admin@example.com"
 *   $env:ADMIN_PASSWORD = "<at least 8 characters>"
 *   $env:ADMIN_NAME = "Site Admin"            # optional
 *   npm run admin:create -w service
 *
 * It writes to DATABASE_URL. A database that is not on this computer additionally
 * needs:  npm run admin:create -w service -- --allow-remote
 */
import { prisma } from "../src/lib/prisma.js";
import { hashPassword } from "../src/lib/password.js";
import * as rules from "../src/lib/account-validation.js";
import { HttpError } from "../src/lib/http-error.js";

async function main(): Promise<number> {
  const target = new URL(process.env.DATABASE_URL ?? "");
  console.log(`Target database: ${target.host}${target.pathname}`);
  if (!["localhost", "127.0.0.1", "[::1]"].includes(target.hostname) && !process.argv.includes("--allow-remote")) {
    console.error("This is not a local database. Check it is the one you mean, then run again with --allow-remote.");
    return 1;
  }

  const input = rules.parseBody(
    {
      fullName: process.env.ADMIN_NAME || "Site Admin",
      email: process.env.ADMIN_EMAIL ?? "",
      password: process.env.ADMIN_PASSWORD ?? "",
    },
    { fullName: rules.fullName, email: rules.email, password: rules.newPassword },
    ["fullName", "email", "password"],
  );

  const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { role: true } });
  if (existing) {
    console.log(`An account with this email already exists (role: ${existing.role}). Nothing was changed.`);
    return existing.role === "admin" ? 0 : 1;
  }
  const admin = await prisma.user.create({
    data: { role: "admin", fullName: input.fullName, email: input.email, passwordHash: await hashPassword(input.password) },
    select: { id: true },
  });
  console.log(`Admin account created (id ${admin.id}).`);
  return 0;
}

try {
  process.exitCode = await main();
} catch (error) {
  if (error instanceof HttpError) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD correctly:", error.fields);
  } else {
    console.error(error instanceof Error ? error.message : error);
  }
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
