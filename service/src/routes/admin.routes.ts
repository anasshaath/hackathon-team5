import { Router } from "express";
import * as admin from "../controllers/admin.controller.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { jsonBody } from "../middleware/json-body.js";

export const adminRouter = Router();

// Applied per route: a router-wide guard would also run for paths outside /admin.
const adminOnly = [authenticate, requireRole("admin")];

adminRouter.get("/admin/students", ...adminOnly, admin.students);
adminRouter.get("/admin/instructors", ...adminOnly, admin.instructors);
adminRouter.get("/admin/users/:userId", ...adminOnly, admin.showUser);
// Writes: the Origin check is global, then the body is parsed, then authentication.
adminRouter.post("/admin/users", ...jsonBody, ...adminOnly, admin.createUser);
adminRouter.patch("/admin/users/:userId", ...jsonBody, ...adminOnly, admin.updateUser);
adminRouter.delete("/admin/users/:userId", ...adminOnly, admin.deleteUser);
