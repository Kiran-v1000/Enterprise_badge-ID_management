import jwt, { type SignOptions } from 'jsonwebtoken';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

export interface AccessTokenPayload {
  sub: string; // user id
  email: string;
  role: string;
  permissions: string[];
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpires,
  } as SignOptions);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.jwt.accessSecret) as AccessTokenPayload;
}

/** Opaque refresh token stored server-side (rotated on use). */
export function generateRefreshToken(): string {
  return crypto.randomBytes(48).toString('hex');
}

export function refreshExpiryDate(): Date {
  // parse "7d" / "15m" style strings into a future Date
  const raw = env.jwt.refreshExpires;
  const match = /^(\d+)([smhd])$/.exec(raw);
  const now = Date.now();
  if (!match) return new Date(now + 7 * 24 * 60 * 60 * 1000);
  const value = Number(match[1]);
  const unit = match[2];
  const ms = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[unit]!;
  return new Date(now + value * ms);
}

/** Sign a tamper-evident payload to embed in a badge QR code. */
export function signBadgePayload(data: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(data)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.jwt.accessSecret)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifyBadgePayload(payload: string): Record<string, unknown> | null {
  const [body, sig] = payload.split('.');
  if (!body || !sig) return null;
  const expected = crypto
    .createHmac('sha256', env.jwt.accessSecret)
    .update(body)
    .digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}
