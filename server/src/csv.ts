import { db, DEFAULT_SETTINGS, getAllSettings } from './db.js';

export type CsvImportMode = 'replace' | 'merge';

export type TableName = 'settings' | 'wishlist_items' | 'photos' | 'game_scores';

const TABLE_COLUMNS: Record<TableName, readonly string[]> = {
  settings: ['key', 'value', 'updated_at'],
  wishlist_items: [
    'id',
    'title',
    'url',
    'price',
    'notes',
    'added_by',
    'bought',
    'created_at',
    'bought_at',
  ],
  photos: [
    'id',
    'filename',
    'original_name',
    'mime_type',
    'size_bytes',
    'caption',
    'uploaded_by',
    'uploaded_at',
    'expires_at',
    'archived',
  ],
  game_scores: ['id', 'game_slug', 'player_name', 'score', 'metadata_json', 'created_at'],
};

const VALID_TABLES = new Set<TableName>(['settings', 'wishlist_items', 'photos', 'game_scores']);

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function encodeCsvRow(cells: readonly unknown[]): string {
  return cells.map(escapeCsvCell).join(',');
}

/**
 * RFC 4180 compliant CSV parser handling quoted multiline cells, escaped quotes,
 * CRLF/LF line endings, and optional UTF-8 BOM.
 */
