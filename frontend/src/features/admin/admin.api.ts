import type {
  AdminCreateUserRequest,
  AdminDeleteUserResponse,
  AdminInstructorsResponse,
  AdminStudentsResponse,
  AdminUpdateUserRequest,
  AdminUserResponse,
  ID,
} from "@shared/api.types";
import { api } from "@/lib/api";

export async function fetchAccounts() {
  const [students, instructors] = await Promise.all([
    api<AdminStudentsResponse>("/admin/students"),
    api<AdminInstructorsResponse>("/admin/instructors"),
  ]);
  return { students: students.data.students, instructors: instructors.data.instructors };
}

/** Full profile of one student or instructor, used to fill the edit form. */
export async function fetchAccount(id: ID) {
  return (await api<AdminUserResponse>(`/admin/users/${id}`)).data.user;
}

export async function createAccount(body: AdminCreateUserRequest) {
  return (await api<AdminUserResponse>("/admin/users", { method: "POST", body })).data.user;
}

export async function updateAccount(id: ID, body: AdminUpdateUserRequest) {
  return (await api<AdminUserResponse>(`/admin/users/${id}`, { method: "PATCH", body })).data.user;
}

export async function deleteAccount(id: ID) {
  await api<AdminDeleteUserResponse>(`/admin/users/${id}`, { method: "DELETE" });
}
