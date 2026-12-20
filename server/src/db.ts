import { DatabaseSync } from 'node:sqlite';
import { DB_PATH } from './config.js';

export const db = new DatabaseSync(DB_PATH);

// Enable WAL mode for better concurrent read/write performance on Lightsail
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS wishlist_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    url TEXT,
    price TEXT,
    notes TEXT,
    added_by TEXT,
    bought INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    bought_at TEXT
  );

  CREATE TABLE IF NOT EXISTS photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL UNIQUE,
    original_name TEXT,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL DEFAULT 0,
    caption TEXT,
    uploaded_by TEXT,
    uploaded_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    archived INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_photos_active
    ON photos (archived, expires_at DESC);

  -- Ready for future browser games (leaderboards / high scores)
  CREATE TABLE IF NOT EXISTS game_scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_slug TEXT NOT NULL,
    player_name TEXT NOT NULL,
    score INTEGER NOT NULL,
    metadata_json TEXT,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_game_scores_slug
    ON game_scores (game_slug, score DESC);
`);

export const DEFAULT_SETTINGS: Record<string, string> = {
  site_title: 'Our Little Space',
  site_subtitle: 'A cozy little corner of the internet for two',
  partner_1_name: 'Partner 1',
  partner_2_name: 'Partner 2',
  games_enabled: 'true',
  photo_ttl_hours: '24',
};

const insertSetting = db.prepare(`
  INSERT OR IGNORE INTO settings (key, value, updated_at)
  VALUES (?, ?, ?)
`);

const nowIso = new Date().toISOString();
for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
  insertSetting.run(key, value, nowIso);
}

export function getAllSettings(): Record<string, string> {
  const rows = db.prepare('SELECT key, value FROM settings').all() as Array<{
    key: string;
    value: string;
  }>;
  const result: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    result[row.key] = row.value;
  }
  return result;
}

export function updateSettings(updates: Record<string, string>): Record<string, string> {
  const stmt = db.prepare(`
    INSERT INTO settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `);
  const ts = new Date().toISOString();
  const allowedKeys = new Set(Object.keys(DEFAULT_SETTINGS));
  for (const [key, value] of Object.entries(updates)) {
    if (allowedKeys.has(key)) {
      stmt.run(key, String(value).trim(), ts);
    }
  }
  return getAllSettings();
}
