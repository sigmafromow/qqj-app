import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { config } from './config.js';

export const SITE_COOKIE_NAME = 'qqj_site_session';
export const ADMIN_COOKIE_NAME = 'qqj_admin_session';

const SITE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const ADMIN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

type SessionRole = 'site' | 'admin';

/**
 * Constant-time password comparison using SHA-256 digests
 * so passwords of differing lengths do not leak timing info.
 */
export function verifyPassword(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

function signToken(role: SessionRole, expiresAt: number): string {
  const payload = `${role}.${expiresAt}.${crypto.randomBytes(8).toString('hex')}`;
  const sig = crypto
    .createHmac('sha256', config.sessionSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token: string | undefined, expectedRole: SessionRole): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 4) return false;
  const [role, expiresStr, nonce, sig] = parts;
  if (role !== expectedRole) return false;

  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const payload = `${role}.${expiresStr}.${nonce}`;
  const expectedSig = crypto
    .createHmac('sha256', config.sessionSecret)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}

export function setSessionCookie(res: Response, role: SessionRole): void {
  const ttl = role === 'admin' ? ADMIN_TTL_MS : SITE_TTL_MS;
  const token = signToken(role, Date.now() + ttl);
  const name = role === 'admin' ? ADMIN_COOKIE_NAME : SITE_COOKIE_NAME;
  res.cookie(name, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.cookieSecure,
    maxAge: ttl,
    path: '/',
  });
}

export function clearSessionCookies(res: Response, role?: SessionRole): void {
  const opts = {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: config.cookieSecure,
    path: '/',
  };
  if (!role || role === 'site') {
    res.clearCookie(SITE_COOKIE_NAME, opts);
  }
  if (!role || role === 'admin') {
    res.clearCookie(ADMIN_COOKIE_NAME, opts);
  }
}

export function hasSiteAuth(req: Request): boolean {
  return (
    verifyToken(req.cookies?.[SITE_COOKIE_NAME], 'site') ||
    verifyToken(req.cookies?.[ADMIN_COOKIE_NAME], 'admin')
  );
}

export function hasAdminAuth(req: Request): boolean {
  return verifyToken(req.cookies?.[ADMIN_COOKIE_NAME], 'admin');
}

export function requireSiteAuth(req: Request, res: Response, next: NextFunction): void {
  if (!hasSiteAuth(req)) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  next();
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  if (!hasAdminAuth(req)) {
    res.status(403).json({ error: 'Admin authentication required' });
    return;
  }
  next();
}
