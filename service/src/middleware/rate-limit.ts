import type { RequestHandler } from 'express';

// Per-process protection; use a shared gateway limit when running multiple replicas.
export function rateLimit(max: number, windowMs: number): RequestHandler {
  const requests = new Map<string, { count: number; until: number }>();
  return (req, res, next) => {
    const now = Date.now();
    for (const [key, entry] of requests) if (entry.until <= now) requests.delete(key);
    const key = req.ip ?? 'unknown';
    const entry = requests.get(key) ?? { count: 0, until: now + windowMs };
    requests.set(key, entry);
    if (++entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.until - now) / 1000)));
      res.status(429).json({ error: { code: 'FORBIDDEN', message: 'Too many attempts. Please try again later.' } });
      return;
    }
    next();
  };
}
