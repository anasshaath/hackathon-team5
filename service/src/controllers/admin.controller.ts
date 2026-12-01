import type { Request, Response } from "express";
import { parseId } from "../lib/ids.js";
import * as rules from "../lib/account-validation.js";
import * as admin from "../services/accounts.service.js";

const editable = {
  fullName: rules.fullName,
  email: rules.email,
  phone: rules.phone,
  bio: rules.bio,
  password: rules.newPassword,
};

/** GET /admin/students → AdminStudentsResponse */
export async function students(_req: Request, res: Response): Promise<void> {
  res.json({ data: { students: await admin.listStudents() } });
}

/** GET /admin/instructors → AdminInstructorsResponse */
export async function instructors(_req: Request, res: Response): Promise<void> {
  res.json({ data: { instructors: await admin.listInstructors() } });
}

/** GET /admin/users/:userId → AdminUserResponse */
export async function showUser(req: Request, res: Response): Promise<void> {
  res.json({ data: { user: await admin.getAccount(parseId(req.params.userId, "userId")) } });
}

/** POST /admin/users → 201 AdminUserResponse */
export async function createUser(req: Request, res: Response): Promise<void> {
  const body = rules.parseBody(req.body, { role: rules.accountRole, ...editable }, ["role", "fullName", "email", "password"]);
  res.status(201).json({ data: { user: await admin.createAccount(body) } });
}

/** PATCH /admin/users/:userId → AdminUserResponse */
export async function updateUser(req: Request, res: Response): Promise<void> {
  const userId = parseId(req.params.userId, "userId");
  const body = rules.parseBody(req.body, editable);
  res.json({ data: { user: await admin.updateAccount(userId, body) } });
}

/** DELETE /admin/users/:userId → AdminDeleteUserResponse */
export async function deleteUser(req: Request, res: Response): Promise<void> {
  const userId = parseId(req.params.userId, "userId");
  await admin.deleteAccount(userId);
  res.json({ data: { deletedUserId: userId } });
}
