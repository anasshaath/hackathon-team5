# Mini LMS API Contract

Version: 2.2. Date: 2026-12-01. Replaces v1.

v2.2: admin account management. Admins can view, create, edit and delete student and instructor accounts through /admin/users. This replaces the read-only admin rule for accounts only; courses stay read-only for admins. CORS now allows DELETE. Admin accounts are created with the service's admin:create script, never through the API.

v2.1 (additive): certificates of completion. Two student endpoints under /student/courses/:courseId/certificate, the Certificate type and the COURSE_NOT_COMPLETED error code. No schema change; certificates are generated on demand from enrollment and completion data.

## Authority, scope, and breaking changes

SCENARIO.md is the supplied product scenario; AGENTS.md sets implementation rules; shared/api.types.ts contains the matching transport types. This revision implements the scenario's public catalog, registration, drafts/sections, enrollment/progress, settings, uploads and read-only admin tables.

Breaking changes: integer IDs replace UUIDs; role values are student/instructor/admin; fullName replaces name; instructor replaces teacher; public course reads require no login; course creation creates a draft; explicit publication replaces immediate publication; sections are real database resources, not frontend samples. Existing v1 clients and schema must be updated together.

JWT HttpOnly-cookie authentication remains selected. Exact routes, limits, sorting, storage interface, progress rounding and token-version invalidation are implementation decisions made to turn the scenario into a usable contract. Do not present them as extra requirements from the original scenario.

## Conventions and environment

- Local API base: http://localhost:4000/api. Browser origin: http://localhost:5173.
- All paths below are relative to /api. Use camelCase JSON and lowercase role values.
- IDs are positive PostgreSQL int32 values, 1–2147483647. JSON IDs are numbers. Path/query IDs are decimal digit strings parsed/validated to integers; signs, decimals, empty strings and out-of-range values fail 400 VALIDATION_ERROR.
- Dates are UTC ISO 8601 strings. Nullable profile/draft fields are explicitly null, not omitted.
- Success: { "data": ... }. Error: { "error": { "code": "...", "message": "...", "fields": { "field": ["message"] } } }. fields is optional.
- Only logout returns 204 with no response body. Every other success returns the specified JSON shape.
- Strict JSON objects: reject unknown keys. Reject arbitrary role/email/owner/publication fields instead of silently accepting privileged input.
- GET requests have no body. No pagination/search in this version; categoryId is the only catalog filter. Return all demo records. Empty collections are [] with 200.
- Courses/enrollments: createdAt/enrolledAt descending, then id ascending. Sections: position ascending. Categories: name ascending, then id. Admin user lists: createdAt descending, then id. Course-student lists: fullName ascending, then studentId.
- API responses use Cache-Control: no-store. Dates in examples are illustrative, not seed requirements.
- No payments, quizzes, chat, password reset, course/section deletion, unpublish, role/category management, search or completion-badge endpoints. The only deletion is an admin deleting a student or instructor account (Admin section). Certificates are limited to the two read-only endpoints in the Certificates section.

| App | Variable | Purpose/default |
| --- | --- | --- |
| React | VITE_API_BASE_URL | http://localhost:4000/api, no trailing slash; public. |
| Express | PORT | 4000. |
| Express | FRONTEND_ORIGIN | http://localhost:5173, no trailing slash. |
| Express | DATABASE_URL | Backend-only PostgreSQL connection string. |
| Express | JWT_SECRET | Backend-only random signing key. |
| Express | NODE_ENV | development locally; production for HTTPS deployment. |
| Express | Storage provider configuration | Backend-only credentials and configured image/PDF URL origins and namespaces. |

Keep frontend/backend on localhost consistently; do not mix with 127.0.0.1. Fix the Vite port. Provider-specific storage environment names are selected once by the upload owner and recorded in .env.example, not invented separately by each agent.

## Authentication, cookies, and request protection

### JWT and password sessions

