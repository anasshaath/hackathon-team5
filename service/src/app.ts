import { prisma } from "./lib/prisma.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { handleError } from "./middleware/error-handler.js";
import { apiRoutes } from './routes/api.routes.js';
import { fileURLToPath } from 'node:url';
import { certificatesRouter } from './routes/certificates.routes.js';
import { adminRouter } from './routes/admin.routes.js';

export const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  res.set('X-Frame-Options', 'DENY');
  next();
});
const origin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use("/api", cors({
  origin,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
}));
app.use("/api", (req, res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("Origin") !== origin) {
    res.status(403).json({ error: { code: "UNTRUSTED_ORIGIN", message: "Invalid request origin" } });
    return;
  }
  next();
});
app.use("/api", cookieParser());
app.get("/api/health", async (_req, res) => {
  try {
    await prisma.category.findFirst({ select: { id: true } });
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ status: "unavailable" });
  }
});
app.use('/api', adminRouter);
app.use('/api', apiRoutes);
app.use('/api', certificatesRouter);
app.use("/api", (_req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } }));

// One same-site production origin, including deep links. API routes never reach this fallback.
if (process.env.NODE_ENV === 'production') {
  const frontend = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));
  app.use(express.static(frontend));
  app.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: frontend }));
}

app.use(handleError);



