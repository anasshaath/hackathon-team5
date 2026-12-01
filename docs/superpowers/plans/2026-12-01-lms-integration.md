# LMS integration plan

Owner: Codex, integration and implementation across `frontend/src`, `service/src`, tests and run documentation. Preserve the database schema, migrations, installed versions and API v2. No deployment, database reset, or simulated live writes.

The supplied AGENTS.md, API_CONTRACT.md and transport types define the design. SCENARIO.md is absent. Preserve UPORA's theme and use the current React/Vite and Express/Prisma structure.

1. Reproduce missing authentication/protected endpoints with HTTP regression tests. Implement strict validation, scrypt password hashes, verified cookie JWT sessions, Origin enforcement and profile/password settings through repositories/services/controllers.
2. Implement public/private course endpoints, publication, section ordering, enrollment and progress, enforcing role/ownership and transactions. Keep private storage behind an adapter; missing provider configuration fails closed.
3. Connect catalog/details, instructor editor, learning, My Courses, settings and read-only admin routes to the typed API. Remove the reachable mock instructor workflow. Add session-aware guards and role navigation.
4. Verify security regressions, typechecks and production builds. Review private data exposure, concurrency, stale session handling, deep links and failure states. Document external configuration and any checks that cannot be run.

Acceptance: public routes remain public; auth endpoints replace 404s; student-only registration; protected routes reject missing/invalid credentials; public DTOs contain no PDFs; writes use current verified roles; persisted completion is idempotent; builds pass. External storage and real browser/database verification must be reported honestly.

## Handoff

Implemented the planned API and routed screens on `fix/lms-integration`. Kept schema/migrations, installed dependencies and transport contract unchanged. Existing unrelated deletion of `AGENTS` was preserved. No migration, provisioning, account creation, deployment or push was performed.

Verification: final `npm test` builds both workspaces and passes 30 Node tests. `git diff --check` passed. Live database health and empty public course/category queries returned 200. Session tests explicitly use repository doubles; they do not establish real database transaction behavior. Independent review findings were fixed, including publication races, editor state loss, settings feedback, fabricated public instructor counts and oversized uploads. A subsequent full run exposed an intermittent chunked-upload reset; uploads now retain bounded bytes and drain the request before returning JSON 413.

Preview: frontend on localhost:5173 uses the updated API on localhost:4108. The pre-existing localhost:4000 process was left untouched. Local service configuration includes a generated ignored JWT secret. Production needs a separate strong secret.

Release blockers: storage credentials/buckets/CORS are not configured; categories and instructor/admin accounts need controlled provisioning; real PDF upload/publication/enrollment/reading and database concurrency still need end-to-end verification. Browser QA stopped because Computer Use could not confidently verify the current browser URL. Native PDF rendering is used with explicit open/retry controls; PDF.js is not installed. README includes deployment and provisioning instructions. No lint script exists.

## GitHub integration follow-up

The user requested fetching/pushing the project and explicitly selected both `main` and `feature/admin-user-management`. This authorizes the incoming certificates and admin account-management scope in API contract v2.2. Local implementation was checkpointed at `8f1e0e6`; latest main (`385fa53`) was merged at `a248001`. The admin branch (`0f1f4f3`) is integrated afterward. No live accounts or database schemas are changed by this source merge.

Resolve overlaps by keeping the verified live course/auth/progress implementation, adding certificate routes/downloads, and exposing incoming account forms at `/admin/accounts` beside the totals/course overview. Preserve incoming mock previews as separate unmounted design files. Share authentication middleware, JWT validation and password helpers; verify historical password formats for compatibility. Re-run both builds, the expanded regression suite and the incoming isolated auth checks before the final merge commit/push. Exclude the unrelated `AGENTS` deletion and generated local secrets. The dependency audit's existing Prisma/effect advisory chain is documented in README; no forced major-version downgrade is performed.