- Sign HS256. JWT_SECRET must contain at least 32 random bytes of entropy.
- Claims: sub = decimal-string user ID; iss = mini-lms-api; aud = mini-lms-web; iat and exp in seconds; exp = iat + 3600; ver = user's token_version integer.
- Verify signature, HS256 allowlist, issuer, audience, expiry and subject format. Load the current database user and compare ver to token_version; use the current database role.
- Missing/invalid/expired tokens, missing users, or stale versions fail protected calls with 401 UNAUTHENTICATED.
- Add users.token_version INTEGER NOT NULL DEFAULT 0 as an explicit addition to the source DBML. Atomically increment it on password change; issue a fresh token/cookie to the caller. Other sessions then fail verification.
- No refresh tokens. Expiry requires login again. No token in JSON, URLs, frontend storage, logs or Authorization headers.
- Registration signs in the new student. Login replaces an existing cookie. Password change renews the caller's cookie.
- Logout clears the browser cookie; it does not increment token_version or revoke a copied JWT. Password change invalidates older versions.

### Cookie and CORS

| Setting | Value |
| --- | --- |
| Cookie | lms_token |
| HttpOnly | true |
| Path | /api |
| Domain | Omitted; host-only |
| SameSite | Lax |
| Lifetime | Max-Age 3600 seconds; Express maxAge 3600000 milliseconds |
| Secure | false only for local HTTP; true for deployed HTTPS |
| Browser credentials | include for every API request |
| CORS origin | Exactly FRONTEND_ORIGIN, never wildcard |
| CORS credentials | true |
| CORS methods | GET, POST, PUT, PATCH, DELETE, OPTIONS |
| CORS request headers | Content-Type |

OPTIONS preflights do not require auth or perform mutations; allowed preflights return 204. Use Vary: Origin where appropriate. Default deployment is HTTPS with same-site frontend/API origins. An unrelated-domain deployment requires a coordinated cookie/CSRF configuration change; do not silently loosen cookies.

Every POST/PUT/PATCH under /api, including register/login/logout/uploads, requires Origin exactly equal to FRONTEND_ORIGIN. Reject missing/null/unexpected origins with 403 UNTRUSTED_ORIGIN before mutation. Manual test tools must set the trusted Origin. CORS is not an authorization/CSRF replacement.

JSON-body endpoints require application/json, optionally charset. Reject unsupported media with 415, malformed JSON with 400 INVALID_JSON; JSON body limit 16 KiB. Endpoints marked "no body" require no Content-Type. /uploads alone uses multipart/form-data as specified below.

On startup, call /auth/me before deciding protected-route access. A 401 means signed out; network/500 means retry/error. Public catalog works without a session, even with a stale cookie: public handlers do not require JWT validation. Protected 401 clears private state; 403 displays a permission error. Logout clears frontend private state after backend success; on network failure show a retry because the cookie might remain.

## Models and privacy

Use the exact types in shared/api.types.ts.

- SafeUser: id, fullName, email, role, phone, avatarUrl, bio, createdAt. Never passwordHash or tokenVersion.
- InstructorPublic: id, fullName, avatarUrl, bio. No email/phone.
- CourseSummary: id, title, description, imageUrl, category, instructor, sectionCount, createdAt. Description/image/category may be null for drafts in private/admin responses; published courses have all three.
- CourseDetails: CourseSummary plus ordered SectionSummary array. A SectionSummary has id, title, position, never pdfUrl.
- ManagedCourse: CourseSummary plus isPublished, studentCount and InstructorSection array. InstructorSection adds the private canonical pdfUrl for the owning instructor's editor.
- SectionContent: section metadata, courseId, five-minute signed pdfUrl, expiresAt, nextSectionId and completedAt. Owner-instructor completedAt is null.
- CourseProgress: courseId, completedSections, totalSections, progressPercent, nextSectionId. nextSectionId is the first incomplete section by position or null when complete.
- EnrollmentProgress: id, enrolledAt, course summary, progress and ordered section completion states.
- Admin table rows intentionally include the scenario's personal/contact fields only for admin; do not reuse those DTOs for public/instructor responses.

## Endpoint summary

All write endpoints require trusted Origin. "Owner" always means the authenticated instructor owns the target course. Every endpoint can return 500 INTERNAL_ERROR. Endpoint-specific response type names below include the outer data envelope.

