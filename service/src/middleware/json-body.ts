import express, { type RequestHandler } from "express";

// Attach only to endpoints whose contract requires a JSON body, after Origin
// checks and before authentication. Bodyless and upload endpoints omit it.
export const jsonBody: RequestHandler[] = [
  (req, res, next) => {
    const contentType = req.get("Content-Type") ?? "";
    if (!/^application\/json\s*(?:;\s*charset\s*=\s*(?:utf-8|"utf-8")\s*)?$/i.test(contentType)) {
      res.status(415).json({ error: { code: "UNSUPPORTED_MEDIA_TYPE", message: "Content-Type must be application/json" } });
      return;
    }
    next();
  },
  express.json({ limit: "16kb" }),
];
