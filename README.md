# Private Little Web App

A lightweight, password-protected web app for two, designed to run on a small **AWS Lightsail** instance with **SQLite** and zero personal data committed to the repository.

## Features

- **Password-Protected Access**: Uses environment variables (`SITE_PASSWORD` and a separate `ADMIN_PASSWORD`) with timing-safe verification, rate-limited login endpoints, and signed `HttpOnly` session cookies.
- **Things I want to buy** *(soft pink)*: Shared wishlist with optional links, prices, notes, partner tags, bought/to-buy filters, and check-off support.
- **Photo of the day** *(light blue)*: Drag-and-drop photo uploads with captions, 24-hour display window (configurable in Admin), live countdown, full-size lightbox, and authenticated image serving. Expired photos stay safely archived in Admin.
- **Admin Panel**: Protected by `ADMIN_PASSWORD`. Customize site title, subtitle, partner names, photo duration, and games tab visibility (stored in SQLite, never in code). Includes a Photo Archive (resurface, archive, or permanently delete), one-click CSV & JSON database export, and CSV re-upload/restore.
- **Ready for Future Browser Games**:
  - **React / Canvas games**: Register components in `client/src/games/registry.ts`.
  - **Standalone HTML5 / Phaser / Godot web exports**: Drop any game into `data/games/<slug>/index.html` (with optional `game.json`) on the server—automatically discovered and served behind your password wall at `/games/<slug>/`.
  - **Leaderboard API**: Built-in SQLite `game_scores` table exposed at `GET/POST /api/games/:slug/scores`.

## Tech Stack

- **Backend**: Node.js (`>= 22.5`, using built-in `node:sqlite`), Express, TypeScript, Multer v2, Helmet
- **Frontend**: React 19, Vite, TypeScript, Lucide icons
- **Storage**: Single SQLite file (`data/app.db`) + local disk photo uploads (`data/uploads/`) — all gitignored

---

## Local Development

1. **Install dependencies**:
   ```bash
   npm run install:all
   ```

2. **Create your local `.env`** (gitignored):
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set `SITE_PASSWORD`, `ADMIN_PASSWORD`, and `SESSION_SECRET`.

3. **Run dev servers** (Express on `:3000`, Vite on `:5173`):
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173).

4. **Production build & run locally**:
   ```bash
   npm run build
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to AWS Lightsail

This app is intentionally lightweight so it runs comfortably on a **512 MB – 1 GB RAM** Lightsail Ubuntu/Debian instance.

### 1. Install Node.js 22+ (or 24) on Lightsail
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs git
```

### 2. Clone & Build
```bash
git clone <your-repo-url> /var/www/qqj-app
cd /var/www/qqj-app
npm run install:all
npm run build
```

### 3. Configure Environment Variables
```bash
cp .env.example .env
chmod 600 .env
nano .env
```
Set strong values:
```env
PORT=3000
NODE_ENV=production
SITE_PASSWORD=your-strong-shared-password
ADMIN_PASSWORD=your-separate-admin-password
SESSION_SECRET=<output of `openssl rand -hex 32`>
DATA_DIR=./data
TRUST_PROXY=true
COOKIE_SECURE=true
```
> **Note**: If testing over plain HTTP before setting up HTTPS, temporarily set `COOKIE_SECURE=false` so cookies work without TLS. Once HTTPS is enabled, set `COOKIE_SECURE=true`.

### 4. Run with `systemd` (or PM2)
Create `/etc/systemd/system/qqj-app.service`:
```ini
[Unit]
Description=QQJ Private Web App
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/var/www/qqj-app
ExecStart=/usr/bin/npm start
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```
Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now qqj-app
```

### 5. HTTPS Reverse Proxy with Caddy (Easiest)
Install [Caddy](https://caddyserver.com/docs/install) and put this in `/etc/caddy/Caddyfile`:
```caddy
yourdomain.com {
    reverse_proxy localhost:3000
}
```
Caddy automatically obtains and renews Let's Encrypt HTTPS certificates.

### 6. Backups & Resetting Data
All persistent data lives inside `data/` (`data/app.db` and `data/uploads/`).
- **CSV / JSON Export & Restore**: From the **Admin → Data & Backups** tab, you can download the SQLite database as a `.csv` (or `.json`) file, and re-upload a `.csv` file later in either **Replace** (clean restore) or **Merge** mode.
- **Reset Script (Lightsail)**: Run `./scripts/reset-data.sh` on the server to stop `qqj-app` and wipe `data/app.db*` and `data/uploads/` (pass `--restart` to start the service back up immediately).