| Method | Path | Access | Success | Response type |
| --- | --- | --- | --- | --- |
| POST | /auth/register | Public | 201 | AuthResponse |
| POST | /auth/login | Public | 200 | AuthResponse |
| GET | /auth/me | Authenticated | 200 | AuthResponse |
| POST | /auth/logout | JWT optional | 204 | No body |
| GET | /categories | Public | 200 | CategoriesResponse |
| GET | /courses | Public | 200 | CoursesResponse |
| GET | /courses/:courseId | Public; published only | 200 | CourseResponse |
| POST | /courses/:courseId/enroll | student | 200 | EnrollmentResponse |
| GET | /courses/:courseId/sections/:sectionId | Enrolled student or owner | 200 | SectionResponse |
| GET | /student/courses | student | 200 | StudentCoursesResponse |
| PUT | /student/courses/:courseId/sections/:sectionId/completion | Enrolled student | 200 | CompletionResponse |
| GET | /student/courses/:courseId/certificate | Enrolled student, course complete | 200 | CertificateResponse |
| GET | /student/courses/:courseId/certificate/pdf | Enrolled student, course complete | 200 | application/pdf body |
| GET | /instructor/courses | instructor | 200 | InstructorCoursesResponse |
| POST | /instructor/courses | instructor | 201 | ManagedCourseResponse |
| GET | /instructor/courses/:courseId | Owner | 200 | ManagedCourseResponse |
| PATCH | /instructor/courses/:courseId | Owner | 200 | ManagedCourseResponse |
| POST | /instructor/courses/:courseId/sections | Owner | 201 | ManagedSectionResponse |
| PATCH | /instructor/courses/:courseId/sections/:sectionId | Owner | 200 | ManagedSectionResponse |
| PUT | /instructor/courses/:courseId/section-order | Owner | 200 | SectionOrderResponse |
| POST | /instructor/courses/:courseId/publish | Owner | 200 | ManagedCourseResponse |
| GET | /instructor/courses/:courseId/students | Owner | 200 | CourseStudentsResponse |
| PATCH | /users/me | student or instructor | 200 | AuthResponse |
| POST | /users/me/password | student or instructor | 200 | AuthResponse |
| POST | /uploads | student or instructor; kind restrictions | 201 | UploadResponse |
| GET | /admin/stats | admin | 200 | AdminStatsResponse |
| GET | /admin/students | admin | 200 | AdminStudentsResponse |
| GET | /admin/instructors | admin | 200 | AdminInstructorsResponse |
| GET | /admin/courses | admin | 200 | AdminCoursesResponse |
| GET | /admin/users/:userId | admin | 200 | AdminUserResponse |
| POST | /admin/users | admin | 201 | AdminUserResponse |
| PATCH | /admin/users/:userId | admin | 200 | AdminUserResponse |
| DELETE | /admin/users/:userId | admin | 200 | AdminDeleteUserResponse |

## Auth endpoints

### POST /auth/register

Body: RegisterRequest. Required fullName, email, password, passwordConfirmation; optional phone.

~~~json
{
  "fullName": "Demo Student",
  "email": "student@example.com",
  "password": "demo-password",
  "passwordConfirmation": "demo-password",
  "phone": null
}
~~~

- fullName: trim, 1–100 characters. email: trim/lowercase, valid email shape, max 254 characters; same normalization in seeds/login.
- New password: at least 8 characters and at most 72 UTF-8 bytes. Do not trim passwords. Confirmation must match exactly. Apply the same policy to password changes; it avoids bcrypt truncation if bcrypt is used.
- phone: optional null or trimmed nonempty string up to 30 characters.
- role is always student. Reject role, instructorId, id, tokenVersion and any unknown keys.
- Create a secure hash and version 0. Unique email conflicts return 409 EMAIL_TAKEN with a safe message. Do not insert duplicate users under concurrent requests.
- 201 AuthResponse plus JWT cookie; signup also logs in.

Example AuthResponse:

~~~json
{
  "data": {
    "user": {
      "id": 1,
      "fullName": "Demo Student",
      "email": "student@example.com",
      "role": "student",
      "phone": null,
      "avatarUrl": null,
      "bio": null,
      "createdAt": "2026-12-01T08:00:00.000Z"
    }
  }
}
~~~

