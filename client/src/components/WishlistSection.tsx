import { useEffect, useState, type FormEvent } from 'react';
import { Check, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { api } from '../api';
import type { SiteSettings, WishlistItem } from '../types';
import {
  BasketIconSvg,
  CloudMoonEmptySvg,
  CompactBowSvg,
  FloatingCloudSvg,
  KawaiiHeartIcon,
  KawaiiLinkIcon,
  KawaiiNoteIcon,
  KawaiiTicketIcon,
  SparkleSvg,
} from './KawaiiArt';

interface WishlistSectionProps {
  settings: SiteSettings;
}

type FilterMode = 'all' | 'todo' | 'bought';

export function WishlistSection({ settings }: WishlistSectionProps) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterMode>('all');

  // Form state
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [price, setPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [addedBy, setAddedBy] = useState(settings.partner_1_name);
  const [showDetails, setShowDetails] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const partnerOptions = [settings.partner_1_name, settings.partner_2_name].filter(Boolean);

  useEffect(() => {
    if (!partnerOptions.includes(addedBy) && partnerOptions[0]) {
      setAddedBy(partnerOptions[0]);
    }
  }, [settings.partner_1_name, settings.partner_2_name]);

  async function loadItems() {
    try {
      const data = await api.getWishlist();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load list');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadItems();
  }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setError(null);
    setSubmitting(true);
    try {
      const created = await api.addWishlistItem({
        title: title.trim(),
        url: url.trim() || undefined,
        price: price.trim() || undefined,
        notes: notes.trim() || undefined,
        added_by: addedBy || undefined,
      });
      setItems((prev) => [created, ...prev]);
      setTitle('');
      setUrl('');
      setPrice('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add item');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleBought(item: WishlistItem) {
    try {
      const updated = await api.updateWishlistItem(item.id, { bought: !item.bought });
      setItems((prev) =>
        prev
          .map((i) => (i.id === item.id ? updated : i))
          .sort((a, b) => Number(a.bought) - Number(b.bought)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update item');
    }
  }

  async function handleDelete(id: number) {
    try {
      await api.deleteWishlistItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete item');
    }
  }

  const filteredItems = items.filter((item) => {
    if (filter === 'todo') return !item.bought;
    if (filter === 'bought') return item.bought;
    return true;
  });

  const remainingCount = items.filter((i) => !i.bought).length;

  return (
    <section className="kawaii-card kawaii-card-pink">
      <div className="kawaii-card-banner banner-pink">
        <div className="panel-title-wrap">
          <div className="panel-badge badge-pink">
            <BasketIconSvg className="badge-svg" />
          </div>
          <div>
            <h2 className="panel-title">Things I want to buy</h2>
            <p className="panel-subtitle">
              {remainingCount} {remainingCount === 1 ? 'item' : 'items'} on the wishlist
            </p>
          </div>
        </div>

        <div className="banner-decor" aria-hidden="true">
          <FloatingCloudSvg className="banner-pink-cloud-top" />
          <FloatingCloudSvg className="banner-pink-cloud-mid" />
          <SparkleSvg color="#ffffff" className="banner-pink-sparkle-1" />
          <SparkleSvg color="#ffe680" className="banner-pink-sparkle-2" />
          <CompactBowSvg className="banner-pink-bow" />
        </div>
      </div>

      <div className="kawaii-card-body">
        <div className="filter-pills" role="tablist" aria-label="Filter wishlist">
          {(['all', 'todo', 'bought'] as FilterMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={filter === mode}
              className={`filter-pill ${filter === mode ? 'active' : ''}`}
              onClick={() => setFilter(mode)}
            >
              {mode === 'all' ? 'All' : mode === 'todo' ? 'To buy' : 'Bought'}
            </button>
          ))}
        </div>

        <form className="wishlist-form" onSubmit={handleAdd}>
          <div className="icon-input-wrap">
            <span className="input-prefix-icon">
              <KawaiiHeartIcon />
            </span>
            <input
              type="text"
              className="input input-pink has-icon"
              placeholder="What do you want to buy?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
              required
            />
          </div>

          {showDetails && (
            <>
              <div className="input-row">
                <div className="icon-input-wrap">
                  <span className="input-prefix-icon">
                    <KawaiiLinkIcon />
                  </span>
                  <input
                    type="text"
                    className="input input-pink has-icon"
                    placeholder="Link (optional)"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>

                <div className="icon-input-wrap">
                  <span className="input-prefix-icon">
                    <KawaiiTicketIcon />
                  </span>
                  <input
                    type="text"
                    className="input input-pink has-icon"
                    placeholder="Price (e.g. £20)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    maxLength={50}
                  />
                </div>
              </div>

              <div className="icon-input-wrap icon-textarea-wrap">
                <span className="input-prefix-icon textarea-prefix-icon">
                  <KawaiiNoteIcon />
                </span>
                <textarea
                  className="textarea input-pink has-icon"
                  placeholder="Notes, size, colour... (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={500}
                />
              </div>
            </>
          )}

          <div className="form-action-row">
            <div className="pill-group">
              {partnerOptions.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={`pill-choice ${addedBy === name ? 'selected-pink' : ''}`}
                  onClick={() => setAddedBy(name)}
                >
                  {name}
                </button>
              ))}
              <button
                type="button"
                className="pill-choice"
                onClick={() => setShowDetails((s) => !s)}
              >
                {showDetails ? 'Hide details' : 'Show details'}
              </button>
            </div>

            <button type="submit" className="btn btn-add-pink" disabled={submitting}>
              <Plus size={16} strokeWidth={2.6} />
              {submitting ? 'Adding...' : 'Add'}
            </button>
          </div>
        </form>

        {error && (
          <div className="error-banner" style={{ marginBottom: 12 }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="empty-banner empty-banner-pink">
            <span>Loading wishlist...</span>
            <CloudMoonEmptySvg className="empty-banner-art" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="empty-banner empty-banner-pink">
            <span>
              {items.length === 0
                ? 'Nothing here yet — add the first thing you want to buy!'
                : 'No items match this filter.'}
            </span>
            <CloudMoonEmptySvg className="empty-banner-art" />
          </div>
        ) : (
          <div className="wishlist-list">
            {filteredItems.map((item) => (
              <article key={item.id} className={`wishlist-item ${item.bought ? 'bought' : ''}`}>
                <button
                  type="button"
                  className={`check-btn ${item.bought ? 'checked' : ''}`}
                  onClick={() => handleToggleBought(item)}
                  aria-label={item.bought ? 'Mark as not bought' : 'Mark as bought'}
                >
                  {item.bought && <Check size={14} strokeWidth={3} />}
                </button>

                <div className="wishlist-body">
                  <div className="wishlist-title-row">
                    <span className="wishlist-title">{item.title}</span>
                    {item.price && <span className="price-tag">{item.price}</span>}
                    {item.added_by && <span className="author-tag">{item.added_by}</span>}
                  </div>

                  {item.notes && <p className="wishlist-notes">{item.notes}</p>}

                  {item.url && (
                    <div className="wishlist-meta">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="wishlist-link"
                      >
                        <ExternalLink size={13} />
                        View link
                      </a>
                    </div>
                  )}
                </div>

                <div className="row-actions">
                  <button
                    type="button"
                    className="ghost-icon-btn"
                    onClick={() => handleDelete(item.id)}
                    title="Delete item"
                    aria-label="Delete item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
