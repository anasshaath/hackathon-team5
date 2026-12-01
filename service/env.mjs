import { fileURLToPath } from "node:url";
import { config } from "dotenv";

// The Neon CLI writes at the repository root. Express and Prisma run in service/.
config({
  path: ["../.env.local", "../.env", ".env"].map((path) =>
    fileURLToPath(new URL(path, import.meta.url)),
  ),
  quiet: true,
});
