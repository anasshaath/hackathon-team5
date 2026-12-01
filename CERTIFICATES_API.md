# دليل الشهادات (Certificates API) لمطوّر الـ Backend

هذا الملف للتنسيق: شو الجاهز في الشهادات، وشو لازم يتوفر من باقي الـ backend حتى تشتغل من تسجيل الدخول لتنزيل الـ PDF.

- الكود على فرع `feature/certificates`.
- المرجع الرسمي لشكل الطلبات والردود هو قسم **Certificates** في [API_CONTRACT.md](API_CONTRACT.md) (النسخة 2.1). إذا اختلف معه هذا الملف، فالعقد هو المعتمد.

## 1. المطلوب منك

الشهادة جاهزة، لكنها تعتمد على endpoints **غير موجودة بعد** (الـ backend الحالي فيه `/api/health` والشهادات فقط):

| المطلوب | ليش الشهادة تحتاجه |
| --- | --- |
| `POST /auth/register` | الطالب يحتاج حساباً. `login` و`me` و`logout` صارت جاهزة في `routes/auth.routes.ts`. للتسجيل استخدم `hashPassword` من `lib/password.ts` |
| `POST /courses/:courseId/enroll` | التسجيل شرط للشهادة، ورقم الشهادة مبني على رقم التسجيل |
| `PUT /student/courses/:courseId/sections/:sectionId/completion` | يكتب `section_progress`، ومنه نعرف إن الكورس اكتمل وتاريخ الإتمام |
| `POST /instructor/courses/:courseId/publish` | الشهادة للكورسات المنشورة فقط |
| `GET /student/courses` | الفرونت يعرف منه متى يعرض زر الشهادة |

## 2. الـ Endpoints الجاهزة

| Method | Path (تحت `/api`) | الرد |
| --- | --- | --- |
| GET | `/student/courses/:courseId/certificate` | JSON من نوع `CertificateResponse` |
| GET | `/student/courses/:courseId/certificate/pdf` | ملف `application/pdf` (صفحة A4 أفقية) |

- الوصول: دور `student` فقط، عبر cookie اسمها `lms_token`.
- بدون body. وبما أنها GET فلا تحتاج فحص `Origin`.
- الـ PDF يفتح `inline` افتراضياً، ومع `?download=1` يصير `attachment`. اسم الملف `upora-certificate-{courseId}.pdf`.

### رد النجاح (200)

```json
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
```

### الأخطاء (بنفس ترتيب الفحص، وللمسارين معاً)

| # | الحالة | HTTP | `code` |
| --- | --- | --- | --- |
| 1 | لا توجد جلسة، أو الـ token غير صالح أو منتهي أو نسخته قديمة | 401 | `UNAUTHENTICATED` |
| 2 | المستخدم instructor أو admin | 403 | `FORBIDDEN` |
| 3 | `courseId` ليس رقماً صحيحاً موجباً (int32) | 400 | `VALIDATION_ERROR` |
| 4 | الكورس غير موجود أو draft | 404 | `NOT_FOUND` |
| 5 | الطالب غير مسجل بالكورس | 403 | `FORBIDDEN` |
| 6 | الأقسام غير مكتملة، أو الكورس بلا أقسام | 403 | `COURSE_NOT_COMPLETED` |

كل الأخطاء ترجع بشكل `{ "error": { "code", "message" } }`، حتى على مسار الـ PDF.

## 3. قواعد العمل

- **لا يوجد جدول ولا migration.** الشهادة تتولّد وقت الطلب.
- **الاستحقاق:** كورس منشور، وطالب مسجل، وكل قسم **حالي** له سجل إتمام (نفس شرط 100%).
- **رقم الشهادة:** `UPR-` ثم رقم الكورس (4 خانات على الأقل) ثم رقم التسجيل (6 خانات على الأقل).
- **`completedAt`:** أحدث وقت إتمام بين الأقسام الحالية.
- **`studentName`:** الاسم الحالي في البروفايل، فتعديله يظهر في التنزيل التالي.
- **إضافة قسم لكورس منشور** تحجب الشهادة إلى أن يكمله الطالب.

## 4. شروط على الكود الذي ستكتبه

حتى تبقى الشهادة ثابتة وصحيحة:

