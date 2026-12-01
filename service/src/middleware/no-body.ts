import type { RequestHandler } from 'express';
import { invalid } from '../lib/errors.js';

export const noBody: RequestHandler = (req, _res, next) => {
  if (Number(req.get('Content-Length') ?? 0) > 0 || req.get('Transfer-Encoding')) invalid('body', 'This endpoint does not accept a body.');
  next();
};
