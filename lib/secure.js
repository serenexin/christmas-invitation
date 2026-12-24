import { createHash, timingSafeEqual } from 'node:crypto';

export const sha256 = (text) => createHash('sha256').update(String(text)).digest('hex');

// Hashing first gives equal lengths, so the comparison time says nothing about the secret.
export const sameSecret = (a, b) => timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

export const json = (body, status = 200, headers = {}) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