1. **التسجيل:** upsert على `(student_id, course_id)`. لا تحذف سجل التسجيل وتعيد إنشاءه، لأن رقم الشهادة سيتغير.
2. **الإتمام:** upsert على `(student_id, section_id)`، ولا تحدّث `completedAt` عند تكرار الطلب، لأن تاريخ الشهادة سيتغير.
3. **القسم والكورس:** تأكد أن القسم يتبع الكورس وأن الطالب مسجل قبل كتابة الإتمام.
4. **توقيت الإتمام:** اكتب سجلات الإتمام عبر Prisma، فهو يحفظ الوقت بـ UTC. الإدخال بـ SQL يدوي يعتمد على القيمة الافتراضية التي تأخذ توقيت جلسة PostgreSQL المحلي (العمود `timestamp` بدون منطقة زمنية)، فقد ينزاح تاريخ الشهادة يوماً قرب منتصف الليل.
5. **الحذف وإلغاء النشر** خارج النطاق الحالي. إذا أضيفا لاحقاً فراجعوا أثرهما على الشهادة.

## 5. ربط الـ Auth

لم يكن هناك auth middleware، فأضفنا نسخة مطابقة للعقد. استخدمها في مساراتك بدل كتابة نسخة ثانية. `login` و`me` و`logout` موجودة في `controllers/auth.controller.ts`، وكلمات السر تُشفَّر بـ scrypt عبر `lib/password.ts` (`hashPassword` و`verifyPassword`)، فاستخدمها في register وتغيير كلمة السر.

**عند register وتغيير كلمة السر:**

```ts
import { sessionCookieName, sessionCookieOptions } from "../lib/session-cookie.js";
import { signSessionToken } from "../lib/session-token.js";

res.cookie(sessionCookieName, signSessionToken(user.id, user.tokenVersion), sessionCookieOptions());
```

**عند logout:**

```ts
res.clearCookie(sessionCookieName, sessionCookieOptions());
res.status(204).end();
```

**حماية مسار:**

```ts
import { authenticate, currentUser, requireRole } from "../middleware/auth.js";

router.get("/student/courses", authenticate, requireRole("student"), (req, res) => {
  const user = currentUser(res); // { id, fullName, role } من قاعدة البيانات
  // ...
});
```

**أدوات مشتركة:**

| الأداة | الملف | الاستخدام |
| --- | --- | --- |
| `HttpError` | `lib/http-error.ts` | `throw new HttpError(404, "NOT_FOUND", "Course not found.")` ويحوّله error handler لشكل العقد |
| `parseId` | `lib/ids.ts` | `parseId(req.params.courseId, "courseId")` |
| `jsonBody` | `middleware/json-body.ts` | للمسارات التي تستقبل JSON (كان موجوداً من قبل) |
| `findSessionUser` | `repositories/users.repository.ts` | أضف باقي استعلامات المستخدم في نفس الملف |

- `JWT_SECRET` إلزامي. إذا غاب ووصل طلب معه cookie يرجع 500.
- إذا كان عندك auth middleware خاص وبدك تعتمده، حدّث الاستيراد في `routes/certificates.routes.ts` و`controllers/certificates.controller.ts`.

## 6. الملفات

كل المسارات تحت `service/`:

| الملف | الوظيفة |
| --- | --- |
| `src/routes/certificates.routes.ts` | المسارين وحمايتهما |
| `src/controllers/certificates.controller.ts` | قراءة الطلب وإرسال الرد |
| `src/services/certificates.service.ts` | قواعد الاستحقاق ورقم الشهادة |
| `src/repositories/certificates.repository.ts` | استعلام Prisma |
| `src/lib/certificate/render-certificate.ts` | تخطيط صفحة الـ PDF |
| `src/lib/certificate/artwork.ts` | الشعار والألوان والرسومات |
| `src/lib/certificate/text-layout.ts` | العربي والنص المختلط ولف السطور |
| `assets/fonts/` | خطوط الهوية ورخصها (OFL) |
| `scripts/preview-certificate.ts` | عينات PDF بدون قاعدة بيانات |

في الفرونت: `frontend/src/features/learning/certificates.api.ts` فيه `fetchCertificate` و`certificatePdfUrl` و`downloadCertificatePdf`. زر الشهادة في الواجهة لم يُبنَ بعد.

## 7. الدمج بدون تعارض

ملفات مشتركة تعدّلت، انتبه لها عند الـ merge:

- `service/src/index.ts`: ركّب أي router جديد بعد فحص `Origin` و`cookieParser`، وقبل معالج الـ 404.
- `service/src/middleware/error-handler.ts`: أضيف فرع `HttpError` في أول الشروط، فحافظ عليه.
- `service/package.json` و`package-lock.json`: مكتبات `pdfkit` و`bidi-js` و`@types/pdfkit`. بعد السحب شغّل `npm ci`.
- `api.types.ts` و`API_CONTRACT.md`: النوعان `Certificate` و`CertificateResponse` والكود `COURSE_NOT_COMPLETED`.
- `frontend/src/lib/api.ts`: أضيفت `apiUrl` و`apiBlob`.

