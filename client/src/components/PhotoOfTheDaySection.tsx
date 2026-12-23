import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { Clock, Trash2, Upload, X } from 'lucide-react';
import { api } from '../api';
import type { PhotoItem, SiteSettings } from '../types';
import {
  CameraBadgeIconSvg,
  CameraOnCloudSvg,
  CloudsHeartEmptySvg,
  FloatingCloudSvg,
  PastelStarSvg,
  SparkleSvg,
} from './KawaiiArt';

interface PhotoOfTheDaySectionProps {
  settings: SiteSettings;
}

function formatTimeLeft(expiresAtIso: string, nowMs: number): string {
  const diffMs = Date.parse(expiresAtIso) - nowMs;
  if (diffMs <= 0) return 'Expiring soon';
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}

export function PhotoOfTheDaySection({ settings }: PhotoOfTheDaySectionProps) {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [uploadedBy, setUploadedBy] = useState(settings.partner_1_name);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const partnerOptions = [settings.partner_1_name, settings.partner_2_name].filter(Boolean);

  useEffect(() => {
    if (!partnerOptions.includes(uploadedBy) && partnerOptions[0]) {
      setUploadedBy(partnerOptions[0]);
    }
  }, [settings.partner_1_name, settings.partner_2_name]);

  async function loadPhotos() {
    try {
      const data = await api.getTodayPhotos();
      setPhotos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load photos');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPhotos();
    const timer = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileSelect(file: File | null) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, WebP, GIF, AVIF).');
      return;
    }
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    handleFileSelect(e.target.files?.[0] ?? null);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0] ?? null);
  }

  function clearSelection() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!selectedFile) return;
    setError(null);
    setUploading(true);
    try {
      const created = await api.uploadPhoto(selectedFile, caption, uploadedBy);
      setPhotos((prev) => [created, ...prev]);
      setCaption('');
      clearSelection();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveFromFeed(id: number) {
    try {
      await api.archivePhotoFromFeed(id);
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      if (lightboxPhoto?.id === id) setLightboxPhoto(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove photo');
    }
  }

  const ttlHours = Number(settings.photo_ttl_hours) || 24;

  return (
    <section className="kawaii-card kawaii-card-blue">
      <div className="kawaii-card-banner banner-blue">
        <div className="panel-title-wrap">
          <div className="panel-badge badge-blue">
            <CameraBadgeIconSvg className="badge-svg" />
          </div>
          <div>
            <h2 className="panel-title">Photo of the day</h2>
            <p className="panel-subtitle">
              Visible for {ttlHours} hours, then safely archived in Admin
            </p>
          </div>
        </div>

        <div className="banner-decor" aria-hidden="true">
          <FloatingCloudSvg className="banner-blue-cloud-top" />
          <FloatingCloudSvg className="banner-blue-cloud-corner" />
          <PastelStarSvg color="yellow" className="banner-blue-star" />
          <SparkleSvg color="#ffffff" className="banner-blue-sparkle-1" />
          <SparkleSvg color="#ffe680" className="banner-blue-sparkle-2" />
        </div>
      </div>

      <div className="kawaii-card-body">
        <form className="photo-form" onSubmit={handleUpload}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />

          <div
            className={`dropzone ${dragging ? 'dragging' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            {previewUrl ? (
              <div>
                <img src={previewUrl} alt="Upload preview" className="dropzone-preview" />
                <div className="dropzone-hint">{selectedFile?.name} — click to change</div>
              </div>
            ) : (
              <div className="dropzone-empty">
                <CameraOnCloudSvg className="dropzone-hero-art" />
                <strong className="dropzone-title">Drop a photo here or click to choose</strong>
                <span className="dropzone-hint">JPG, PNG, WebP, GIF, or AVIF (up to 15 MB)</span>
              </div>
            )}
          </div>

          {selectedFile && (
            <div className="photo-upload-controls">
              <input
                type="text"
                className="input input-blue"
                placeholder="Add a little caption... (optional)"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={300}
              />

              <div className="form-action-row">
                <div className="pill-group">
                  {partnerOptions.map((name) => (
                    <button
                      key={name}
                      type="button"
                      className={`pill-choice ${uploadedBy === name ? 'selected-blue' : ''}`}
                      onClick={() => setUploadedBy(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-soft btn-sm" onClick={clearSelection}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-blue btn-sm" disabled={uploading}>
                    <Upload size={15} />
                    {uploading ? 'Uploading...' : 'Share photo'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </form>

        {error && (
          <div className="error-banner" style={{ marginBottom: 12 }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="empty-banner empty-banner-blue">
            <span>Loading today&apos;s photos...</span>
            <CloudsHeartEmptySvg className="empty-banner-art empty-banner-art-clouds" />
          </div>
        ) : photos.length === 0 ? (
          <div className="empty-banner empty-banner-blue">
            <span>
              No photos shared in the last {ttlHours} hours — upload today&apos;s moment!
            </span>
            <CloudsHeartEmptySvg className="empty-banner-art empty-banner-art-clouds" />
          </div>
        ) : (
          <div className="photo-grid">
            {photos.map((photo) => (
              <article key={photo.id} className="photo-card">
                <button
                  type="button"
                  className="photo-thumb-btn"
                  onClick={() => setLightboxPhoto(photo)}
                  aria-label="Open full photo"
                >
                  <img
                    src={photo.image_url}
                    alt={photo.caption || 'Photo of the day'}
                    className="photo-thumb"
                    loading="lazy"
                  />
                </button>

                <div className="photo-card-body">
                  {photo.caption && <p className="photo-caption">{photo.caption}</p>}

                  <div className="photo-footer">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      {photo.uploaded_by && <span className="author-tag">{photo.uploaded_by}</span>}
                      <span className="countdown-pill">
                        <Clock size={11} />
                        {formatTimeLeft(photo.expires_at, nowMs)}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="ghost-icon-btn"
                      onClick={() => handleRemoveFromFeed(photo.id)}
                      title="Archive from today's feed"
                      aria-label="Archive photo"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {lightboxPhoto && (
        <div
          className="lightbox-backdrop"
          onClick={() => setLightboxPhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={lightboxPhoto.image_url}
              alt={lightboxPhoto.caption || 'Photo of the day'}
              className="lightbox-img"
            />
            <div className="lightbox-bar">
              <div>
                {lightboxPhoto.caption && (
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{lightboxPhoto.caption}</div>
                )}
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {lightboxPhoto.uploaded_by ? `Shared by ${lightboxPhoto.uploaded_by} • ` : ''}
                  {formatTimeLeft(lightboxPhoto.expires_at, nowMs)}
                </div>
              </div>
              <button
                type="button"
                className="nav-pill nav-pill-sky"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close"
              >
                <X size={15} />
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
