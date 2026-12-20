import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { getAllSettings } from '../db.js';
import {
  clearSessionCookies,
  hasAdminAuth,
  hasSiteAuth,
  requireSiteAuth,
  setSessionCookie,
  verifyPassword,
} from '../auth.js';

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait a few minutes and try again.' },
});

authRouter.get('/status', (req, res) => {
  res.json({
    authenticated: hasSiteAuth(req),
    isAdmin: hasAdminAuth(req),
  });
});

authRouter.post('/login', loginLimiter, (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    res.status(400).json({ error: 'Password is required' });
    return;
  }

  if (verifyPassword(password, config.sitePassword)) {
    setSessionCookie(res, 'site');
    res.json({ authenticated: true, isAdmin: hasAdminAuth(req) });
    return;
  }

  res.status(401).json({ error: 'Incorrect password' });
});

authRouter.post('/admin-login', loginLimiter, (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    res.status(400).json({ error: 'Admin password is required' });
    return;
  }

  if (verifyPassword(password, config.adminPassword)) {
    setSessionCookie(res, 'site');
    setSessionCookie(res, 'admin');
    res.json({ authenticated: true, isAdmin: true });
    return;
  }

  res.status(401).json({ error: 'Incorrect admin password' });
});

authRouter.post('/logout', (_req, res) => {
  clearSessionCookies(res);
  res.json({ ok: true });
});

authRouter.post('/admin-logout', (_req, res) => {
  clearSessionCookies(res, 'admin');
  res.json({ ok: true });
});

authRouter.get('/settings', requireSiteAuth, (_req, res) => {
  res.json(getAllSettings());
});
