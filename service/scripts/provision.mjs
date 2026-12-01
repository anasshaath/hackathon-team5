// Run after building. Repeatable and non-destructive: existing accounts are never modified.
import { prisma } from '../dist/lib/prisma.js';
import { hashPassword } from '../dist/lib/password.js';
import { email as validEmail, password as validPassword, text } from '../dist/lib/validation.js';

try {
  const target = new URL(process.env.DATABASE_URL);
  if (process.env.CONFIRM_DATABASE_HOST !== target.hostname) throw new Error('Set CONFIRM_DATABASE_HOST to the intended DATABASE_URL hostname before provisioning.');
  const role = process.env.PROVISION_ROLE;
  if (!['instructor', 'admin'].includes(role)) throw new Error('PROVISION_ROLE must be instructor or admin.');
  const email = validEmail(process.env.PROVISION_EMAIL);
  const fullName = text(process.env.PROVISION_NAME, 'fullName', 100);
  const password = validPassword(process.env.PROVISION_PASSWORD, 'password', true);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.role !== role) throw new Error('An existing account has a different role. No account was changed.');
  const user = await prisma.user.upsert({ where: { email }, update: {}, create: { fullName, email, role, passwordHash: await hashPassword(password) } });
  for (const name of (process.env.PROVISION_CATEGORIES ?? '').split(',').map(s => s.trim()).filter(Boolean)) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }
  console.log(`Provisioning complete for ${user.role} account ${user.id}. Existing account details/passwords were preserved.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Provisioning failed.');
  process.exitCode = 1;
} finally { await prisma.$disconnect(); }
