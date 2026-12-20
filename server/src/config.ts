import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..', '..');

// Load .env from repo root (falls back to process.env on AWS Lightsail / systemd)
dotenv.config({ path: path.join(REPO_ROOT, '.env') });

const isProd = process.env.NODE_ENV === 'production';

function getRequiredEnv(name: string, devFallback: string): string {
  const val = process.env[name]?.trim();
  if (val) return val;
  if (isProd) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  console.warn(`[config] ${name} not set — using insecure dev fallback. Set it in .env!`);
  return devFallback;
}

const dataDirRaw = process.env.DATA_DIR?.trim() || './data';
export const DATA_DIR = path.isAbsolute(dataDirRaw)
  ? dataDirRaw
  : path.resolve(REPO_ROOT, dataDirRaw);

export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const STATIC_GAMES_DIR = path.join(DATA_DIR, 'games');
export const DB_PATH = path.join(DATA_DIR, 'app.db');
export const CLIENT_DIST_DIR = path.join(REPO_ROOT, 'client', 'dist');

// Ensure runtime data directories exist
for (const dir of [DATA_DIR, UPLOADS_DIR, STATIC_GAMES_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

export const config = {
  port: Number(process.env.PORT || 3000),
  isProd,
  sitePassword: getRequiredEnv('SITE_PASSWORD', 'changeme-site-password'),
  adminPassword: getRequiredEnv('ADMIN_PASSWORD', 'changeme-admin-password'),
  sessionSecret: getRequiredEnv(
    'SESSION_SECRET',
    crypto.createHash('sha256').update('dev-session-secret-change-in-prod').digest('hex'),
  ),
  trustProxy: process.env.TRUST_PROXY === 'true',
  cookieSecure:
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : isProd,
};
