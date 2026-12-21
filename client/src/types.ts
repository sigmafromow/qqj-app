export interface AuthStatus {
  authenticated: boolean;
  isAdmin: boolean;
}

export interface SiteSettings {
  site_title: string;
  site_subtitle: string;
  partner_1_name: string;
  partner_2_name: string;
  games_enabled: string;
  photo_ttl_hours: string;
}

export interface WishlistItem {
  id: number;
  title: string;
  url: string | null;
  price: string | null;
  notes: string | null;
  added_by: string | null;
  bought: boolean;
  created_at: string;
  bought_at: string | null;
}

export interface PhotoItem {
  id: number;
  caption: string | null;
  uploaded_by: string | null;
  uploaded_at: string;
  expires_at: string;
  size_bytes: number;
  mime_type: string;
  archived: boolean;
  status: 'active' | 'expired' | 'archived';
  image_url: string;
}

export interface AdminStats {
  wishlist_total: number;
  wishlist_bought: number;
  photos_total: number;
  photos_active: number;
  storage_bytes: number;
  static_games_count: number;
}

export interface StaticGame {
  slug: string;
  title: string;
  description: string;
  url: string;
  source: 'static';
}

export type CsvImportMode = 'replace' | 'merge';

export interface CsvImportResult {
  ok: boolean;
  mode: CsvImportMode;
  imported: {
    settings: number;
    wishlist_items: number;
    photos: number;
    game_scores: number;
  };
  settings: SiteSettings;
}
