import { prisma } from "./lib/prisma.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { handleError } from "./middleware/error-handler.js";
import { adminRouter } from "./routes/admin.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { certificatesRouter } from "./routes/certificates.routes.js";

const app = express();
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
app.use("/api", authRouter);
app.use("/api", adminRouter);
app.use("/api", certificatesRouter);
app.use("/api", (_req, res) => res.status(404).json({ error: { code: "NOT_FOUND", message: "Route not found" } }));

app.use(handleError);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`Mini LMS API listening on port ${port}`));


