import { HttpError } from "../lib/http-error.js";
import { hashPassword } from "../lib/password.js";
import { toSafeUser, type SafeUser } from "../lib/safe-user.js";
import { findInstructorsWithCourses, findStudentsWithCourses } from "../repositories/accounts.repository.js";
import {
  countOwnedCourses,
  createUser,
  deleteUserWithLearningData,
  findSafeUser,
  isForeignKeyViolation,
  isMissingRecord,
  isUniqueViolation,
  updateUser,
} from "../repositories/account-users.repository.js";

export async function listStudents() {
  const students = await findStudentsWithCourses();
  return students.map(({ enrollments, createdAt, ...student }) => ({
    ...student,
    createdAt: createdAt.toISOString(),
    enrolledCourseCount: enrollments.length,
    courses: enrollments.map((enrollment) => enrollment.course),
  }));
}

export async function listInstructors() {
  const instructors = await findInstructorsWithCourses();
  return instructors.map(({ courses, ...instructor }) => {
    const published = courses.filter((course) => course.isPublished).length;
    // A student enrolled in two of the instructor's courses counts once.
    const students = new Set(courses.flatMap((course) => course.enrollments.map((enrollment) => enrollment.studentId)));
    return {
      ...instructor,
      courseCount: courses.length,
      publishedCourseCount: published,
      draftCourseCount: courses.length - published,
      studentCount: students.size,
    };
  });
}

const notFound = () => new HttpError(404, "NOT_FOUND", "Account not found.");
const emailTaken = () =>
  new HttpError(409, "EMAIL_TAKEN", "This email is already used by another account.", {
    email: ["This email is already used by another account."],
  });
const ownsCourses = () =>
  new HttpError(409, "CONFLICT", "This instructor owns courses, so the account cannot be deleted.");

/** The only accounts an admin may read in detail, edit or delete are students and instructors. */
async function findManagedUser(userId: number) {
  const user = await findSafeUser(userId);
  if (!user) throw notFound();
  if (user.role === "admin") throw new HttpError(403, "FORBIDDEN", "Admin accounts cannot be managed here.");
  return user;
}

export async function getAccount(userId: number): Promise<SafeUser> {
  return toSafeUser(await findManagedUser(userId));
}

export async function createAccount(input: {
  role: "student" | "instructor";
  fullName: string;
  email: string;
  password: string;
  phone?: string | null;
  bio?: string | null;
}): Promise<SafeUser> {
  const { password, phone = null, bio = null, ...rest } = input;
  const passwordHash = await hashPassword(password);
  try {
    return toSafeUser(await createUser({ ...rest, phone, bio, passwordHash }));
  } catch (error) {
    if (isUniqueViolation(error)) throw emailTaken();
    throw error;
  }
}

/** Role is not editable. A new password signs the account out everywhere. */
export async function updateAccount(
  userId: number,
  input: { fullName?: string; email?: string; phone?: string | null; bio?: string | null; password?: string },
): Promise<SafeUser> {
  if (Object.keys(input).length === 0) {
    throw new HttpError(400, "VALIDATION_ERROR", "Send at least one field to change.");
  }
  await findManagedUser(userId);
  const { password, ...changes } = input;
  const passwordHash = password === undefined ? undefined : await hashPassword(password);
  try {
    return toSafeUser(await updateUser(userId, { ...changes, passwordHash }));
  } catch (error) {
    if (isUniqueViolation(error)) throw emailTaken();
    if (isMissingRecord(error)) throw notFound();
    throw error;
  }
}

/**
 * Deleting a student also removes their enrollments and progress. An instructor who owns
 * courses is kept, because deleting those courses would destroy other students' work.
 */
export async function deleteAccount(userId: number): Promise<void> {
  const user = await findManagedUser(userId);
  if (user.role === "instructor" && (await countOwnedCourses(userId)) > 0) throw ownsCourses();
  try {
    await deleteUserWithLearningData(userId);
  } catch (error) {
    if (isForeignKeyViolation(error)) throw ownsCourses(); // a course was created in the meantime
    if (isMissingRecord(error)) throw notFound();
    throw error;
  }
}
