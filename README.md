# hackathon-team5
## Team development

Use Node.js 22.12+ and npm from the repository root. Install both workspaces with `npm ci`.
Copy `frontend/.env.example` to `frontend/.env` and `service/.env.example` to `service/.env`.
Set a random backend-only JWT secret (at least 32 random bytes). Authentication is implemented with salted scrypt password hashes and a verified one-hour HttpOnly JWT cookie. The server refuses to start with a missing/placeholder secret.

Run `npm run dev:service` and `npm run dev:frontend` in separate terminals.
Open http://localhost:5173 for the SPA or http://localhost:4000/api/health for API readiness.
Run `npm run build` at the root to generate Prisma Client and build both projects.

Set `DATABASE_URL` in `service/.env` to the connection URL for your local or hosted PostgreSQL database. For a new empty database, create the database first. From the repository root, run `npm run db:migrate -w service` to apply the versioned migrations, then `npm run db:generate -w service` to regenerate the client. Run `npm run db:status -w service` to check which migrations have been applied. The six domain tables are defined in `service/prisma/schema.prisma`.

Frontend screens belong in `frontend/src/features/`. Install shadcn components from `frontend/` with `npx shadcn@latest add <component>`. Backend features use the routes, controllers, services and repositories under `service/src/`. Import transport types with `import type` from `@shared/api.types` in either workspace. See API_CONTRACT.md for the wire format.

### Neon PostgreSQL

The Neon CLI pulls credentials into a git-ignored environment file at the repository root. The backend loads root `.env.local`, root `.env`, and then `service/.env`, with existing process variables taking priority. Express uses the pooled `DATABASE_URL`. Prisma migrations use `DATABASE_URL_UNPOOLED` when supplied. Keep both URLs in backend-only environment settings when deploying Express.

With the apps running, `GET /api/health` reads from the categories table and returns HTTP 200 when the backend can query the migrated database, or HTTP 503 when the query fails.

### Connected application

Public routes: `/`, `/about`, `/courses`, `/courses/:courseId`, `/login`, `/signup`.
Student routes: `/my-courses`, `/learn/:courseId/sections/:sectionId`, `/settings`.
Instructor routes: `/instructor`, `/instructor/courses/new`, `/instructor/courses/:courseId/edit`, `/instructor/courses/:courseId/students`, own PDF previews and `/settings`.
Admin route: `/admin` with real totals and read-only student/instructor/course tables.

Registration always creates students and signs them in. Enrollment and completion persist in PostgreSQL. Course creation saves a draft; publication requires complete metadata, a real uploaded image, category and at least one real PDF. The legacy instructor demo files remain as unreferenced design work; no route imports them, and browser-local demo changes are never sent to the live API.

### Instructor/admin/category provisioning

The database starts empty. There are no shared/default passwords or role-management screens. After verifying the intended database host and applying migrations, run `npm run build -w service`. Set backend-only environment variables `CONFIRM_DATABASE_HOST` (exact hostname from `DATABASE_URL`), `PROVISION_ROLE` (`instructor` or `admin`), `PROVISION_NAME`, `PROVISION_EMAIL`, `PROVISION_PASSWORD`, and optionally `PROVISION_CATEGORIES` (comma-separated names). Then run `npm run db:provision -w service`. Run separately for each required account. Use a unique strong password for each.

The script does not change existing account details, passwords or roles and does not delete data. A role mismatch stops provisioning. Category upserts are repeatable. Remove provisioning variables from the terminal environment afterward. No migration or provisioning script is run automatically on application startup.

### Private file storage

The adapter in `service/src/lib/storage.ts` uses Supabase Storage's REST API; the application database remains PostgreSQL on Neon. Configure `STORAGE_URL`, backend-only `STORAGE_SERVICE_KEY`, `STORAGE_IMAGE_BUCKET`, and `STORAGE_PDF_BUCKET` in the service environment. Create the image bucket as public and the PDF bucket as **private**, with different bucket names. Do not permit anonymous/client uploads or reads of private PDF objects through storage policies. Only Express holds the service key. Bucket privacy is checked on uploads and signed reads; a public PDF bucket fails closed.

Set storage/proxy CORS to permit the exact `FRONTEND_ORIGIN` for browser reads, including GET/HEAD and range requests as supported by your storage deployment. Verify this with your deployed frontend. Images support JPEG/PNG/WebP up to 5 MiB; PDFs support up to 20 MiB. Uploads use generated keys under `users/{id}/{kind}/`, check signatures/types/sizes, and reject arbitrary URLs and other users' files. PDF reads require enrollment or instructor ownership and issue five-minute signed URLs. Missing credentials/provider failures return `503 STORAGE_UNAVAILABLE`; no upload success is simulated.

The viewer uses the browser's native PDF renderer, with an explicit open-PDF fallback and reload action; it renews signed URLs before expiry. Verify the actual PDF flow on your target browsers and mobile devices. PDF.js is not installed.

### Production deployment

Build from the repository root with `npm run build`. Use `VITE_API_BASE_URL=/api` for the production frontend build (omit it to use the same default). Set backend `NODE_ENV=production`, `FRONTEND_ORIGIN` to the exact HTTPS public origin, a strong `JWT_SECRET`, `DATABASE_URL`, optional migration-only `DATABASE_URL_UNPOOLED`, storage variables and `PORT`. Start with `npm start`. Express serves `frontend/dist`, handles frontend deep links and keeps unknown `/api` paths as JSON 404s. Keep both built workspaces, generated Prisma runtime and `service/env.mjs` in the deployment artifact. Terminate HTTPS at your hosting platform; use the same public origin for frontend and API.

Apply versioned migrations to the confirmed deployment database separately before startup. Do not commit environment files or reuse the generated local development secret for production. Cookies are Secure in production. Auth responses are never cached; public browsing works with stale cookies. Password changes revoke prior sessions; logout clears the current cookie. Authentication/upload limits are per process; configure shared limits at the gateway for multiple replicas. Configure your gateway's request/upload and timeout limits consistently. The app does not trust arbitrary forwarded IP headers.

Run `npm test` for the Node regression suite and `npm run build` for both TypeScript checks and production output. Tests cover HTTP session behavior, strict input validation, role/ownership failures, public DTO privacy, JWT verification, session invalidation, progress calculation and bounded uploads. Session tests use explicit test-only repository doubles and do not seed or mutate your database. Real storage transfers, database concurrency and a full publish/enroll/read browser demo require a configured environment and remain release checks. There is no lint script or separate lint configuration.

`SCENARIO.md` is not present in this checkout. `AGENTS.md`, API_CONTRACT.md v2 and the transport types were used as the available requirements.
