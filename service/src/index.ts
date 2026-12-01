import { app } from './app.js';
import { prisma } from './lib/prisma.js';
import { checkSessionConfiguration } from './lib/token.js';

checkSessionConfiguration();
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL must be configured.');
if (process.env.NODE_ENV === 'production') {
  const origin = process.env.FRONTEND_ORIGIN;
  if (!origin || !origin.startsWith('https://') || new URL(origin).origin !== origin) throw new Error('FRONTEND_ORIGIN must be the exact HTTPS frontend origin in production.');
}
const port = Number(process.env.PORT || 4000);
const server = app.listen(port);
server.once('listening', () => console.log(`Mini LMS API listening on port ${port}`));
server.once('error', () => {
  console.error(`Mini LMS API could not listen on port ${port}. Check whether another server is using it.`);
  void prisma.$disconnect().finally(() => process.exit(1));
});
server.requestTimeout = 30000;
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => {
  server.close(() => { void prisma.$disconnect().finally(() => process.exit(0)); });
  setTimeout(() => process.exit(1), 10000).unref();
});
