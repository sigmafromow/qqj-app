import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { CLIENT_DIST_DIR, config, STATIC_GAMES_DIR } from './config.js';
import { requireSiteAuth } from './auth.js';
import { authRouter } from './routes/auth.js';
import { wishlistRouter } from './routes/wishlist.js';
import { photosRouter } from './routes/photos.js';
import { adminRouter } from './routes/admin.js';
import { gamesRouter } from './routes/games.js';

export const app = express();

if (config.trustProxy) {
  app.set('trust proxy', 1);
}

app.use(
  helmet({
    // Allow inline styles/scripts needed for embedded future HTML5 games & Google Fonts
    contentSecurityPolicy: false,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// Health check (unauthenticated, no personal data)
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// API routes
app.use('/api/auth', authRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/photos', photosRouter);
app.use('/api/admin', adminRouter);
app.use('/api/games', gamesRouter);

// Protected static mount for future standalone HTML5/Canvas/Phaser/Godot games
// Drop any game into `data/games/<slug>/index.html` and it's automatically password-protected.
app.use('/games', requireSiteAuth, express.static(STATIC_GAMES_DIR));

// Serve built React frontend in production
if (fs.existsSync(CLIENT_DIST_DIR)) {
  app.use(express.static(CLIENT_DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/games/')) {
      next();
      return;
    }
    res.sendFile(path.join(CLIENT_DIST_DIR, 'index.html'));
  });
}

// Generic error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error('[server] Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
  },
);

if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, () => {
    console.log(`[server] Running on http://localhost:${config.port}`);
  });
}
