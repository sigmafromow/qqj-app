import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { STATIC_GAMES_DIR, UPLOADS_DIR } from '../config.js';
import { db, getAllSettings, updateSettings } from '../db.js';
import { requireAdminAuth } from '../auth.js';
import { exportDatabaseToCsv, importDatabaseFromCsv, type CsvImportMode } from '../csv.js';
import { serializePhoto, type PhotoRow } from './photos.js';

const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
});

export const adminRouter = Router();
adminRouter.use(requireAdminAuth);

adminRouter.put('/settings', (req, res) => {
  if (!req.body || typeof req.body !== 'object') {
    res.status(400).json({ error: 'Invalid settings payload' });
    return;
  }

  const updates: Record<string, string> = {};
  for (const [key, value] of Object.entries(req.body as Record<string, unknown>)) {
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      updates[key] = String(value);
    }
  }

  if (updates.photo_ttl_hours !== undefined) {
    const parsed = Number(updates.photo_ttl_hours);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 168) {
      res.status(400).json({ error: 'Photo duration must be between 1 and 168 hours' });
      return;
    }
    updates.photo_ttl_hours = String(Math.round(parsed));
  }

  const saved = updateSettings(updates);
  res.json(saved);
});

adminRouter.get('/photos', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM photos ORDER BY uploaded_at DESC')
    .all() as unknown as PhotoRow[];
  res.json(rows.map(serializePhoto));
});

adminRouter.post('/photos/:id/extend', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid photo ID' });
    return;
  }

  const settings = getAllSettings();
  const ttlHours = Math.max(1, Math.min(168, Number(settings.photo_ttl_hours) || 24));
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000).toISOString();

  const result = db
    .prepare('UPDATE photos SET archived = 0, expires_at = ? WHERE id = ?')
    .run(expiresAt, id);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Photo not found' });
    return;
  }

  const updated = db
    .prepare('SELECT * FROM photos WHERE id = ?')
    .get(id) as unknown as PhotoRow;

  res.json(serializePhoto(updated));
});

adminRouter.post('/photos/:id/archive', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid photo ID' });
    return;
  }

  const result = db.prepare('UPDATE photos SET archived = 1 WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Photo not found' });
    return;
  }

  const updated = db
    .prepare('SELECT * FROM photos WHERE id = ?')
    .get(id) as unknown as PhotoRow;

  res.json(serializePhoto(updated));
});

adminRouter.delete('/photos/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid photo ID' });
    return;
  }

  const row = db
    .prepare('SELECT * FROM photos WHERE id = ?')
    .get(id) as unknown as PhotoRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Photo not found' });
    return;
  }

  db.prepare('DELETE FROM photos WHERE id = ?').run(id);

  const safeFilename = path.basename(row.filename);
  const fullPath = path.join(UPLOADS_DIR, safeFilename);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    console.warn('[admin] Failed to delete photo file from disk:', err);
  }

  res.json({ ok: true });
});

adminRouter.delete('/wishlist/bought', (_req, res) => {
  const result = db.prepare('DELETE FROM wishlist_items WHERE bought = 1').run();
  res.json({ deleted: Number(result.changes) });
});

adminRouter.get('/stats', (_req, res) => {
  const nowIso = new Date().toISOString();
  const wishlistTotal = (
    db.prepare('SELECT COUNT(*) as c FROM wishlist_items').get() as { c: number }
  ).c;
  const wishlistBought = (
    db.prepare('SELECT COUNT(*) as c FROM wishlist_items WHERE bought = 1').get() as { c: number }
  ).c;
  const photosTotal = (
    db.prepare('SELECT COUNT(*) as c FROM photos').get() as { c: number }
  ).c;
  const photosActive = (
    db
      .prepare('SELECT COUNT(*) as c FROM photos WHERE archived = 0 AND expires_at > ?')
      .get(nowIso) as { c: number }
  ).c;
  const storageBytes = (
    db.prepare('SELECT COALESCE(SUM(size_bytes), 0) as total FROM photos').get() as {
      total: number;
    }
  ).total;

  let staticGamesCount = 0;
  try {
    const entries = fs.readdirSync(STATIC_GAMES_DIR, { withFileTypes: true });
    staticGamesCount = entries.filter(
      (e) => e.isDirectory() && fs.existsSync(path.join(STATIC_GAMES_DIR, e.name, 'index.html')),
    ).length;
  } catch {
    staticGamesCount = 0;
  }

  res.json({
    wishlist_total: wishlistTotal,
    wishlist_bought: wishlistBought,
    photos_total: photosTotal,
    photos_active: photosActive,
    storage_bytes: storageBytes,
    static_games_count: staticGamesCount,
  });
});

adminRouter.get('/export', (_req, res) => {
  const payload = {
    exported_at: new Date().toISOString(),
    settings: getAllSettings(),
    wishlist_items: db.prepare('SELECT * FROM wishlist_items ORDER BY id ASC').all(),
    photos: db.prepare('SELECT * FROM photos ORDER BY id ASC').all(),
    game_scores: db.prepare('SELECT * FROM game_scores ORDER BY id ASC').all(),
  };

  res.setHeader('Content-Type', 'application/json');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="qqj-backup-${new Date().toISOString().slice(0, 10)}.json"`,
  );
  res.send(JSON.stringify(payload, null, 2));
});

adminRouter.get('/export/csv', (_req, res) => {
  const csv = exportDatabaseToCsv();
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="qqj-backup-${new Date().toISOString().slice(0, 10)}.csv"`,
  );
  res.send(csv);
});

adminRouter.post('/import/csv', (req, res) => {
  csvUpload.single('file')(req, res, (uploadErr) => {
    if (uploadErr) {
      res.status(400).json({ error: uploadErr.message || 'CSV upload failed' });
      return;
    }

    const csvText = req.file
      ? req.file.buffer.toString('utf8')
      : typeof req.body?.csv === 'string'
        ? req.body.csv
        : '';

    if (!csvText.trim()) {
      res.status(400).json({ error: 'Please select a non-empty CSV file to upload' });
      return;
    }

    const rawMode = req.body?.mode;
    const mode: CsvImportMode = rawMode === 'merge' ? 'merge' : 'replace';

    try {
      const summary = importDatabaseFromCsv(csvText, mode);
      res.json({ ok: true, ...summary });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Failed to import CSV file',
      });
    }
  });
});