### POST /auth/login

Body: LoginRequest containing email and password only. Email uses registration normalization. Password is nonempty and at most 72 UTF-8 bytes, preserved exactly. Wrong password/unknown email both return 401 INVALID_CREDENTIALS with "Invalid email or password." Success: 200 AuthResponse and JWT cookie. Never take a role from the browser.

### GET /auth/me

No body. 200 AuthResponse from current database profile. Do not extend the one-hour token lifetime. Protected 401 rules apply.

### POST /auth/logout

No body. Idempotent: return 204 with no content and clear the same cookie scope/options whether cookie is valid, missing or expired. Trusted Origin is still required.

## Public browsing

### GET /categories

No body/query. 200 { data: { categories: Category[] } }. Categories are manually provisioned; no create/update/delete endpoints.

### GET /courses

Optional query categoryId as a positive integer; no other filters in this version. Return 200 { data: { courses: CourseSummary[] } }, only is_published=true. Unknown valid categoryId returns []; malformed categoryId returns 400. Never include drafts even for a signed-in owner/admin. Admins/instructors use their dedicated endpoints for drafts.

### GET /courses/:courseId

No body. Return 200 { data: { course: CourseDetails } }. Unknown course or draft returns 404 NOT_FOUND to every caller through this public endpoint. Include instructor bio, category, image and ordered section titles/IDs/positions, but no PDF URLs or learner progress.

~~~json
{
  "data": {
    "course": {
      "id": 10,
      "title": "JavaScript Basics",
      "description": "Learn variables and functions.",
      "imageUrl": "https://images.example.com/users/2/courseImage/example.webp",
      "category": { "id": 1, "name": "Programming" },
      "instructor": { "id": 2, "fullName": "Demo Instructor", "avatarUrl": null, "bio": "Web developer." },
      "sectionCount": 1,
      "createdAt": "2026-12-01T08:00:00.000Z",
      "sections": [{ "id": 100, "title": "Introduction", "position": 1 }]
    }
  }
}
~~~

Example domains are placeholders, not a selected storage provider or permission to accept arbitrary external URLs.

## Enrollment, PDFs, and student progress

### POST /courses/:courseId/enroll

student only; no body. Course must exist and be published, otherwise 404. Free enrollment; no payment. Upsert under UNIQUE(student_id, course_id). First and repeated requests both return 200 EnrollmentResponse with the same enrollment ID/original enrolledAt. Do not reset existing completion. Instructor/admin return 403.

EnrollmentResponse data contains enrollment: { id, courseId, enrolledAt }. Course/student IDs come from the path/verified identity, never the body.

### GET /courses/:courseId/sections/:sectionId

Authenticate first; section must belong to course or 404. For student, course must be published and the student enrolled; for instructor, they must own the course (draft or published is allowed); admin and other instructors return 403. No public PDF access.

Return 200 { data: { section: SectionContent } }. pdfUrl is a signed private-object read URL lasting 300 seconds; expiresAt describes its UTC expiry. It is a temporary access capability, not a canonical database URL. Do not return PDF binary in the JSON endpoint. The frontend uses PDF.js and reacquires a URL from this same endpoint if expired. Configure storage CORS/range support for the chosen viewer. nextSectionId is the next section in position order, independent of completion; null at the end. completedAt is the requesting student's stored completion or null; always null for instructor.

### GET /student/courses

student only. Return 200 { data: { enrollments: EnrollmentProgress[] } } for only the current user's enrolled published courses. Each enrollment includes id, enrolledAt, course, progress, and sectionCompletions: an ordered array of { sectionId, completedAt } states. No enrollment means [].

Progress calculation: count current course sections and this student's distinct completed matching sections; progressPercent = round(completedSections / totalSections * 100, 2). Zero sections means 0. nextSectionId is the first incomplete in current position order, or null when all are complete. Continue opens nextSectionId; for completed courses offer a review/open-first-section action. No separate last-viewed/scroll persistence is promised.

### PUT /student/courses/:courseId/sections/:sectionId/completion

