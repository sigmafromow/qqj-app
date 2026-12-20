import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { STATIC_GAMES_DIR } from '../config.js';
import { db } from '../db.js';
import { requireSiteAuth } from '../auth.js';

export const gamesRouter = Router();
gamesRouter.use(requireSiteAuth);

interface StaticGameInfo {
  slug: string;
  title: string;
  description: string;
  url: string;
  source: 'static';
}

/**
 * Discovers any standalone HTML5/Canvas/Phaser/Godot browser games dropped into
 * `data/games/<slug>/index.html` (with optional `game.json` metadata).
 */
gamesRouter.get('/', (_req, res) => {
  const games: StaticGameInfo[] = [];

  try {
    const entries = fs.readdirSync(STATIC_GAMES_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const gameDir = path.join(STATIC_GAMES_DIR, entry.name);
      const indexPath = path.join(gameDir, 'index.html');
      if (!fs.existsSync(indexPath)) continue;

      let title = entry.name
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      let description = 'Playable browser game';

      const manifestPath = path.join(gameDir, 'game.json');
      if (fs.existsSync(manifestPath)) {
        try {
          const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
            title?: string;
            description?: string;
          };
          if (manifest.title) title = manifest.title;
          if (manifest.description) description = manifest.description;
        } catch {
          // Ignore malformed manifest
        }
      }

      games.push({
        slug: entry.name,
        title,
        description,
        url: `/games/${encodeURIComponent(entry.name)}/index.html`,
        source: 'static',
      });
    }
  } catch {
    // Directory may be empty
  }

  res.json(games);
});

gamesRouter.get('/:slug/scores', (req, res) => {
  const slug = req.params.slug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!slug) {
    res.status(400).json({ error: 'Invalid game slug' });
    return;
  }

  const rows = db
    .prepare(
      `SELECT id, game_slug, player_name, score, metadata_json, created_at
       FROM game_scores
       WHERE game_slug = ?
       ORDER BY score DESC, created_at ASC
       LIMIT 25`,
    )
    .all(slug);

  res.json(rows);
});

gamesRouter.post('/:slug/scores', (req, res) => {
  const slug = req.params.slug.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!slug) {
    res.status(400).json({ error: 'Invalid game slug' });
    return;
  }

  const playerName =
    typeof req.body?.player_name === 'string' ? req.body.player_name.trim().slice(0, 80) : '';
  const score = Number(req.body?.score);

  if (!playerName || !Number.isFinite(score)) {
    res.status(400).json({ error: 'player_name and numeric score are required' });
    return;
  }

  const metadataJson =
    req.body?.metadata !== undefined ? JSON.stringify(req.body.metadata).slice(0, 1000) : null;
  const createdAt = new Date().toISOString();

  const result = db
    .prepare(
      `INSERT INTO game_scores (game_slug, player_name, score, metadata_json, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(slug, playerName, Math.round(score), metadataJson, createdAt);

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    game_slug: slug,
    player_name: playerName,
    score: Math.round(score),
    created_at: createdAt,
  });
});
