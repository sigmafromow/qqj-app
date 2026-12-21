import type {
  AdminStats,
  AuthStatus,
  CsvImportMode,
  CsvImportResult,
  PhotoItem,
  SiteSettings,
  StaticGame,
  WishlistItem,
} from './types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // ignore non-JSON body
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export const api = {
  // Auth & Settings
  getAuthStatus: () => request<AuthStatus>('/api/auth/status'),
  login: (password: string) =>
    request<AuthStatus>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  adminLogin: (password: string) =>
    request<AuthStatus>('/api/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  adminLogout: () => request<{ ok: boolean }>('/api/auth/admin-logout', { method: 'POST' }),
  getSettings: () => request<SiteSettings>('/api/auth/settings'),

  // Wishlist
  getWishlist: () => request<WishlistItem[]>('/api/wishlist'),
  addWishlistItem: (item: {
    title: string;
    url?: string;
    price?: string;
    notes?: string;
    added_by?: string;
  }) =>
    request<WishlistItem>('/api/wishlist', {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  updateWishlistItem: (
    id: number,
    patch: Partial<{
      title: string;
      url: string;
      price: string;
      notes: string;
      added_by: string;
      bought: boolean;
    }>,
  ) =>
    request<WishlistItem>(`/api/wishlist/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  deleteWishlistItem: (id: number) =>
    request<{ ok: boolean }>(`/api/wishlist/${id}`, { method: 'DELETE' }),

  // Photos
  getTodayPhotos: () => request<PhotoItem[]>('/api/photos/today'),
  uploadPhoto: (file: File, caption?: string, uploadedBy?: string) => {
    const form = new FormData();
    form.append('photo', file);
    if (caption?.trim()) form.append('caption', caption.trim());
    if (uploadedBy?.trim()) form.append('uploaded_by', uploadedBy.trim());
    return request<PhotoItem>('/api/photos', {
      method: 'POST',
      body: form,
    });
  },
  archivePhotoFromFeed: (id: number) =>
    request<{ ok: boolean }>(`/api/photos/${id}`, { method: 'DELETE' }),

  // Games
  getStaticGames: () => request<StaticGame[]>('/api/games'),

  // Admin
  updateSettings: (settings: Partial<SiteSettings>) =>
    request<SiteSettings>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),
  getAdminPhotos: () => request<PhotoItem[]>('/api/admin/photos'),
  extendPhoto: (id: number) =>
    request<PhotoItem>(`/api/admin/photos/${id}/extend`, { method: 'POST' }),
  archivePhoto: (id: number) =>
    request<PhotoItem>(`/api/admin/photos/${id}/archive`, { method: 'POST' }),
  deletePhotoPermanently: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/photos/${id}`, { method: 'DELETE' }),
  clearBoughtItems: () =>
    request<{ deleted: number }>('/api/admin/wishlist/bought', { method: 'DELETE' }),
  getAdminStats: () => request<AdminStats>('/api/admin/stats'),
  importCsvBackup: (file: File, mode: CsvImportMode) => {
    const form = new FormData();
    form.append('file', file);
    form.append('mode', mode);
    return request<CsvImportResult>('/api/admin/import/csv', {
      method: 'POST',
      body: form,
    });
  },
};
