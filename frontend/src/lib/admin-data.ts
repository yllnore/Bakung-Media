// Centralized mock data store for CMS/Admin features.
// Replace with API calls when backend is ready.

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  articleCount: number;
  createdAt: string;
}

export interface MediaItem {
  id: string;
  filename: string;
  url: string;
  type: 'image' | 'document';
  size: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Writer';
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  target: string;
  createdAt: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  brandName: string;
  contactEmail: string;
  socialInstagram: string;
  socialTwitter: string;
  socialFacebook: string;
  socialYoutube: string;
  seoTitle: string;
  seoDescription: string;
}

// ─── Featured Image ───────────────────────────────────────

export interface FeaturedImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

// Placeholder SVG data URI for articles without images
export const PLACEHOLDER_IMAGE = '/placeholder-article.svg';



// ─── Helper: format action label ──────────────────────────

export function formatAction(action: string): string {
  const map: Record<string, string> = {
    // Legacy / Specific
    PUBLISH_ARTICLE: 'mempublikasikan artikel',
    UPDATE_STATUS: 'mengubah status',
    ADD_CATEGORY: 'menambah kategori',
    UPLOAD_MEDIA: 'mengunggah media',
    EDIT_ARTICLE: 'mengedit artikel',
    ADD_USER: 'menambah pengguna',
    DELETE_ARTICLE: 'menghapus artikel',
    
    // Generic Backend Actions
    CREATE: 'membuat',
    UPDATE: 'memperbarui',
    DELETE: 'menghapus',
    LOGIN: 'masuk ke sistem',
    LOGOUT: 'keluar dari sistem',
  };
  return map[action] || action.toLowerCase();
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
