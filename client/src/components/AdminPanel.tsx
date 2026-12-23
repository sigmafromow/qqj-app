import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Archive,
  Download,
  FileSpreadsheet,
  Lock,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { api } from '../api';
import type { AdminStats, CsvImportMode, PhotoItem, SiteSettings } from '../types';
import { FloatingCloudSvg, PastelStarSvg, SparkleSvg } from './KawaiiArt';

interface AdminPanelProps {
  isAdmin: boolean;
  settings: SiteSettings;
  onAdminAuthChange: (isAdmin: boolean) => void;
  onSettingsUpdated: (settings: SiteSettings) => void;
}

type AdminTab = 'settings' | 'photos' | 'data';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminPanel({
  isAdmin,
  settings,
  onAdminAuthChange,
  onSettingsUpdated,
}: AdminPanelProps) {
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('settings');
  const [formSettings, setFormSettings] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvMode, setCsvMode] = useState<CsvImportMode>('replace');
  const [importingCsv, setImportingCsv] = useState(false);
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  async function loadAdminData() {
    try {
      const [allPhotos, adminStats] = await Promise.all([
        api.getAdminPhotos(),
        api.getAdminStats(),
      ]);
      setPhotos(allPhotos);
      setStats(adminStats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data');
    }
  }

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    }
  }, [isAdmin]);

  async function handleAdminLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      await api.adminLogin(adminPassword);
      setAdminPassword('');
      onAdminAuthChange(true);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid admin password');
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleAdminLogout() {
    await api.adminLogout();
    onAdminAuthChange(false);
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setSavingSettings(true);
    try {
      const updated = await api.updateSettings(formSettings);
      onSettingsUpdated(updated);
      setMessage('Settings saved to SQLite database.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleExtendPhoto(id: number) {
    try {
      const updated = await api.extendPhoto(id);
      setPhotos((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setMessage('Photo restored to today’s feed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not extend photo');
    }
  }

  async function handleArchivePhoto(id: number) {
    try {
      const updated = await api.archivePhoto(id);
      setPhotos((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not archive photo');
    }
  }

  async function handleDeletePhoto(id: number) {
    if (!window.confirm('Permanently delete this photo from disk and database?')) return;
    try {
      await api.deletePhotoPermanently(id);
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      void loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete photo');
    }
  }

  async function handleClearBought() {
    if (!window.confirm('Remove all items marked as bought from the wishlist?')) return;
    try {
      const res = await api.clearBoughtItems();
      setMessage(`Cleared ${res.deleted} bought item(s).`);
      void loadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear items');
    }
  }

  async function handleImportCsv(e: FormEvent) {
    e.preventDefault();
    if (!csvFile) return;

    if (
      csvMode === 'replace' &&
      !window.confirm(
        'Replace current database rows with the uploaded CSV? Make sure you downloaded a backup first if needed.',
      )
    ) {
      return;
    }

    setMessage(null);
    setError(null);
    setImportingCsv(true);
    try {
      const result = await api.importCsvBackup(csvFile, csvMode);
      onSettingsUpdated(result.settings);
      setCsvFile(null);
      if (csvInputRef.current) {
        csvInputRef.current.value = '';
      }
      await loadAdminData();
      const counts = result.imported;
      setMessage(
        `CSV imported (${result.mode}): ${counts.settings} setting(s), ${counts.wishlist_items} wishlist item(s), ${counts.photos} photo record(s), ${counts.game_scores} game score(s).`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import CSV');
    } finally {
      setImportingCsv(false);
    }
  }

  if (!isAdmin) {
    return (
      <section className="kawaii-card kawaii-card-blue" style={{ maxWidth: 460, margin: '8px auto' }}>
        <div className="kawaii-card-banner banner-blue">
          <div className="panel-title-wrap">
            <div className="panel-badge badge-blue" style={{ color: '#2b679b' }}>
              <Lock size={21} strokeWidth={2.3} />
            </div>
            <div>
              <h2 className="panel-title">Admin Access</h2>
              <p className="panel-subtitle">Unlock settings, photo archive &amp; backups</p>
            </div>
          </div>

          <div className="banner-decor" aria-hidden="true">
            <FloatingCloudSvg className="banner-blue-cloud-top" />
            <PastelStarSvg color="yellow" className="banner-blue-star" />
            <SparkleSvg color="#ffffff" className="banner-blue-sparkle-1" />
          </div>
        </div>

        <div className="kawaii-card-body">
          <form className="gate-form" onSubmit={handleAdminLogin}>
            <input
              type="password"
              className="input input-blue"
              placeholder="Admin password..."
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              autoFocus
              required
            />
            {loginError && <div className="error-banner">{loginError}</div>}
            <button type="submit" className="btn btn-blue" disabled={loggingIn}>
              {loggingIn ? 'Checking...' : 'Unlock Admin'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="kawaii-card kawaii-card-blue">
      <div className="kawaii-card-banner banner-blue">
        <div className="panel-title-wrap">
          <div className="panel-badge badge-blue" style={{ color: '#2b679b' }}>
            <ShieldCheck size={22} strokeWidth={2.2} />
          </div>
          <div>
            <h2 className="panel-title">Admin Panel</h2>
            <p className="panel-subtitle">
              All personal names and settings live in SQLite — never in the public repo.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="nav-pill nav-pill-home"
          style={{ position: 'relative', zIndex: 2 }}
          onClick={handleAdminLogout}
        >
          <Lock size={14} /> Lock Admin
        </button>
      </div>

      <div className="kawaii-card-body">
        {stats && (
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-label">Wishlist Items</div>
              <div className="stat-value">
                {stats.wishlist_total - stats.wishlist_bought} active / {stats.wishlist_bought}{' '}
                bought
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Photos</div>
              <div className="stat-value">
                {stats.photos_active} today / {stats.photos_total} total
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Photo Storage</div>
              <div className="stat-value">{formatBytes(stats.storage_bytes)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Static Games</div>
              <div className="stat-value">{stats.static_games_count}</div>
            </div>
          </div>
        )}

        <div className="admin-tabs">
          <button
            type="button"
            className={`filter-pill ${tab === 'settings' ? 'active' : ''}`}
            onClick={() => {
              setTab('settings');
              setMessage(null);
              setError(null);
            }}
          >
            <Settings size={14} /> Site Settings
          </button>
          <button
            type="button"
            className={`filter-pill ${tab === 'photos' ? 'active' : ''}`}
            onClick={() => {
              setTab('photos');
              setMessage(null);
              setError(null);
            }}
          >
            <Archive size={14} /> Photo Archive ({photos.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${tab === 'data' ? 'active' : ''}`}
            onClick={() => {
              setTab('data');
              setMessage(null);
              setError(null);
            }}
          >
            <Download size={14} /> Data &amp; Backups
          </button>
        </div>

        {message && (
          <div className="success-banner" style={{ marginBottom: 14 }}>
            {message}
          </div>
        )}
        {error && (
          <div className="error-banner" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        {tab === 'settings' && (
          <form className="admin-subcard" onSubmit={handleSaveSettings}>
            <div className="input-row">
              <div>
                <label className="field-label" htmlFor="site_title">
                  Site Title
                </label>
                <input
                  id="site_title"
                  className="input input-blue"
                  value={formSettings.site_title}
                  onChange={(e) =>
                    setFormSettings((s) => ({ ...s, site_title: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="field-label" htmlFor="site_subtitle">
                  Site Subtitle
                </label>
                <input
                  id="site_subtitle"
                  className="input input-blue"
                  value={formSettings.site_subtitle}
                  onChange={(e) =>
                    setFormSettings((s) => ({ ...s, site_subtitle: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="input-row">
              <div>
                <label className="field-label" htmlFor="partner_1_name">
                  Partner 1 Name
                </label>
                <input
                  id="partner_1_name"
                  className="input input-blue"
                  value={formSettings.partner_1_name}
                  onChange={(e) =>
                    setFormSettings((s) => ({ ...s, partner_1_name: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="field-label" htmlFor="partner_2_name">
                  Partner 2 Name
                </label>
                <input
                  id="partner_2_name"
                  className="input input-blue"
                  value={formSettings.partner_2_name}
                  onChange={(e) =>
                    setFormSettings((s) => ({ ...s, partner_2_name: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="input-row">
              <div>
                <label className="field-label" htmlFor="photo_ttl_hours">
                  Photo Display Duration (hours)
                </label>
                <input
                  id="photo_ttl_hours"
                  type="number"
                  min={1}
                  max={168}
                  className="input input-blue"
                  value={formSettings.photo_ttl_hours}
                  onChange={(e) =>
                    setFormSettings((s) => ({ ...s, photo_ttl_hours: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="field-label" htmlFor="games_enabled">
                  Show Games Tab
                </label>
                <select
                  id="games_enabled"
                  className="select input-blue"
                  value={formSettings.games_enabled}
                  onChange={(e) =>
                    setFormSettings((s) => ({ ...s, games_enabled: e.target.value }))
                  }
                >
                  <option value="true">Visible</option>
                  <option value="false">Hidden</option>
                </select>
              </div>
            </div>

            <div>
              <button type="submit" className="btn btn-add-pink" disabled={savingSettings}>
                <Save size={16} />
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        )}

        {tab === 'photos' && (
          <div>
            {photos.length === 0 ? (
              <div className="empty-banner empty-banner-blue">
                <span>No photos have been uploaded yet.</span>
              </div>
            ) : (
              <div className="photo-grid">
                {photos.map((photo) => (
                  <article key={photo.id} className="photo-card">
                    <div className="photo-thumb-btn" style={{ cursor: 'default' }}>
                      <img
                        src={photo.image_url}
                        alt={photo.caption || 'Archived photo'}
                        className="photo-thumb"
                        loading="lazy"
                      />
                    </div>
                    <div className="photo-card-body">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 6,
                        }}
                      >
                        <span className={`status-badge status-${photo.status}`}>
                          {photo.status}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(photo.uploaded_at).toLocaleDateString()}
                        </span>
                      </div>

                      {photo.caption && <p className="photo-caption">{photo.caption}</p>}
                      {photo.uploaded_by && (
                        <span className="author-tag" style={{ alignSelf: 'flex-start' }}>
                          {photo.uploaded_by}
                        </span>
                      )}

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => handleExtendPhoto(photo.id)}
                          title="Show on today's feed for another 24 hours"
                        >
                          <RotateCcw size={13} /> Resurface
                        </button>
                        {photo.status === 'active' && (
                          <button
                            type="button"
                            className="btn btn-soft btn-sm"
                            onClick={() => handleArchivePhoto(photo.id)}
                          >
                            <Archive size={13} /> Archive
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => handleDeletePhoto(photo.id)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'data' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="admin-subcard">
              <h3 style={{ fontSize: '1.02rem', color: 'var(--blue-text)' }}>
                Export Database Backups
              </h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Export all SQLite tables (settings, wishlist items, photo metadata, and game scores)
                as a CSV or JSON file, or tidy up completed wishlist items.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a
                  href="/api/admin/export/csv"
                  className="btn btn-blue"
                  style={{ textDecoration: 'none' }}
                >
                  <FileSpreadsheet size={16} /> Download CSV Backup
                </a>
                <a
                  href="/api/admin/export"
                  className="btn btn-soft"
                  style={{ textDecoration: 'none' }}
                >
                  <Download size={16} /> Download JSON Backup
                </a>
                <button type="button" className="btn btn-danger-soft" onClick={handleClearBought}>
                  <Trash2 size={16} /> Clear Bought Wishlist Items
                </button>
              </div>
            </div>

            <form className="admin-subcard" onSubmit={handleImportCsv}>
              <h3 style={{ fontSize: '1.02rem', color: 'var(--blue-text)' }}>
                Restore / Upload CSV into SQLite
              </h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Upload a previously exported <code>.csv</code> backup (or a single-table CSV) to
                populate SQLite. Note: CSV files store database rows only, not raw image files in{' '}
                <code>data/uploads/</code>.
              </p>

              <div className="input-row">
                <div>
                  <label className="field-label" htmlFor="csv_backup_file">
                    CSV File
                  </label>
                  <input
                    ref={csvInputRef}
                    id="csv_backup_file"
                    type="file"
                    accept=".csv,text/csv"
                    className="input input-blue"
                    onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
                  />
                </div>

                <div>
                  <label className="field-label" htmlFor="csv_import_mode">
                    Import Mode
                  </label>
                  <select
                    id="csv_import_mode"
                    className="select input-blue"
                    value={csvMode}
                    onChange={(e) => setCsvMode(e.target.value as CsvImportMode)}
                  >
                    <option value="replace">Replace existing rows (clean restore)</option>
                    <option value="merge">Merge / update existing rows</option>
                  </select>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="btn btn-add-pink"
                  disabled={!csvFile || importingCsv}
                >
                  <Upload size={16} />
                  {importingCsv ? 'Importing CSV...' : 'Upload & Import CSV'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