student only, no body. Course must be published, student enrolled, and section must belong to course. Missing course/section or wrong relationship returns 404; missing enrollment returns 403. Upsert completion under composite key (student_id, section_id); repeat calls preserve completedAt and never increment a duplicate count. No un-complete operation.

200 { data: { sectionId, completedAt, progress: CourseProgress } }. Marking complete and returning updated progress must reflect a consistent database state. Do not trust a frontend percentage or total.

## Certificates

A certificate of completion is generated on demand; nothing is stored. A student qualifies for a course when the course is published, the student is enrolled, and every current section has the student's completion record (the same rule as progressPercent 100). Both endpoints apply the same checks in this order: authenticate (401), student role (403 FORBIDDEN for instructor/admin), courseId validation (400), unknown or draft course (404), no enrollment (403 FORBIDDEN), incomplete course (403 COURSE_NOT_COMPLETED). The error message reports the done/total section counts for display; clients branch on the code.

Rules that follow from generating on demand:
- certificateNumber is stable per enrollment: "UPR-" + 4-digit course ID + "-" + 6-digit enrollment ID, e.g. UPR-0012-000245.
- completedAt is the latest completedAt among the course's current sections for this student.
- studentName is the student's current fullName, so a name corrected in Settings appears on the next download.
- Adding a section to a published course withholds the certificate until the student completes it; completedAt then moves to that completion.

### GET /student/courses/:courseId/certificate

student only, no body. 200 CertificateResponse:

~~~json
{
  "data": {
    "certificate": {
      "certificateNumber": "UPR-0012-000245",
      "courseId": 12,
      "courseTitle": "JavaScript Basics",
      "studentName": "Layla Haddad",
      "instructorName": "Omar Khalil",
      "totalSections": 2,
      "completedAt": "2026-11-30T17:45:00.000Z"
    }
  }
}
~~~

### GET /student/courses/:courseId/certificate/pdf

student only, no body. 200 with Content-Type application/pdf: one A4 landscape page in the UPORA brand (design.md) with the same data as the JSON endpoint. Content-Disposition is inline by default, so the PDF can open in a tab; the query download=1 makes it an attachment. The filename is upora-certificate-{courseId}.pdf. Errors use the JSON error envelope. Student names and course titles may be Arabic, English or mixed; the server bundles Plus Jakarta Sans and IBM Plex Sans Arabic and applies the Unicode bidirectional algorithm. Text in other scripts is not supported by the bundled fonts.

The browser either opens the URL directly (the lms_token cookie is sent because the API is same-site) or fetches it as a Blob with credentials: include to keep errors in the UI.

## Instructor course management

All endpoints below require instructor role and ownership for existing courses. Unknown target is 404; another instructor's existing resource is 403. Check section-to-course relationship too. Derive instructorId from auth, never a payload. These endpoints may return drafts/private metadata to the owner.

### GET /instructor/courses

No body/query. 200 { data: { courses: InstructorCourseSummary[] } }. Own courses only, including drafts/published with isPublished and per-course studentCount. The summary does not need full sections/PDF URLs.

### POST /instructor/courses

Body CreateCourseRequest: required title (trimmed 1–120); optional description (null or trimmed 1–2000), imageUrl (null or owned uploaded image URL), categoryId (null or existing integer category). Missing optional draft fields become null. Unknown keys, isPublished, sections, instructorId and owner are rejected. 201 ManagedCourseResponse; isPublished=false, studentCount=0, sections=[].

~~~json
{ "title": "JavaScript Basics", "description": null, "imageUrl": null, "categoryId": null }
~~~

### GET /instructor/courses/:courseId

No body. 200 ManagedCourseResponse, including ordered InstructorSection entries. Their pdfUrl is a canonical private URL for editor state; playback must request a signed URL through the protected section endpoint.

### PATCH /instructor/courses/:courseId

Body UpdateCourseRequest: nonempty subset of title, description, imageUrl, categoryId. Same validation as creation. Cannot set isPublished or owner. For an already published course, description/imageUrl/categoryId cannot be cleared; enforce publication invariants. 200 ManagedCourseResponse, retaining isPublished.

