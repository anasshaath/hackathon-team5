# hackathon-team5
## Team development

Use Node.js 22.12+ and npm from the repository root. Install both workspaces with `npm ci`.
Copy `frontend/.env.example` to `frontend/.env` and `service/.env.example` to `service/.env`.
Set a random JWT secret before implementing authentication.

Run `npm run dev:service` and `npm run dev:frontend` in separate terminals.
Open http://localhost:5173 for the SPA or http://localhost:4000/api/health for API readiness.
Run `npm run build` at the root to generate Prisma Client and build both projects.

Set `DATABASE_URL` in `service/.env` to the connection URL for your local or hosted PostgreSQL database. For a new empty database, create the database first. From the repository root, run `npm run db:migrate -w service` to apply the versioned migrations, then `npm run db:generate -w service` to regenerate the client. Run `npm run db:status -w service` to check which migrations have been applied. The six domain tables are defined in `service/prisma/schema.prisma`.

Frontend screens belong in `frontend/src/features/`. Install shadcn components from `frontend/` with `npx shadcn@latest add <component>`. Backend features use the routes, controllers, services and repositories under `service/src/`. Import transport types with `import type` from `@shared/api.types` in either workspace. See API_CONTRACT.md for the wire format.

### Neon PostgreSQL

The Neon CLI pulls credentials into a git-ignored environment file at the repository root. The backend loads root `.env.local`, root `.env`, and then `service/.env`, with existing process variables taking priority. Express uses the pooled `DATABASE_URL`. Prisma migrations use `DATABASE_URL_UNPOOLED` when supplied. Keep both URLs in backend-only environment settings when deploying Express.

With the apps running, `GET /api/health` reads from the categories table and returns HTTP 200 when the backend can query the migrated database, or HTTP 503 when the query fails.

### Certificates

A student who completes every section of a course can get a PDF certificate from `GET /api/student/courses/:courseId/certificate/pdf`, with the same data as JSON at `.../certificate` (see the Certificates section of API_CONTRACT.md). The frontend calls them through `frontend/src/features/learning/certificates.api.ts`. The PDF is drawn by `service/src/lib/certificate/` with the UPORA logo and the brand fonts in `service/assets/fonts/` (SIL Open Font License, licence files included). To review the design without a database or login, run `npm run certificate:preview -w service -- <output-folder>`, which writes English, Arabic and long-text samples.
