import type { ErrorRequestHandler } from "express";

export const handleError: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: { code: "INVALID_JSON", message: "Invalid JSON body" } });
  } else if (err.type === "entity.too.large") {
    res.status(413).json({ error: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large" } });
  } else if (err.type === "charset.unsupported" || err.type === "encoding.unsupported") {
    res.status(415).json({ error: { code: "UNSUPPORTED_MEDIA_TYPE", message: "Unsupported request encoding" } });
  } else {
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Internal server error" } });
  }
};
