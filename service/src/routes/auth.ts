import { Router } from "express";
import { login, logout, me, register } from "../controllers/auth.js";
import { jsonBody } from "../middleware/json-body.js";

export const authRoutes = Router();
authRoutes.post("/register", ...jsonBody, register);
authRoutes.post("/login", ...jsonBody, login);
authRoutes.get("/me", me);
authRoutes.post("/logout", logout);
