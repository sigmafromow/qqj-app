import { Router } from 'express';
import { db } from '../db.js';
import { requireSiteAuth } from '../auth.js';

export const wishlistRouter = Router();
wishlistRouter.use(requireSiteAuth);

interface WishlistRow {
  id: number;
  title: string;
  url: string | null;
  price: string | null;
  notes: string | null;
  added_by: string | null;
  bought: number;
  created_at: string;
  bought_at: string | null;
}

function sanitizeUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Invalid URL
  }
  return null;
}

function sanitizeOptionalText(raw: unknown, maxLen: number): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

function mapItem(row: WishlistRow) {
  return {
    ...row,
    bought: Boolean(row.bought),
  };
}

wishlistRouter.get('/', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT id, title, url, price, notes, added_by, bought, created_at, bought_at
       FROM wishlist_items
       ORDER BY bought ASC, created_at DESC`,
    )
    .all() as unknown as WishlistRow[];
  res.json(rows.map(mapItem));
});

wishlistRouter.post('/', (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 200) : '';
  if (!title) {
    res.status(400).json({ error: 'Item title is required' });
    return;
  }

  const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  const url = sanitizeUrl(rawUrl);
  if (rawUrl && !url) {
    res.status(400).json({ error: 'Please enter a valid http(s) link' });
    return;
  }

  const price = sanitizeOptionalText(req.body?.price, 50);
  const notes = sanitizeOptionalText(req.body?.notes, 500);
  const addedBy = sanitizeOptionalText(req.body?.added_by, 80);
  const createdAt = new Date().toISOString();

  const result = db
    .prepare(
      `INSERT INTO wishlist_items (title, url, price, notes, added_by, bought, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?)`,
    )
    .run(title, url, price, notes, addedBy, createdAt);

  const created = db
    .prepare('SELECT * FROM wishlist_items WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as unknown as WishlistRow;

  res.status(201).json(mapItem(created));
});

wishlistRouter.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid item ID' });
    return;
  }

  const existing = db
    .prepare('SELECT * FROM wishlist_items WHERE id = ?')
    .get(id) as unknown as WishlistRow | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }

  const title =
    req.body?.title !== undefined
      ? String(req.body.title).trim().slice(0, 200)
      : existing.title;
  if (!title) {
    res.status(400).json({ error: 'Item title cannot be empty' });
    return;
  }

  let url = existing.url;
  if (req.body?.url !== undefined) {
    const rawUrl = typeof req.body.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl) {
      url = null;
    } else {
      const sanitized = sanitizeUrl(rawUrl);
      if (!sanitized) {
        res.status(400).json({ error: 'Please enter a valid http(s) link' });
        return;
      }
      url = sanitized;
    }
  }

  const price =
    req.body?.price !== undefined ? sanitizeOptionalText(req.body.price, 50) : existing.price;
  const notes =
    req.body?.notes !== undefined ? sanitizeOptionalText(req.body.notes, 500) : existing.notes;
  const addedBy =
    req.body?.added_by !== undefined
      ? sanitizeOptionalText(req.body.added_by, 80)
      : existing.added_by;

  let bought = existing.bought;
  let boughtAt = existing.bought_at;
  if (typeof req.body?.bought === 'boolean') {
    bought = req.body.bought ? 1 : 0;
    boughtAt = req.body.bought ? new Date().toISOString() : null;
  }

  db.prepare(
    `UPDATE wishlist_items
     SET title = ?, url = ?, price = ?, notes = ?, added_by = ?, bought = ?, bought_at = ?
     WHERE id = ?`,
  ).run(title, url, price, notes, addedBy, bought, boughtAt, id);

  const updated = db
    .prepare('SELECT * FROM wishlist_items WHERE id = ?')
    .get(id) as unknown as WishlistRow;

  res.json(mapItem(updated));
});

wishlistRouter.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid item ID' });
    return;
  }

  const result = db.prepare('DELETE FROM wishlist_items WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }
  res.json({ ok: true });
});
