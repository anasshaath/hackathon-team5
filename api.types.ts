/**
 * Mini LMS API v2 — SCENARIO.md / API_CONTRACT.md.
 * Transport types only; no framework, database, storage or secret imports.
 * Integer/length/URL/role rules still require backend runtime validation.
 */
export type Role = "student" | "instructor" | "admin";
/** PostgreSQL int32, > 0. JSON uses number, path/query encoding uses decimal text. */
export type ID = number;
export type ISODateTime = string;

export interface SafeUser {
  id: ID;
  fullName: string;
  email: string;
  role: Role;
  phone: string | null;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: ISODateTime;
}

export interface Category {
  id: ID;
  name: string;
}

export interface InstructorPublic {
  id: ID;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
}

export interface CourseSummary {
  id: ID;
  title: string;
  /** Nullable for drafts; required before publishing. */
  description: string | null;
  imageUrl: string | null;
  category: Category | null;
  instructor: InstructorPublic;
  sectionCount: number;
  createdAt: ISODateTime;
}

/** Safe for public course detail. Never includes pdfUrl. */
export interface SectionSummary {
  id: ID;
  title: string;
  position: number;
}

export interface CourseDetails extends CourseSummary {
  sections: SectionSummary[];
}

export interface InstructorCourseSummary extends CourseSummary {
  isPublished: boolean;
  studentCount: number;
}

/** Owner-editor DTO; canonical URL identifies a PRIVATE storage object. */
export interface InstructorSection extends SectionSummary {
  pdfUrl: string;
}

export interface ManagedCourse extends InstructorCourseSummary {
  sections: InstructorSection[];
}

/** Authorized viewer DTO; pdfUrl is signed for five minutes, never persisted. */
export interface SectionContent extends SectionSummary {
  courseId: ID;
  pdfUrl: string;
  expiresAt: ISODateTime;
  /** Next section by position, not necessarily the first incomplete section. */
  nextSectionId: ID | null;
  /** null for incomplete student sections and all instructor views. */
  completedAt: ISODateTime | null;
}

export interface Enrollment {
  id: ID;
  courseId: ID;
  enrolledAt: ISODateTime;
}

export interface CourseProgress {
  courseId: ID;
  completedSections: number;
  totalSections: number;
  progressPercent: number;
  /** First incomplete section; null when all sections are completed. */
  nextSectionId: ID | null;
}

export interface SectionCompletion {
  sectionId: ID;
  completedAt: ISODateTime | null;
}

export interface EnrollmentProgress {
  id: ID;
  enrolledAt: ISODateTime;
  course: CourseSummary;
  progress: CourseProgress;
  sectionCompletions: SectionCompletion[];
}

/**
 * Generated on demand for a fully completed course; not stored. The PDF is served
 * by GET /student/courses/:courseId/certificate/pdf.
 */
export interface Certificate {
  /** Stable per enrollment, e.g. "UPR-0012-000245". */
  certificateNumber: string;
  courseId: ID;
  courseTitle: string;
  /** The student's current profile name. */
  studentName: string;
  instructorName: string;
  totalSections: number;
  /** When the last remaining section was completed. */
  completedAt: ISODateTime;
}

export interface CourseStudent {
  studentId: ID;
  fullName: string;
  enrolledAt: ISODateTime;
  completedSections: number;
  totalSections: number;
  progressPercent: number;
}

export interface AdminStats {
  totalCourses: number;
  instructorCount: number;
  studentCount: number;
}

export interface CourseReference {
  id: ID;
  title: string;
}

export interface AdminStudent {
  id: ID;
  fullName: string;
  email: string;
  phone: string | null;
  createdAt: ISODateTime;
  enrolledCourseCount: number;
  courses: CourseReference[];
}

export interface AdminInstructor {
  id: ID;
  fullName: string;
  email: string;
  phone: string | null;
  courseCount: number;
  publishedCourseCount: number;
  draftCourseCount: number;
  /** Distinct students across this instructor's courses. */
  studentCount: number;
}

export type AdminCourse = InstructorCourseSummary;

/** The account kinds an admin can create, edit and delete. Admin accounts are never targets. */
export type ManagedRole = Exclude<Role, "admin">;

export interface AdminCreateUserRequest {
  /** Fixed after creation. */
  role: ManagedRole;
  fullName: string;
  email: string;
  password: string;
  phone?: string | null;
  bio?: string | null;
}

