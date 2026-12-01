import type { ErrorRequestHandler } from "express";
import { AppError } from '../lib/errors.js';
import { HttpError } from '../lib/http-error.js';

export const handleError: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof AppError || err instanceof HttpError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message, ...(err.fields ? { fields: err.fields } : {}) } });
  } else if (err.code === 'P2002') {
    const email = String(err.meta?.target).includes('email');
    res.status(409).json({ error: { code: email ? 'EMAIL_TAKEN' : 'CONFLICT', message: email ? 'This email is already registered.' : 'The resource changed. Refresh and retry.' } });
  } else if (err.code === 'P2034' || err.code === 'P2025') {
    res.status(409).json({ error: { code: 'CONFLICT', message: 'The resource changed. Refresh and retry.' } });
  } else if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: { code: "INVALID_JSON", message: "Invalid JSON body" } });
  } else if (err.type === "entity.too.large") {
    res.status(413).json({ error: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large" } });
  } else if (err.type === "charset.unsupported" || err.type === "encoding.unsupported") {
    res.status(415).json({ error: { code: "UNSUPPORTED_MEDIA_TYPE", message: "Unsupported request encoding" } });
  } else {
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Internal server error" } });
  }
};