### POST /instructor/courses/:courseId/sections

Body CreateSectionRequest: title (trim 1–120), pdfUrl (canonical private URL from the caller's sectionPdf upload). Reject client position/id/courseId. Append as last position, >=1. Allocate append position safely under concurrency, backed by UNIQUE(course_id, position); a conflicted append may return 409 CONFLICT for client refetch/retry. 201 { data: { section: InstructorSection } }.

### PATCH /instructor/courses/:courseId/sections/:sectionId

Nonempty subset of title and pdfUrl under the same rules. Do not accept position; use reorder endpoint. 200 { data: { section: InstructorSection } }. Existing completion remains associated with this section ID, including when its PDF is replaced. This is a chosen MVP rule, not document-version tracking.

### PUT /instructor/courses/:courseId/section-order

Body { sectionIds: number[] }, containing every current section ID exactly once in the desired order. No omissions, duplicates, foreign IDs, or extras; otherwise 400 VALIDATION_ERROR. Empty array is valid only for a course with no sections. In one transaction assign consecutive positions 1..N while preserving UNIQUE(course_id, position); temporary positions may be necessary. Reject/rollback concurrent inconsistencies with 409 CONFLICT. 200 { data: { sections: InstructorSection[] } }, in the new order.

### POST /instructor/courses/:courseId/publish

No body. Require nonempty title/description, uploaded imageUrl, existing category, and at least one section with valid private PDF. Missing requirements return 400 VALIDATION_ERROR with fields such as description, imageUrl, categoryId or sections. Set isPublished=true; 200 ManagedCourseResponse. Repeated publish is idempotent. Public reads must see it immediately after success. No admin approval or unpublish operation.

Instructors may add/edit/reorder sections on their published courses. Progress uses the current section count: adding a section can lower existing percentages; reordering or replacing content does not delete completion records. Deletion is excluded.

### GET /instructor/courses/:courseId/students

No body. 200 { data: { students: CourseStudent[] } }, one row per enrollment with studentId, fullName, enrolledAt, completedSections, totalSections, progressPercent. No student emails/phone/password data needed here. Empty course returns []. Query only enrollments of this instructor's course; do not expose other students.

## Settings

### PATCH /users/me

student or instructor only. Nonempty subset: fullName (trim 1–100), phone (null or trim 1–30), bio (null or trim 1–1000), avatarUrl (null or caller-owned avatar upload URL). Reject email, role, password, tokenVersion, id and unknown keys. 200 AuthResponse with updated SafeUser. Email is immutable. Admin settings mutation is out of scope and forbidden.

### POST /users/me/password

student or instructor only. Body { currentPassword, newPassword, newPasswordConfirmation }. Current password is nonempty, max 72 UTF-8 bytes; new password follows signup policy; confirmation must match. Wrong current password returns 400 CURRENT_PASSWORD_INVALID, not 401 (the user is authenticated). Unknown fields are rejected.

Atomically update the hash and increment token_version. Issue a fresh one-hour cookie containing the new version; 200 AuthResponse. Existing tokens on other devices fail 401 on their next protected request. No password hashes/versions are returned. No forgotten-password endpoint.

## Uploads and media ownership

### POST /uploads

Authenticated student or instructor; admin forbidden. Multipart fields exactly kind and file (one file). kind is courseImage, avatar or sectionPdf.
- avatar: student/instructor; JPEG/PNG/WebP up to 5 MiB.
- courseImage: instructor only; JPEG/PNG/WebP up to 5 MiB.
- sectionPdf: instructor only; PDF up to 20 MiB.
- Validate type/signature and size server-side; reject unsupported kinds/content types, mismatched bytes, extra files/fields and SVG/executable types.
- Use server-generated random object keys in the caller's namespace, such as users/{id}/{kind}/{random-key}; never trust original filenames or a browser-supplied owner.
- Stream/limit uploads instead of applying the 16 KiB JSON limit. Allow only bounded multipart overhead (64 KiB beyond the relevant file limit).
- Send bytes to a storage service. Images are public; PDFs are private. Save only canonical service URLs into application rows; no database blobs, local-only temporary file URLs or expiring signed URLs.
- Return 201 { data: { upload: { kind, url } } }. url is canonical. It is not a PDF read authorization.
- Metadata/section/profile endpoints accept only URLs under the configured provider origin/bucket/kind/owner namespace. Verify the object exists and its server-controlled metadata matches kind/owner; never fetch arbitrary remote URLs. Another user's object or wrong kind is 400 VALIDATION_ERROR.
- Owner may reuse their uploaded object in multiple own courses. Deleting orphan objects is outside this deadline; do not silently delete objects referenced elsewhere.
- Fail real provider errors with 503 STORAGE_UNAVAILABLE; do not return a fabricated successful URL.
- Signed PDF requests must be restricted to the exact object with GET access and a five-minute lifetime. Storage credentials remain backend-only.

The provider is deliberately unspecified. The upload owner chooses one service with private objects and signed reads, documents credentials/CORS setup, and implements the common adapter. This unresolved provider selection must not change the agreed HTTP interface.

## Admin

All /admin routes require admin. Other authenticated roles get 403; missing/stale auth gets 401. Admins can manage student and instructor accounts (Account management below). Everything else stays read-only for admins: no course, enrollment or progress writes, and no PDF access.

### GET /admin/stats

200 { data: { totalCourses, instructorCount, studentCount } }. Counts are non-negative integers from PostgreSQL. totalCourses includes drafts and published; role counts exclude admin.

### GET /admin/students

200 { data: { students: AdminStudent[] } }. Each row: id, fullName, email, phone, createdAt, enrolledCourseCount, courses (id/title). Include zero-enrollment students with courses=[]. Count enrollments distinctly.

### GET /admin/instructors

200 { data: { instructors: AdminInstructor[] } }. Each row: id, fullName, email, phone, courseCount, publishedCourseCount, draftCourseCount, studentCount. studentCount means distinct students across all courses owned by this instructor, not the sum of enrollments. Return zero-count instructors too.

### GET /admin/courses

200 { data: { courses: AdminCourse[] } }. All courses, including drafts; CourseSummary plus isPublished and studentCount. Include instructor/category metadata; no PDF URLs. Compute studentCount by enrollments of that course.

### Account management

These routes act on student and instructor accounts only. An admin account as the target returns 403 FORBIDDEN, and the API never creates admins; use `npm run admin:create -w service`. Writes follow the usual order: Origin, JSON body, auth, role, validation, mutation. Bodies are strict JSON objects, and unknown keys fail with 400 VALIDATION_ERROR.

Field rules match registration and settings: fullName trimmed 1–100; email trimmed, lowercased, valid, at most 254; phone null or trimmed 1–30; bio null or trimmed 1–1000; password 8 characters to 72 UTF-8 bytes, not trimmed. Responses return SafeUser, never a password hash or token version.

#### GET /admin/users/:userId

200 AdminUserResponse, { data: { user: SafeUser } }. Unknown user returns 404.

#### POST /admin/users

Body AdminCreateUserRequest: required role ("student" or "instructor"), fullName, email and password; optional phone and bio. 201 AdminUserResponse. A used email returns 409 EMAIL_TAKEN with fields.email. The admin sets the first password and shares it with the person.

~~~json
{ "role": "instructor", "fullName": "Omar Khalil", "email": "omar@example.com", "password": "initial-pass-1", "phone": null, "bio": "Web developer." }
~~~

#### PATCH /admin/users/:userId

Body AdminUpdateUserRequest: a nonempty subset of fullName, email, phone, bio and password. role cannot change. 200 AdminUserResponse. A used email returns 409 EMAIL_TAKEN. A new password also increments token_version, so the account's existing sessions end; other edits keep them.

#### DELETE /admin/users/:userId

No body. 200 AdminDeleteUserResponse, { data: { deletedUserId } }.
- Student: deletes the account with its enrollments and section progress in one transaction. Their certificates can no longer be generated. Courses are unaffected.
- Instructor with no courses: deletes the account.
- Instructor who owns any course, draft or published: 409 CONFLICT, nothing deleted. Deleting the courses would remove other students' enrollments and progress, and course deletion is out of scope.

Unknown user returns 404. The deleted user's sessions fail with 401 on their next request.

## Error codes and ordering

| HTTP | code | Meaning |
| --- | --- | --- |
| 400 | VALIDATION_ERROR | Invalid/missing/unknown field, ID, relation input or publication requirement. |
| 400 | INVALID_JSON | Malformed JSON. |
| 400 | CURRENT_PASSWORD_INVALID | Authenticated password-change request has the wrong current password. |
| 401 | INVALID_CREDENTIALS | Login failed without revealing whether email exists. |
| 401 | UNAUTHENTICATED | Missing/invalid/expired/stale-version JWT or missing user. |
| 403 | FORBIDDEN | Role, ownership or enrollment does not authorize action. |
| 403 | COURSE_NOT_COMPLETED | Certificate requested before every current section is completed. |
| 403 | UNTRUSTED_ORIGIN | Missing/null/unexpected Origin on state-changing request. |
| 404 | NOT_FOUND | Resource/route missing, cross-course section mismatch, or draft on public/student endpoint. |
| 409 | EMAIL_TAKEN | Registration email already exists. |
| 409 | CONFLICT | Concurrent section/order operation cannot safely complete, or an admin tried to delete an instructor who owns courses. |
| 413 | PAYLOAD_TOO_LARGE | JSON or selected upload size limit exceeded. |
| 415 | UNSUPPORTED_MEDIA_TYPE | Wrong content type or unsupported uploaded file kind/type. |
| 500 | INTERNAL_ERROR | Unexpected failure; safe message only. |
| 503 | STORAGE_UNAVAILABLE | Storage upload/signing unavailable; retryable. |

All JSON endpoints also enforce content/body limits when applicable. Validate malformed parameters with 400 after required auth/role checks; do not query another user's resource before establishing identity. For writes: Origin, parser/size, auth, role, input/resource checks, then mutation. Public draft detail remains 404. A protected section belonging to a different course returns 404 after auth.

Error example:

~~~json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check your input.",
    "fields": { "title": ["Title is required."] }
  }
}
~~~

