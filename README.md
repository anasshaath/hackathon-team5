# hackathon-team5
## Team development

Use Node.js 22.12+ and npm from the repository root. Install both workspaces with `npm ci`.
Copy `frontend/.env.example` to `frontend/.env` and `service/.env.example` to `service/.env`.
Set a random JWT secret before implementing authentication.

Run `npm run dev:service` and `npm run dev:frontend` in separate terminals.
Open http://localhost:5173 for the SPA or http://localhost:4000/api/health for API readiness.
Run `npm run build` at the root to generate Prisma Client and build both projects.

For a local development database, run `docker compose up -d postgres`, or point DATABASE_URL at your own PostgreSQL instance. The example URL matches the loopback-only Compose service. The database owner adds the domain models and migrations in `service/prisma/`.

Frontend screens belong in `frontend/src/features/`. Install shadcn components from `frontend/` with `npx shadcn@latest add <component>`. Backend features use the routes, controllers, services and repositories under `service/src/`. Import transport types with `import type` from `@shared/api.types` in either workspace. See API_CONTRACT.md for the wire format.
