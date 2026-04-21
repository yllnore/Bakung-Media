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

export const mockArticleImages: Record<string, FeaturedImage> = {
  '1': { url: 'https://picsum.photos/seed/lanskap/800/450', alt: 'Era baru jurnalisme digital', width: 800, height: 450 },
  '2': { url: 'https://picsum.photos/seed/produktivitas/800/450', alt: 'Produktivitas era kerja hybrid', width: 800, height: 450 },
  '3': { url: 'https://picsum.photos/seed/webframework/800/450', alt: 'Perkembangan web framework', width: 800, height: 450 },
  '4': { url: 'https://picsum.photos/seed/pemekaran/800/450', alt: 'Pemekaran daerah dan politik lokal', width: 800, height: 450 },
  '5': { url: 'https://picsum.photos/seed/fiskal/800/450', alt: 'Kebijakan fiskal dan UMKM', width: 800, height: 450 },
};

// ─── Categories ───────────────────────────────────────────

export const mockCategories: Category[] = [
  { id: '1', name: 'Nasional', slug: 'nasional', description: 'Berita nasional dan politik dalam negeri', articleCount: 24, createdAt: '2025-01-10T08:00:00Z' },
  { id: '2', name: 'Daerah', slug: 'daerah', description: 'Berita dari berbagai daerah di Indonesia', articleCount: 18, createdAt: '2025-01-10T08:00:00Z' },
  { id: '3', name: 'Ekonomi', slug: 'ekonomi', description: 'Berita ekonomi, bisnis, dan keuangan', articleCount: 15, createdAt: '2025-01-12T10:00:00Z' },
  { id: '4', name: 'Teknologi', slug: 'teknologi', description: 'Berita teknologi, digital, dan inovasi', articleCount: 12, createdAt: '2025-02-01T09:00:00Z' },
  { id: '5', name: 'Lifestyle', slug: 'lifestyle', description: 'Gaya hidup, budaya, dan hiburan', articleCount: 9, createdAt: '2025-02-05T11:00:00Z' },
  { id: '6', name: 'Opini', slug: 'opini', description: 'Kolom opini dan pandangan pakar', articleCount: 7, createdAt: '2025-02-10T14:00:00Z' },
];

// ─── Media ────────────────────────────────────────────────

export const mockMedia: MediaItem[] = [
  { id: '1', filename: 'hero-lanskap-digital.jpg', url: '/placeholder-media.jpg', type: 'image', size: '2.4 MB', uploadedAt: '2025-04-18T10:30:00Z', uploadedBy: 'Super Admin' },
  { id: '2', filename: 'produktivitas-hybrid.jpg', url: '/placeholder-media.jpg', type: 'image', size: '1.8 MB', uploadedAt: '2025-04-17T14:20:00Z', uploadedBy: 'Sonia' },
  { id: '3', filename: 'inovasi-ai-kreator.jpg', url: '/placeholder-media.jpg', type: 'image', size: '3.1 MB', uploadedAt: '2025-04-16T09:15:00Z', uploadedBy: 'Redaktur' },
  { id: '4', filename: 'pemekaran-daerah.jpg', url: '/placeholder-media.jpg', type: 'image', size: '1.2 MB', uploadedAt: '2025-04-15T16:45:00Z', uploadedBy: 'Super Admin' },
  { id: '5', filename: 'ekonomi-digital-kaltim.jpg', url: '/placeholder-media.jpg', type: 'image', size: '2.0 MB', uploadedAt: '2025-04-14T11:00:00Z', uploadedBy: 'Sonia' },
  { id: '6', filename: 'pedoman-redaksi-2025.pdf', url: '/placeholder-media.pdf', type: 'document', size: '540 KB', uploadedAt: '2025-04-10T08:00:00Z', uploadedBy: 'Super Admin' },
];

// ─── Users ────────────────────────────────────────────────

export const mockUsers: User[] = [
  { id: '1', name: 'Super Admin', email: 'redaksi@bakungmedia.id', role: 'Admin', status: 'active', createdAt: '2025-01-01T00:00:00Z' },
  { id: '2', name: 'Sonia Putri', email: 'sonia@bakungmedia.id', role: 'Editor', status: 'active', createdAt: '2025-01-15T00:00:00Z' },
  { id: '3', name: 'Reza Pratama', email: 'reza@bakungmedia.id', role: 'Writer', status: 'active', createdAt: '2025-02-01T00:00:00Z' },
  { id: '4', name: 'Budi Santoso', email: 'budi@bakungmedia.id', role: 'Writer', status: 'inactive', createdAt: '2025-02-10T00:00:00Z' },
];

// ─── Activity Logs ────────────────────────────────────────

export const mockActivityLogs: ActivityLog[] = [
  { id: '1', action: 'PUBLISH_ARTICLE', user: 'Super Admin', target: 'Menyusuri Lanskap Digital', createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString() },
  { id: '2', action: 'UPDATE_STATUS', user: 'Sonia Putri', target: 'Review MacBook Pro M3', createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
  { id: '3', action: 'ADD_CATEGORY', user: 'Super Admin', target: 'Lifestyle', createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
  { id: '4', action: 'UPLOAD_MEDIA', user: 'Reza Pratama', target: 'inovasi-ai-kreator.jpg', createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
  { id: '5', action: 'EDIT_ARTICLE', user: 'Sonia Putri', target: 'Membongkar Mitos Produktivitas', createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
  { id: '6', action: 'ADD_USER', user: 'Super Admin', target: 'Reza Pratama', createdAt: new Date(Date.now() - 1000 * 60 * 1440).toISOString() },
  { id: '7', action: 'DELETE_ARTICLE', user: 'Super Admin', target: 'Draft lama: Test Post', createdAt: new Date(Date.now() - 1000 * 60 * 2880).toISOString() },
];

// ─── Site Settings ────────────────────────────────────────

export const mockSiteSettings: SiteSettings = {
  siteName: 'Bakung Media',
  tagline: 'Portal berita independen dan terpercaya',
  brandName: 'BakungMedia.',
  contactEmail: 'redaksi@bakungmedia.id',
  socialInstagram: 'https://instagram.com/bakungmedia',
  socialTwitter: 'https://x.com/bakungmedia',
  socialFacebook: 'https://facebook.com/bakungmedia',
  socialYoutube: 'https://youtube.com/@bakungmedia',
  seoTitle: 'Bakung Media — Portal Berita Independen',
  seoDescription: 'Bakung Media adalah portal berita independen yang menyajikan berita terkini, opini tajam, dan analisis mendalam tentang Indonesia dan dunia.',
};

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