export function parseCsvRows(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"' && cell.length === 0) {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') {
        i++;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (inQuotes) {
    throw new Error('Malformed CSV: unclosed quoted field');
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

export function exportDatabaseToCsv(): string {
  const lines: string[] = [];

  const settingsRows = db
    .prepare('SELECT key, value, updated_at FROM settings ORDER BY key ASC')
    .all() as Array<Record<string, unknown>>;
  const wishlistRows = db
    .prepare(
      'SELECT id, title, url, price, notes, added_by, bought, created_at, bought_at FROM wishlist_items ORDER BY id ASC',
    )
    .all() as Array<Record<string, unknown>>;
  const photoRows = db
    .prepare(
      'SELECT id, filename, original_name, mime_type, size_bytes, caption, uploaded_by, uploaded_at, expires_at, archived FROM photos ORDER BY id ASC',
    )
    .all() as Array<Record<string, unknown>>;
  const scoreRows = db
    .prepare(
      'SELECT id, game_slug, player_name, score, metadata_json, created_at FROM game_scores ORDER BY id ASC',
    )
    .all() as Array<Record<string, unknown>>;

  const datasets: Array<[TableName, Array<Record<string, unknown>>]> = [
    ['settings', settingsRows],
    ['wishlist_items', wishlistRows],
    ['photos', photoRows],
    ['game_scores', scoreRows],
  ];

  datasets.forEach(([tableName, rows], idx) => {
    if (idx > 0) lines.push('');
    const cols = TABLE_COLUMNS[tableName];
    lines.push(`# table:${tableName}`);
    lines.push(encodeCsvRow(cols));
    for (const r of rows) {
      lines.push(encodeCsvRow(cols.map((c) => r[c])));
    }
  });

  // Prefix UTF-8 BOM so Excel opens emojis, £, and CJK characters cleanly
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

interface ParsedSection {
  table: TableName;
  headers: string[];
  rows: Array<Record<string, string>>;
}

function isBlankRow(row: string[]): boolean {
  return row.every((c) => c.trim() === '');
}

function detectTableFromHeaders(headers: string[]): TableName | null {
  const set = new Set(headers);
  if (set.has('key') && set.has('value')) return 'settings';
  if (set.has('filename') && set.has('mime_type')) return 'photos';
  if (set.has('game_slug') && set.has('player_name') && set.has('score')) return 'game_scores';
  if (set.has('title')) return 'wishlist_items';
  return null;
}

function parseSections(csvText: string): ParsedSection[] {
  const rawRows = parseCsvRows(csvText);
  const sections: ParsedSection[] = [];
  let current: ParsedSection | null = null;
  let awaitingHeaderFor: TableName | null = null;

  for (let lineIdx = 0; lineIdx < rawRows.length; lineIdx++) {
    const row = rawRows[lineIdx];
    if (isBlankRow(row)) continue;

    const firstCell = row[0].trim();

    // Section marker row, e.g. "# table:wishlist_items" (tolerant of trailing empty Excel commas)
    if (firstCell.startsWith('#')) {
      const match = /^#\s*table\s*:\s*([a-z_]+)$/i.exec(firstCell);
      if (match) {
        const tableName = match[1].toLowerCase() as TableName;
        if (!VALID_TABLES.has(tableName)) {
          throw new Error(`Unknown table "${match[1]}" on row ${lineIdx + 1}`);
        }
        awaitingHeaderFor = tableName;
        current = null;
      }
      continue;
    }

    if (awaitingHeaderFor) {
      const headers = row.map((h) => h.trim().toLowerCase());
      // Trim trailing empty cells added by spreadsheet editors on narrower tables
      while (headers.length > 0 && headers[headers.length - 1] === '') {
        headers.pop();
      }
      if (headers.length === 0) {
        throw new Error(`Empty header row for table "${awaitingHeaderFor}" on row ${lineIdx + 1}`);
      }
      current = { table: awaitingHeaderFor, headers, rows: [] };
      sections.push(current);
      awaitingHeaderFor = null;
      continue;
    }

    // Fallback: single-table CSV without a "# table:<name>" marker
    if (!current) {
      const headers = row.map((h) => h.trim().toLowerCase());
      while (headers.length > 0 && headers[headers.length - 1] === '') {
        headers.pop();
      }
      const detected = detectTableFromHeaders(headers);
      if (!detected) {
        throw new Error(
          'Could not detect target table from CSV headers. Include a "# table:<name>" header or standard table columns.',
        );
      }
      current = { table: detected, headers, rows: [] };
      sections.push(current);
      continue;
    }

    const record: Record<string, string> = {};
    for (let c = 0; c < current.headers.length; c++) {
      const colName = current.headers[c];
      if (colName) {
        record[colName] = row[c] ?? '';
      }
    }
    current.rows.push(record);
  }

  if (awaitingHeaderFor) {
    // A "# table:..." marker at the very end of the file with no rows is harmless
    sections.push({
      table: awaitingHeaderFor,
      headers: [...TABLE_COLUMNS[awaitingHeaderFor]],
      rows: [],
    });
  }

  if (sections.length === 0) {
    throw new Error('CSV file is empty');
  }

  return sections;
}

function parseOptionalIntId(raw: string | undefined): number | null {
  if (!raw || !raw.trim()) return null;
  const n = Number(raw.trim());
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`Invalid numeric ID "${raw}"`);
  }
  return n;
}

function parseFlag(raw: string | undefined): number {
  if (!raw) return 0;
  const v = raw.trim().toLowerCase();
  return v === '1' || v === 'true' || v === 'yes' ? 1 : 0;
}

function nullIfEmpty(raw: string | undefined, maxLen?: number): string | null {
  if (raw === undefined) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

export interface CsvImportSummary {
  mode: CsvImportMode;
  imported: Record<TableName, number>;
  settings: Record<string, string>;
}

export function importDatabaseFromCsv(
  csvText: string,
  mode: CsvImportMode = 'replace',
): CsvImportSummary {
  const sections = parseSections(csvText);
  const nowIso = new Date().toISOString();
  const allowedSettingKeys = new Set(Object.keys(DEFAULT_SETTINGS));

  const imported: Record<TableName, number> = {
    settings: 0,
    wishlist_items: 0,
    photos: 0,
    game_scores: 0,
  };

  const tablesInFile = new Set<TableName>(sections.map((s) => s.table));

  db.exec('BEGIN IMMEDIATE');
  try {
    if (mode === 'replace') {
      for (const table of tablesInFile) {
        db.prepare(`DELETE FROM ${table}`).run();
        if (table !== 'settings') {
          db.prepare('DELETE FROM sqlite_sequence WHERE name = ?').run(table);
        }
      }
      if (tablesInFile.has('settings')) {
        const seedSetting = db.prepare(
          'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
        );
        for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
          seedSetting.run(k, v, nowIso);
        }
      }
    }

    const upsertSetting = db.prepare(`
      INSERT INTO settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `);

    const upsertWishlist = db.prepare(`
      INSERT INTO wishlist_items (id, title, url, price, notes, added_by, bought, created_at, bought_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        url = excluded.url,
        price = excluded.price,
        notes = excluded.notes,
        added_by = excluded.added_by,
        bought = excluded.bought,
        created_at = excluded.created_at,
        bought_at = excluded.bought_at
    `);

    const upsertPhoto = db.prepare(`
      INSERT INTO photos (id, filename, original_name, mime_type, size_bytes, caption, uploaded_by, uploaded_at, expires_at, archived)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        filename = excluded.filename,
        original_name = excluded.original_name,
        mime_type = excluded.mime_type,
        size_bytes = excluded.size_bytes,
        caption = excluded.caption,
        uploaded_by = excluded.uploaded_by,
        uploaded_at = excluded.uploaded_at,
        expires_at = excluded.expires_at,
        archived = excluded.archived
      ON CONFLICT(filename) DO UPDATE SET
        original_name = excluded.original_name,
        mime_type = excluded.mime_type,
        size_bytes = excluded.size_bytes,
        caption = excluded.caption,
        uploaded_by = excluded.uploaded_by,
        uploaded_at = excluded.uploaded_at,
        expires_at = excluded.expires_at,
        archived = excluded.archived
    `);

    const upsertGameScore = db.prepare(`
      INSERT INTO game_scores (id, game_slug, player_name, score, metadata_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        game_slug = excluded.game_slug,
        player_name = excluded.player_name,
        score = excluded.score,
        metadata_json = excluded.metadata_json,
        created_at = excluded.created_at
    `);

    for (const section of sections) {
      if (section.table === 'settings') {
        for (const r of section.rows) {
          const key = (r.key ?? '').trim();
          if (!key || !allowedSettingKeys.has(key)) continue;
          let value = (r.value ?? '').trim();
          if (key === 'photo_ttl_hours') {
            const parsed = Number(value);
            if (!Number.isFinite(parsed) || parsed < 1 || parsed > 168) {
              throw new Error(`Invalid photo_ttl_hours "${value}" (must be 1–168)`);
            }
            value = String(Math.round(parsed));
          } else if (key === 'games_enabled') {
            value = value.toLowerCase() === 'false' ? 'false' : 'true';
          }
          const updatedAt = nullIfEmpty(r.updated_at) ?? nowIso;
          upsertSetting.run(key, value, updatedAt);
          imported.settings++;
        }
      } else if (section.table === 'wishlist_items') {
        for (const r of section.rows) {
          const title = (r.title ?? '').trim().slice(0, 200);
          if (!title) {
            throw new Error('Wishlist item row is missing a title');
          }
          const id = parseOptionalIntId(r.id);
          const url = nullIfEmpty(r.url, 1000);
          const price = nullIfEmpty(r.price, 50);
          const notes = nullIfEmpty(r.notes, 500);
          const addedBy = nullIfEmpty(r.added_by, 80);
          const bought = parseFlag(r.bought);
          const createdAt = nullIfEmpty(r.created_at) ?? nowIso;
          const boughtAt = nullIfEmpty(r.bought_at) ?? (bought ? nowIso : null);
          upsertWishlist.run(id, title, url, price, notes, addedBy, bought, createdAt, boughtAt);
          imported.wishlist_items++;
        }
      } else if (section.table === 'photos') {
        for (const r of section.rows) {
          const filename = (r.filename ?? '').trim();
          const mimeType = (r.mime_type ?? '').trim() || 'image/jpeg';
          if (!filename) {
            throw new Error('Photo row is missing a filename');
          }
          const id = parseOptionalIntId(r.id);
          const originalName = nullIfEmpty(r.original_name, 200);
          const sizeBytesRaw = Number((r.size_bytes ?? '0').trim() || '0');
          const sizeBytes = Number.isFinite(sizeBytesRaw) && sizeBytesRaw >= 0 ? Math.round(sizeBytesRaw) : 0;
          const caption = nullIfEmpty(r.caption, 300);
          const uploadedBy = nullIfEmpty(r.uploaded_by, 80);
          const uploadedAt = nullIfEmpty(r.uploaded_at) ?? nowIso;
          const expiresAt = nullIfEmpty(r.expires_at) ?? nowIso;
          const archived = parseFlag(r.archived);
          upsertPhoto.run(
            id,
            filename,
            originalName,
            mimeType,
            sizeBytes,
            caption,
            uploadedBy,
            uploadedAt,
            expiresAt,
            archived,
          );
          imported.photos++;
        }
      } else if (section.table === 'game_scores') {
        for (const r of section.rows) {
          const gameSlug = (r.game_slug ?? '').trim().slice(0, 64);
          const playerName = (r.player_name ?? '').trim().slice(0, 80);
          const scoreNum = Number((r.score ?? '').trim());
          if (!gameSlug || !playerName || !Number.isFinite(scoreNum)) {
            throw new Error('Game score row requires game_slug, player_name, and numeric score');
          }
          const id = parseOptionalIntId(r.id);
          const metadataJson = nullIfEmpty(r.metadata_json, 1000);
          const createdAt = nullIfEmpty(r.created_at) ?? nowIso;
          upsertGameScore.run(
            id,
            gameSlug,
            playerName,
            Math.round(scoreNum),
            metadataJson,
            createdAt,
          );
          imported.game_scores++;
        }
      }
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    mode,
    imported,
    settings: getAllSettings(),
  };
}