**مشكلة معروفة:** `service/tsconfig.json` فيه `rootDir: "src"`، فاستيراد الأنواع من `shared/` يفشل بخطأ TS6059. لذلك النوع `Certificate` منسوخ داخل الـ service، فأي تعديل عليه يلزم في المكانين. وإذا غيّرتم `rootDir` أو مكان `dist`، فتأكدوا من مسار الخطوط `FONT_DIR` في `render-certificate.ts`. وعند النشر يجب رفع `service/assets/` مع `dist`.

## 8. التجربة محلياً (PowerShell)

**معاينة التصميم فقط** (بدون قاعدة بيانات)، من جذر المشروع:

```powershell
npm run certificate:preview -w service -- "$env:TEMP\certificates"
```

**تجربة الـ API:**

> الـ service يحمّل `.env.local` من جذر المشروع، وقد يكون مربوطاً بقاعدة مشتركة. حدّد المتغيرين `DATABASE_URL` و`DATABASE_URL_UNPOOLED` لقاعدة **محلية** قبل أي migration أو إدخال بيانات.

احفظ هذا في ملف `cert-seed.sql` خارج المستودع:

```sql
INSERT INTO users (id, full_name, email, password_hash, role) VALUES
  (9001, 'Demo Instructor', 'cert-instructor@example.com', 'x', 'instructor'),
  (9002, 'Demo Student', 'cert-student@example.com', 'x', 'student');
INSERT INTO courses (id, instructor_id, title, is_published) VALUES (9001, 9001, 'Certificate Demo', true);
INSERT INTO sections (id, course_id, title, pdf_url, position)
  VALUES (9001, 9001, 'Only section', 'https://storage.example.com/demo.pdf', 1);
INSERT INTO enrollments (id, student_id, course_id) VALUES (9001, 9002, 9001);
INSERT INTO section_progress (student_id, section_id) VALUES (9002, 9001);
```

الطرفية الأولى (السيرفر)، من جذر المشروع:

```powershell
$env:DATABASE_URL = "postgresql://postgres:YOUR_PASSWORD@localhost:5432/mini_lms_cert"
$env:DATABASE_URL_UNPOOLED = $env:DATABASE_URL
$env:JWT_SECRET = "local-only-secret-0123456789-0123456789"

createdb -h localhost -U postgres mini_lms_cert
npm run db:migrate -w service
psql -d $env:DATABASE_URL -v ON_ERROR_STOP=1 -f cert-seed.sql   # ضع مسار الملف
npm run dev:service
```

الطرفية الثانية، من جذر المشروع. حسابات `cert-seed.sql` بلا كلمة سر حقيقية، فنوقّع token يدوياً (أو أنشئ الطالب من صفحة الأدمن وسجّل دخوله):

```powershell
cd service
$env:JWT_SECRET = "local-only-secret-0123456789-0123456789"
$token = npx tsx -e "import('./src/lib/session-token.ts').then(function (m) { console.log(m.signSessionToken(9002, 0)) })"

curl.exe -H "Cookie: lms_token=$token" http://localhost:4000/api/student/courses/9001/certificate
curl.exe -H "Cookie: lms_token=$token" -o "$env:TEMP\certificate.pdf" http://localhost:4000/api/student/courses/9001/certificate/pdf
```

## 9. قائمة التحقق بعد الربط

- [ ] login يضع cookie، و`/auth/me` يرجع المستخدم.
- [ ] طالب يسجل بكورس منشور، وطلب الشهادة يرجع `COURSE_NOT_COMPLETED`.
- [ ] بعد إتمام كل الأقسام يرجع 200 وينزل الـ PDF.
- [ ] تكرار التسجيل والإتمام لا يغيّر رقم الشهادة ولا تاريخها.
- [ ] إضافة قسم جديد تحجب الشهادة، وإتمامه يعيدها.
- [ ] تغيير كلمة السر يبطل الجلسات القديمة (401).

## 10. قيود وقرارات مفتوحة

- قالب الشهادة بالإنجليزية. الأسماء وعناوين الكورسات تدعم العربية والإنجليزية فقط.
- لا يوجد مسار عام للتحقق من رقم الشهادة.
- الـ PDF يتولّد مع كل طلب، بدون cache ولا rate limit.
- [AGENTS.md](AGENTS.md) ما زال يضع الشهادات خارج النطاق، ويحتاج قراراً من الفريق.