Clients branch on code/status, not exact message wording. Unknown /api paths return JSON NOT_FOUND, not SPA HTML. Never return password hashes, token versions, JWTs, database errors, storage credentials or stack traces.

## Data mapping and integrity

Preserve the scenario's six tables/keys with integer identities. Map users.full_name to fullName, courses.instructor_id to the instructor relationship, courses.is_published to isPublished, sections.pdf_url to the canonical private URL, and timestamps to ISO strings. Add only the documented users.token_version column for session invalidation; no last-viewed table is required.

Use UNIQUE(email after normalization), UNIQUE(course_id, position), UNIQUE(student_id, course_id), and the section_progress composite primary key. Enforce section-course-enrollment relationships in services and database transactions. Do not compute course/admin counts through joins that multiply rows.

## Acceptance and implementation order

Follow SCENARIO.md: first publish/browse/enroll/read end to end, then progress/My Courses, then settings/admin. This document describes the whole scenario; agents must report which phase is actually delivered.

- Public list/details exclude drafts and PDF URLs; category browsing works without login.
- Registration only creates student; instructor/admin/category provisioning is controlled.
- Draft edit/publish checks enforce owner and metadata completeness.
- PDFs require enrollment or course ownership, including when IDs are manually changed; admin role grants no PDF access.
- Duplicate enrollment/completion creates no duplicate rows; progress survives refresh.
- Settings cannot change role/email; password change invalidates older tokens.
- Admin totals and three tables match database data. Admins can add, edit and delete student and instructor accounts only; course data has no admin mutation controls.
- Uploads use actual private PDF storage, signed reads and allowed-origin CORS; frontend failures are visible/retryable.
- Contract and shared types agree on every endpoint, request, response, ID and role.
- TypeScript transport types are not a substitute for runtime backend validation.

## Official references

- shadcn/ui Vite setup: https://ui.shadcn.com/docs/installation/vite
- Tailwind Vite setup: https://tailwindcss.com/docs/installation/using-vite
- File upload controls: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- JWT verification: https://github.com/auth0/node-jsonwebtoken
- Cookies: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie
