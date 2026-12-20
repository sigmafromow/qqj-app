import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { UPLOADS_DIR } from '../config.js';
import { db, getAllSettings } from '../db.js';
import { requireSiteAuth } from '../auth.js';

export const photosRouter = Router();
photosRouter.use(requireSiteAuth);

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TO_EXT[file.mimetype] || '.jpg';
    const name = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TO_EXT[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP, GIF, and AVIF images are allowed'));
    }
  },
});

export interface PhotoRow {
  id: number;
  filename: string;
  original_name: string | null;
  mime_type: string;
  size_bytes: number;
  caption: string | null;
  uploaded_by: string | null;
  uploaded_at: string;
  expires_at: string;
  archived: number;
}

export function serializePhoto(row: PhotoRow) {
  const now = Date.now();
  const expiresMs = Date.parse(row.expires_at);
  const isExpired = !Number.isFinite(expiresMs) || expiresMs <= now;
  const status = row.archived ? 'archived' : isExpired ? 'expired' : 'active';
  return {
    id: row.id,
    caption: row.caption,
    uploaded_by: row.uploaded_by,
    uploaded_at: row.uploaded_at,
    expires_at: row.expires_at,
    size_bytes: row.size_bytes,
    mime_type: row.mime_type,
    archived: Boolean(row.archived),
    status,
    image_url: `/api/photos/${row.id}/image`,
  };
}

photosRouter.get('/today', (_req, res) => {
  const nowIso = new Date().toISOString();
  const rows = db
    .prepare(
      `SELECT * FROM photos
       WHERE archived = 0 AND expires_at > ?
       ORDER BY uploaded_at DESC`,
    )
    .all(nowIso) as unknown as PhotoRow[];

  res.json(rows.map(serializePhoto));
});

photosRouter.post('/', (req, res) => {
  upload.single('photo')(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: err.message || 'Upload failed' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'Please select an image to upload' });
      return;
    }

    const settings = getAllSettings();
    const ttlHours = Math.max(1, Math.min(168, Number(settings.photo_ttl_hours) || 24));
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttlHours * 60 * 60 * 1000);

    const caption =
      typeof req.body?.caption === 'string' && req.body.caption.trim()
        ? req.body.caption.trim().slice(0, 300)
        : null;
    const uploadedBy =
      typeof req.body?.uploaded_by === 'string' && req.body.uploaded_by.trim()
        ? req.body.uploaded_by.trim().slice(0, 80)
        : null;

    const result = db
      .prepare(
        `INSERT INTO photos (filename, original_name, mime_type, size_bytes, caption, uploaded_by, uploaded_at, expires_at, archived)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      )
      .run(
        req.file.filename,
        req.file.originalname.slice(0, 200),
        req.file.mimetype,
        req.file.size,
        caption,
        uploadedBy,
        now.toISOString(),
        expiresAt.toISOString(),
      );

    const created = db
      .prepare('SELECT * FROM photos WHERE id = ?')
      .get(Number(result.lastInsertRowid)) as unknown as PhotoRow;

    res.status(201).json(serializePhoto(created));
  });
});

photosRouter.get('/:id/image', (req, res) => {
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

  const safeFilename = path.basename(row.filename);
  const fullPath = path.join(UPLOADS_DIR, safeFilename);

  if (!fs.existsSync(fullPath)) {
    res.status(404).json({ error: 'Photo file not found on disk' });
    return;
  }

  res.setHeader('Content-Type', row.mime_type);
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.sendFile(fullPath);
});

// Soft-archive from the daily feed (remains in Admin archive until permanently deleted)
photosRouter.delete('/:id', (req, res) => {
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

  res.json({ ok: true });
});
