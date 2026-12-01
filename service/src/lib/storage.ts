import { randomUUID } from 'node:crypto';
import { AppError, invalid } from './errors.js';

export type MediaKind = 'avatar' | 'courseImage' | 'sectionPdf';
function config(kind: MediaKind) {
  const origin = process.env.STORAGE_URL?.replace(/\/$/, '');
  const key = process.env.STORAGE_SERVICE_KEY;
  const bucket = kind === 'sectionPdf' ? process.env.STORAGE_PDF_BUCKET : process.env.STORAGE_IMAGE_BUCKET;
  if (!origin || !key || !bucket) throw new AppError(503, 'STORAGE_UNAVAILABLE', 'Storage is not configured.');
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(origin) || !/^[a-z0-9_-]+$/i.test(bucket)) throw new AppError(503, 'STORAGE_UNAVAILABLE', 'Invalid storage configuration.');
  return { origin, key, bucket };
}
async function storageRequest(path: string, kind: MediaKind, init: RequestInit = {}) {
  const { origin, key } = config(kind);
  try {
    const response = await fetch(`${origin}/storage/v1${path}`, { ...init, headers: { ...init.headers, apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error('Provider failed');
    return response;
  } catch { throw new AppError(503, 'STORAGE_UNAVAILABLE', 'Storage is unavailable. Please retry.'); }
}
async function checkBucket(kind: MediaKind) {
  const { bucket } = config(kind);
  const response = await storageRequest(`/bucket/${bucket}`, kind);
  const metadata = await response.json() as { public?: boolean };
  if (metadata.public !== (kind !== 'sectionPdf')) throw new AppError(503, 'STORAGE_UNAVAILABLE', 'Storage bucket privacy is misconfigured.');
}
function canonical(kind: MediaKind, bucket: string, path: string) {
  const { origin } = config(kind);
  return `${origin}/storage/v1/object/${kind === 'sectionPdf' ? '' : 'public/'}${bucket}/${path}`;
}
export function mediaPath(value: unknown, kind: MediaKind, ownerId: number) {
  const { bucket } = config(kind);
  const prefix = canonical(kind, bucket, `users/${ownerId}/${kind}/`);
  if (typeof value !== 'string' || !value.startsWith(prefix) || !/^[a-f0-9-]{36}\.(pdf|png|jpg|webp)$/.test(value.slice(prefix.length))) invalid(kind === 'sectionPdf' ? 'pdfUrl' : kind === 'avatar' ? 'avatarUrl' : 'imageUrl', 'Choose an uploaded file owned by your account.');
  return { bucket, path: `users/${ownerId}/${kind}/${value.slice(prefix.length)}` };
}
export async function validateMedia(value: unknown, kind: MediaKind, ownerId: number): Promise<string> {
  const { bucket, path } = mediaPath(value, kind, ownerId);
  await checkBucket(kind);
  // The path and kind are generated only by our authenticated upload endpoint.
  await storageRequest(`/object/${bucket}/${path}`, kind, { method: 'HEAD' });
  return value as string;
}
export async function uploadMedia(kind: MediaKind, ownerId: number, file: File) {
  const limit = (kind === 'sectionPdf' ? 20 : 5) * 1024 * 1024;
  if (!file.size || file.size > limit) throw new AppError(413, 'PAYLOAD_TOO_LARGE', 'File exceeds the upload limit.');
  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = file.type === 'application/pdf' && bytes.subarray(0, 5).toString() === '%PDF-' ? 'pdf'
    : file.type === 'image/png' && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'png'
    : file.type === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 ? 'jpg'
    : file.type === 'image/webp' && bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP' ? 'webp' : null;
  if (!extension || (kind === 'sectionPdf') !== (extension === 'pdf')) throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'File type and contents must match PDF, JPEG, PNG or WebP.');
  const { bucket } = config(kind);
  await checkBucket(kind);
  const path = `users/${ownerId}/${kind}/${randomUUID()}.${extension}`;
  await storageRequest(`/object/${bucket}/${path}`, kind, { method: 'POST', headers: { 'Content-Type': file.type, 'x-upsert': 'false' }, body: bytes });
  return { kind, url: canonical(kind, bucket, path) };
}
export async function signedPdf(value: string, ownerId: number) {
  const { bucket, path } = mediaPath(value, 'sectionPdf', ownerId);
  await checkBucket('sectionPdf');
  const response = await storageRequest(`/object/sign/${bucket}/${path}`, 'sectionPdf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 300 }) });
  const result = await response.json() as { signedURL?: string };
  if (!result.signedURL?.startsWith('/object/sign/')) throw new AppError(503, 'STORAGE_UNAVAILABLE', 'Storage did not issue a signed URL.');
  return { pdfUrl: `${config('sectionPdf').origin}/storage/v1${result.signedURL}`, expiresAt: new Date(Date.now() + 300000).toISOString() };
}
