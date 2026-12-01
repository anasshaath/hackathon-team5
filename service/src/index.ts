import { prisma } from "./lib/prisma.js";
import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();
const origin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use("/api", cors({ origin, credentials: true }));
app.use("/api", (req, res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("Origin") !== origin) {
    res.status(403).json({ error: { code: "UNTRUSTED_ORIGIN", message: "Invalid request origin" } });
    return;
  }
  next();
});
app.use("/api", express.json(), cookieParser());
app.get("/api/health", async (_req, res) => {
  try {
    await prisma.category.findFirst({ select: { id: true } });
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ status: "unavailable" });
  }
});
app.use("/api", (_req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } }));

const handleError: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: { code: "INVALID_JSON", message: "Invalid JSON body" } });
  } else if (err.type === "entity.too.large") {
    res.status(413).json({ error: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large" } });
  } else {
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Internal server error" } });
  }
};
app.use(handleError);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`Mini LMS API listening on port ${port}`));