/** Must contain at least one field. A new password ends the account's sessions. */
export interface AdminUpdateUserRequest {
  fullName?: string;
  email?: string;
  phone?: string | null;
  bio?: string | null;
  password?: string;
}

export type UploadKind = "courseImage" | "avatar" | "sectionPdf";

export interface UploadedMedia {
  kind: UploadKind;
  /** Canonical storage URL. PDF objects remain private. */
  url: string;
}

/** Serialize as multipart FormData, not JSON; file type belongs to the adapter. */
export interface UploadRequest<TFile = unknown> {
  kind: UploadKind;
  file: TFile;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  phone?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateCourseRequest {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  categoryId?: ID | null;
}

/** Must contain at least one field; published-course invariants still apply. */
export interface UpdateCourseRequest {
  title?: string;
  description?: string | null;
  imageUrl?: string | null;
  categoryId?: ID | null;
}

export interface CreateSectionRequest {
  title: string;
  pdfUrl: string;
}

/** Must contain at least one field. Position uses the separate reorder endpoint. */
export interface UpdateSectionRequest {
  title?: string;
  pdfUrl?: string;
}

export interface ReorderSectionsRequest {
  sectionIds: ID[];
}

/** Must contain at least one field; never accepts email/role/password. */
export interface UpdateProfileRequest {
  fullName?: string;
  phone?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
}

export interface CourseParams {
  courseId: ID;
}

export interface SectionParams extends CourseParams {
  sectionId: ID;
}

export interface CoursesQuery {
  categoryId?: ID;
}

export interface ApiSuccess<T> {
  data: T;
}

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "INVALID_JSON"
  | "CURRENT_PASSWORD_INVALID"
  | "INVALID_CREDENTIALS"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "COURSE_NOT_COMPLETED"
  | "UNTRUSTED_ORIGIN"
  | "NOT_FOUND"
  | "EMAIL_TAKEN"
  | "CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "UNSUPPORTED_MEDIA_TYPE"
  | "INTERNAL_ERROR"
  | "STORAGE_UNAVAILABLE";

export interface ApiError {
  error: {
    code: ApiErrorCode;
    message: string;
    fields?: Record<string, string[]>;
  };
}

/** register, login, me, profile update and password change use the same shape. */
export type AuthResponse = ApiSuccess<{ user: SafeUser }>;
export type RegisterResponse = AuthResponse;
export type LoginResponse = AuthResponse;
export type MeResponse = AuthResponse;
export type UpdateProfileResponse = AuthResponse;
export type ChangePasswordResponse = AuthResponse;
/** HTTP 204: no JSON body, not null and not { data: null }. */
export type LogoutResponse = void;

export type CategoriesResponse = ApiSuccess<{ categories: Category[] }>;
export type CoursesResponse = ApiSuccess<{ courses: CourseSummary[] }>;
export type CourseResponse = ApiSuccess<{ course: CourseDetails }>;
export type EnrollmentResponse = ApiSuccess<{ enrollment: Enrollment }>;
export type SectionResponse = ApiSuccess<{ section: SectionContent }>;
export type StudentCoursesResponse = ApiSuccess<{ enrollments: EnrollmentProgress[] }>;
export type CompletionResponse = ApiSuccess<{
  sectionId: ID;
  completedAt: ISODateTime;
  progress: CourseProgress;
}>;
export type CertificateResponse = ApiSuccess<{ certificate: Certificate }>;
export type InstructorCoursesResponse = ApiSuccess<{ courses: InstructorCourseSummary[] }>;
export type ManagedCourseResponse = ApiSuccess<{ course: ManagedCourse }>;
export type ManagedSectionResponse = ApiSuccess<{ section: InstructorSection }>;
export type SectionOrderResponse = ApiSuccess<{ sections: InstructorSection[] }>;
export type CourseStudentsResponse = ApiSuccess<{ students: CourseStudent[] }>;
export type UploadResponse = ApiSuccess<{ upload: UploadedMedia }>;
export type AdminStatsResponse = ApiSuccess<AdminStats>;
export type AdminStudentsResponse = ApiSuccess<{ students: AdminStudent[] }>;
export type AdminInstructorsResponse = ApiSuccess<{ instructors: AdminInstructor[] }>;
export type AdminCoursesResponse = ApiSuccess<{ courses: AdminCourse[] }>;
export type AdminUserResponse = ApiSuccess<{ user: SafeUser }>;
export type AdminDeleteUserResponse = ApiSuccess<{ deletedUserId: ID }>;
