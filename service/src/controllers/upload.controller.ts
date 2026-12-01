import type { RequestHandler } from 'express';
import { AppError, invalid } from '../lib/errors.js';
import { uploadMedia, type MediaKind } from '../lib/storage.js';

export const upload: RequestHandler = async (req, res) => {
  const type = req.get('Content-Type') ?? '';
  if (!type.startsWith('multipart/form-data;')) throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Expected multipart/form-data.');
  const maximum = 20 * 1024 * 1024 + 65536;
  if (Number(req.get('Content-Length') ?? 0) > maximum) throw new AppError(413, 'PAYLOAD_TOO_LARGE', 'Upload is too large.');
  const chunks: Buffer[] = [];
  let total = 0;
  let oversized = false;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    total += chunk.length;
    // Stop retaining bytes at the limit, but drain the request before responding.
    // Closing early can reset a chunked client before it receives the JSON 413.
    if (total > maximum) oversized = true;
    if (!oversized) chunks.push(Buffer.from(chunk));
  }
  if (oversized) throw new AppError(413, 'PAYLOAD_TOO_LARGE', 'Upload is too large.');
  let data: FormData;
  try { data = await new Response(Buffer.concat(chunks), { headers: { 'Content-Type': type } }).formData(); }
  catch { invalid('file', 'Invalid multipart upload.'); }
  const entries = [...data.entries()];
  if (entries.length !== 2 || data.getAll('kind').length !== 1 || data.getAll('file').length !== 1) invalid('file', 'Send exactly one kind and one file.');
  const kind = data.get('kind');
  const file = data.get('file');
  if (!['avatar', 'courseImage', 'sectionPdf'].includes(String(kind)) || typeof kind !== 'string') invalid('kind');
  if (!(file instanceof File)) invalid('file');
  if (res.locals.user.role !== 'instructor' && kind !== 'avatar') throw new AppError(403, 'FORBIDDEN', 'Only instructors can upload course materials.');
  const limit = (kind === 'sectionPdf' ? 20 : 5) * 1024 * 1024;
  if (total > limit + 65536) throw new AppError(413, 'PAYLOAD_TOO_LARGE', 'Upload is too large.');
  res.status(201).json({ data: { upload: await uploadMedia(kind as MediaKind, res.locals.user.id, file) } });
};
