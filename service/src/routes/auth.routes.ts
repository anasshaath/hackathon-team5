import { Router } from "express";
import { login, logout, me } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.js";
import { jsonBody } from "../middleware/json-body.js";

export const authRouter = Router();

authRouter.post("/auth/login", ...jsonBody, login);
authRouter.get("/auth/me", authenticate, me);
authRouter.post("/auth/logout", logout);
