import { supabase, isSupabaseConfigured } from './client';

// ─── Types ────────────────────────────────────────────────────

export interface DashboardArticleSummary {
  total: number;
  published: number;
  draft: number;
  pendingReview: number;
  scheduled: number;
  today: number; // published today
}

export interface DashboardArticle {
  id: string;
  title: string;
  slug: string;
  status: string;
  createdAt: string;
  publishedAt: string | null;
  expiresAt: string | null;
  author: { displayName: string } | null;
  featuredImage: { url: string; altText: string } | null;
}

export interface DashboardAuditLog {
  id: string;
  action: string;
  entityType: string;
  createdAt: string;
  user: { displayName: string } | null;
}

export interface DashboardData {
  articles: DashboardArticleSummary;
  recentArticles: DashboardArticle[];
  oldestArticles: DashboardArticle[];
  expiredArticles: DashboardArticle[];
  recentActivities: DashboardAuditLog[];
}

// ─── Helper ────────────────────────────────────────────────────

function checkSupabase(): boolean {
  if (!isSupabaseConfigured) {
    console.error(
      '[admin-api] Missing Supabase env vars (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY).'
    );
    return false;
  }
  return true;
}

function mapArticle(row: any): DashboardArticle {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    createdAt: row.created_at,
    publishedAt: row.published_at ?? null,
    expiresAt: row.expires_at ?? null,
    author: row.author
      ? { displayName: row.author.display_name ?? 'Admin' }
      : null,
    featuredImage: row.featuredImage
      ? { url: row.featuredImage.url, altText: row.featuredImage.alt_text ?? '' }
      : null,
  };
}

// ─── Queries ───────────────────────────────────────────────────

async function fetchArticleSummary(): Promise<DashboardArticleSummary> {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from('articles')
    .select('status, published_at')
    .is('deleted_at', null);

  if (error || !data) {
    console.error('[admin-api] fetchArticleSummary error:', error);
    return { total: 0, published: 0, draft: 0, pendingReview: 0, scheduled: 0, today: 0 };
  }

  const total = data.length;
  const published = data.filter((a: { status: string; published_at: string | null }) => a.status === 'published').length;
  const draft = data.filter((a: { status: string; published_at: string | null }) => a.status === 'draft').length;
  const pendingReview = data.filter((a: { status: string; published_at: string | null }) => a.status === 'pending_review').length;
  const scheduled = data.filter((a: { status: string; published_at: string | null }) => a.status === 'scheduled').length;
  const today = data.filter(
    (a: { status: string; published_at: string | null }) => a.published_at && new Date(a.published_at) >= todayStart
  ).length;

  return { total, published, draft, pendingReview, scheduled, today };
}

async function fetchRecentArticles(limit = 8): Promise<DashboardArticle[]> {
  const { data, error } = await supabase
    .from('articles')
    .select(`
      id, title, slug, status, created_at, published_at, expires_at,
      author:users(display_name),
      featuredImage:media(url, alt_text)
    `)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error('[admin-api] fetchRecentArticles error:', error);
    return [];
  }
  return data.map(mapArticle);
}

async function fetchOldestArticles(limit = 8): Promise<DashboardArticle[]> {
  const { data, error } = await supabase
    .from('articles')
    .select(`
      id, title, slug, status, created_at, published_at, expires_at,
      author:users(display_name),
      featuredImage:media(url, alt_text)
    `)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error || !data) {
    console.error('[admin-api] fetchOldestArticles error:', error);
    return [];
  }
  return data.map(mapArticle);
}

async function fetchExpiredArticles(limit = 8): Promise<DashboardArticle[]> {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('articles')
    .select(`
      id, title, slug, status, created_at, published_at, expires_at,
      author:users(display_name),
      featuredImage:media(url, alt_text)
    `)
    .is('deleted_at', null)
    .not('expires_at', 'is', null)
    .lt('expires_at', now)
    .order('expires_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    // expires_at column might not exist — treat as empty, not an error
    if (error?.code !== '42703') {
      console.error('[admin-api] fetchExpiredArticles error:', error);
    }
    return [];
  }
  return data.map(mapArticle);
}

async function fetchRecentAuditLogs(limit = 10): Promise<DashboardAuditLog[]> {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('id, action, entity_type, created_at, user_id')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    if (error?.code !== '42P01') {
      console.warn('[admin-api] audit_logs query warning:', error?.message);
    }
    return [];
  }

  // Lookup user names
  const userIds = [...new Set(data.map((l: any) => l.user_id).filter(Boolean))];
  let userMap: Record<string, { display_name: string }> = {};

  if (userIds.length > 0) {
    const { data: users } = await supabase
      .from('users')
      .select('id, display_name')
      .in('id', userIds);
    if (users) {
      userMap = Object.fromEntries(users.map((u: any) => [u.id, u]));
    }
  }

  return data.map((row: any) => {
    const userData = row.user_id ? userMap[row.user_id] : null;
    return {
      id: row.id,
      action: row.action,
      entityType: row.entity_type,
      createdAt: row.created_at,
      user: userData ? { displayName: userData.display_name ?? 'Sistem' } : null,
    };
  });
}

// ─── Main export ───────────────────────────────────────────────

export async function getDashboardData(): Promise<DashboardData | null> {
  if (!checkSupabase()) return null;

  const [articles, recentArticles, oldestArticles, expiredArticles, recentActivities] =
    await Promise.all([
      fetchArticleSummary(),
      fetchRecentArticles(),
      fetchOldestArticles(),
      fetchExpiredArticles(),
      fetchRecentAuditLogs(),
    ]);

  return { articles, recentArticles, oldestArticles, expiredArticles, recentActivities };
}

// ─── Article List (Admin) ──────────────────────────────────────

export type ArticleSortBy = 'newest' | 'oldest' | 'popular' | 'alphabetical';
export type ArticleFilter = 'all' | 'active' | 'expired';

export interface AdminArticle {
  id: string;
  title: string;
  slug: string;
  status: string;
  createdAt: string;
  publishedAt: string | null;
  expiresAt: string | null;
  category: { id: string; name: string; slug: string } | null;
  author: { id: string; displayName: string } | null;
  featuredImage: { url: string; altText: string } | null;
}

export interface AdminArticlesResult {
  articles: AdminArticle[];
  total: number;
  totalPages: number;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
}

function mapAdminArticle(row: any): AdminArticle {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    createdAt: row.created_at,
    publishedAt: row.published_at ?? null,
    expiresAt: row.expires_at ?? null,
    category: row.category
      ? { id: row.category.id, name: row.category.name, slug: row.category.slug }
      : null,
    author: row.author
      ? { id: row.author.id, displayName: row.author.display_name ?? 'Admin' }
      : null,
    featuredImage: row.featuredImage
      ? { url: row.featuredImage.url, altText: row.featuredImage.alt_text ?? '' }
      : null,
  };
}

export async function getAdminArticles(options: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  categorySlug?: string;
  sortBy?: ArticleSortBy;
  filter?: ArticleFilter;
}): Promise<AdminArticlesResult> {
  if (!checkSupabase()) return { articles: [], total: 0, totalPages: 0 };

  const {
    page = 1,
    limit = 10,
    search = '',
    status = 'ALL',
    categorySlug = 'ALL',
    sortBy = 'newest',
    filter = 'all',
  } = options;

  const now = new Date().toISOString();

  let query = supabase
    .from('articles')
    .select(
      `id, title, slug, status, created_at, published_at, expires_at,
      category:categories(id, name, slug),
      author:users(id, display_name),
      featuredImage:media(url, alt_text)`,
      { count: 'exact' }
    )
    .is('deleted_at', null);

  if (search.trim()) query = query.ilike('title', `%${search.trim()}%`);
  if (status !== 'ALL') query = query.eq('status', status);

  if (categorySlug !== 'ALL') {
    const { data: catData } = await supabase
      .from('categories').select('id').eq('slug', categorySlug).single();
    if (catData) query = query.eq('category_id', catData.id);
  }

  if (filter === 'active') {
    query = query.or(`expires_at.is.null,expires_at.gt.${now}`);
  } else if (filter === 'expired') {
    query = query.not('expires_at', 'is', null).lt('expires_at', now);
  }

  switch (sortBy) {
    case 'oldest':      query = query.order('created_at', { ascending: true }); break;
    case 'popular':     query = query.order('view_count', { ascending: false }).order('created_at', { ascending: false }); break;
    case 'alphabetical':query = query.order('title', { ascending: true }); break;
    default:            query = query.order('created_at', { ascending: false });
  }

  const from = (page - 1) * limit;
  query = query.range(from, from + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    console.error('[admin-api] getAdminArticles error:', error);
    return { articles: [], total: 0, totalPages: 0 };
  }

  const total = count ?? 0;
  return {
    articles: (data ?? []).map(mapAdminArticle),
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  if (!checkSupabase()) return [];

  const { data, error } = await supabase
    .from('categories').select('id, name, slug').order('name', { ascending: true });

  if (error || !data) {
    console.error('[admin-api] getAdminCategories error:', error);
    return [];
  }
  return data.map((c: any) => ({ id: c.id, name: c.name, slug: c.slug }));
}

/**
 * Soft-delete via deleted_at. Falls back to status='archived' if column missing.
 */
export async function softDeleteArticle(id: string): Promise<{ error: string | null }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  const { error } = await supabase
    .from('articles')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    if (error.code === '42703') {
      const { error: archiveError } = await supabase
        .from('articles').update({ status: 'archived' }).eq('id', id);
      if (archiveError) return { error: archiveError.message };
      return { error: null };
    }
    console.error('[admin-api] softDeleteArticle error:', error);
    return { error: error.message };
  }

  return { error: null };
}

// ─── Article Create / Edit ─────────────────────────────────────

export type ArticleStatusValue =
  | 'draft' | 'pending_review' | 'revision'
  | 'approved' | 'scheduled' | 'published' | 'archived';

export interface ArticlePayload {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  status: ArticleStatusValue;
  categoryId?: string;
  authorId?: string;
  featuredImageId?: string | null;
  publishedAt?: string | null;  // used for scheduled & publish now
  scheduledAt?: string | null;
  expiresAt?: string | null;
  videoUrl?: string | null;
  videoStartTime?: number | null;
}

export interface ArticleEditData {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: string;
  categoryId: string;
  authorId: string;
  publishedAt: string | null;
  expiresAt: string | null;
  videoUrl: string | null;
  videoStartTime: number | null;
  featuredImage: { id: string; url: string; alt: string } | null;
  tags: { id: string; name: string; slug: string }[];
}

/** Generate a URL-safe slug from a title */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip diacritics
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 100)
    .replace(/^-+|-+$/g, '');
}

/** Fetch a single article for the edit page (all statuses) */
export async function getArticleForEdit(id: string): Promise<ArticleEditData | null> {
  if (!checkSupabase()) return null;

  const { data, error } = await supabase
    .from('articles')
    .select(`
      id, title, slug, content, excerpt, status,
      category_id, author_id, published_at, expires_at,
      video_url, video_start_time,
      featuredImage:media(id, url, alt_text)
    `)
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error || !data) {
    console.error('[admin-api] getArticleForEdit error:', error);
    return null;
  }

  return {
    id: data.id,
    title: data.title,
    slug: data.slug,
    content: data.content || '',
    excerpt: data.excerpt || '',
    status: data.status,
    categoryId: data.category_id ?? '',
    authorId: data.author_id ?? '',
    publishedAt: data.published_at ?? null,
    expiresAt: data.expires_at ?? null,
    videoUrl: (data as any).video_url ?? null,
    videoStartTime: (data as any).video_start_time ?? null,
    featuredImage: (data as any).featuredImage
      ? {
          id: (data as any).featuredImage.id,
          url: (data as any).featuredImage.url,
          alt: (data as any).featuredImage.alt_text ?? '',
        }
      : null,
    tags: [], // tag join handled separately if needed
  };
}

/** Get admin users list for author dropdown */
export async function getAdminUsers(): Promise<{ id: string; displayName: string; email: string }[]> {
  if (!checkSupabase()) return [];

  const { data, error } = await supabase
    .from('users')
    .select('id, display_name, email')
    .eq('is_active', true)
    .order('display_name', { ascending: true });

  if (error || !data) {
    console.error('[admin-api] getAdminUsers error:', error);
    return [];
  }

  return data.map((u: any) => ({
    id: u.id,
    displayName: u.display_name ?? u.email,
    email: u.email,
  }));
}

/** Get media library items for featured image picker */
export async function getAdminMedia(limit = 20): Promise<{ id: string; url: string; altText: string; filename: string }[]> {
  if (!checkSupabase()) return [];

  const { data, error } = await supabase
    .from('media')
    .select('id, url, alt_text, filename')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error('[admin-api] getAdminMedia error:', error);
    return [];
  }

  return data.map((m: any) => ({
    id: m.id,
    url: m.url,
    altText: m.alt_text ?? '',
    filename: m.filename ?? '',
  }));
}

/**
 * Upload an image to Supabase Storage (bucket: "media") and
 * insert a record into the `media` table.
 * Returns the created media record or an error string.
 */
export async function uploadMediaToSupabase(
  file: File,
  altText = ''
): Promise<{ id: string; url: string; altText: string } | { error: string }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
  if (authError || !authUser?.email) return { error: 'Silakan login kembali.' };
  
  // Fetch public profile because media.uploaded_by points to public.users(id)
  const { data: profile, error: profileError } = await supabase
    .from('users')
    .select('id, email')
    .eq('email', authUser.email)
    .single();

  if (profileError || !profile) {
    console.error(`[admin-api] Profile not found for email: ${authUser.email}`, profileError);
    return { error: `Profil admin tidak ditemukan di database untuk: ${authUser.email}` };
  }

  const ext = file.name.split('.').pop() ?? 'jpg';
  const storagePath = `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  // 1. Upload to Storage
  const { error: storageError } = await supabase.storage
    .from('media')
    .upload(storagePath, file, { cacheControl: '3600', upsert: false });

  if (storageError) {
    console.error('[admin-api] Storage upload failed:', storageError);
    return { error: `Gagal upload ke storage: ${storageError.message}` };
  }

  // 2. Get public URL
  const { data: urlData } = supabase.storage.from('media').getPublicUrl(storagePath);
  const publicUrl = urlData.publicUrl;

  // 3. Insert into media table
  const insertData: any = {
    url: publicUrl,
    filename: file.name,
    original_name: file.name,
    alt_text: altText || file.name,
    mime_type: file.type,
    size: file.size,
    storage_path: storagePath,
    path: storagePath,
    uploaded_by: profile.id,
  };

  const { data: mediaRecord, error: insertError } = await supabase
    .from('media')
    .insert(insertData)
    .select('id, url, alt_text')
    .single();

  if (insertError) {
    console.error('[admin-api] Media insert failed:', insertError);
    
    // Cleanup storage if DB record fails to avoid orphan files
    await supabase.storage.from('media').remove([storagePath]);

    throw new Error(
      `Gagal simpan metadata media: ${insertError.message} (Code: ${insertError.code})`
    );
  }

  if (!mediaRecord) {
    return { error: 'Gagal mendapatkan data media setelah simpan.' };
  }

  return {
    id: mediaRecord.id,
    url: mediaRecord.url,
    altText: mediaRecord.alt_text ?? altText,
  };
}

/** Create a brand new article */
export async function createArticle(
  payload: ArticlePayload
): Promise<{ id: string; slug: string } | { error: string }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  const now = new Date().toISOString();
  const isPublish = payload.status === 'published';

  const row: Record<string, any> = {
    title: payload.title,
    slug: payload.slug,
    content: payload.content,
    excerpt: payload.excerpt || null,
    status: payload.status,
    category_id: payload.categoryId || null,
    author_id: payload.authorId || null,
    featured_image_id: payload.featuredImageId || null,
    expires_at: payload.expiresAt || null,
    video_url: payload.videoUrl || null,
    video_start_time: payload.videoStartTime ?? null,
    created_at: now,
    updated_at: now,
  };

  if (isPublish) {
    row.published_at = now;
  } else if (payload.status === 'scheduled' && payload.scheduledAt) {
    row.published_at = new Date(payload.scheduledAt).toISOString();
  }

  const { data, error } = await supabase
    .from('articles')
    .insert(row)
    .select('id, slug')
    .single();

  if (error || !data) {
    console.error('[admin-api] createArticle error:', error);
    return { error: error?.message ?? 'Gagal menyimpan artikel.' };
  }

  return { id: data.id, slug: data.slug };
}

/** Update an existing article */
export async function updateArticle(
  id: string,
  payload: Partial<ArticlePayload>
): Promise<{ error: string | null }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  const now = new Date().toISOString();

  const row: Record<string, any> = { updated_at: now };

  if (payload.title !== undefined) row.title = payload.title;
  if (payload.slug !== undefined) row.slug = payload.slug;
  if (payload.content !== undefined) row.content = payload.content;
  if (payload.excerpt !== undefined) row.excerpt = payload.excerpt || null;
  if (payload.status !== undefined) row.status = payload.status;
  if (payload.categoryId !== undefined) row.category_id = payload.categoryId || null;
  if (payload.authorId !== undefined) row.author_id = payload.authorId || null;
  if ('featuredImageId' in payload) row.featured_image_id = payload.featuredImageId ?? null;
  if ('expiresAt' in payload) row.expires_at = payload.expiresAt ?? null;
  if ('videoUrl' in payload) row.video_url = payload.videoUrl ?? null;
  if ('videoStartTime' in payload) row.video_start_time = payload.videoStartTime ?? null;

  // Handle publishedAt logic
  if (payload.status === 'published') {
    // Only set published_at if not already set (first publish)
    const { data: existing } = await supabase
      .from('articles')
      .select('published_at')
      .eq('id', id)
      .single();
    if (!existing?.published_at) {
      row.published_at = now;
    }
  } else if (payload.status === 'scheduled' && payload.scheduledAt) {
    row.published_at = new Date(payload.scheduledAt).toISOString();
  } else if (payload.status === 'draft') {
    row.published_at = null;
  }

  const { error } = await supabase
    .from('articles')
    .update(row)
    .eq('id', id);

  if (error) {
    console.error('[admin-api] updateArticle error:', error);
    return { error: error.message };
  }

  return { error: null };
}

// ─── Media Library ─────────────────────────────────────────────

export interface MediaListItem {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  altText: string;
  createdAt: string;
  type: 'image' | 'document';
  storagePath: string | null;
}

export async function getMediaList(limit = 200): Promise<MediaListItem[]> {
  if (!checkSupabase()) return [];

  // Attempt 1: Full query with optional columns (storage_path, deleted_at)
  const { data, error } = await supabase
    .from('media')
    .select('id, filename, url, mime_type, size, alt_text, created_at, storage_path, deleted_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    // Handle missing columns (42703) or missing relation (42P01)
    if (error.code === '42703' || error.code === '42P01') {
      console.warn('[admin-api] getMediaList: Using fallback query (reason: ' + error.message + ')');
      
      // Attempt 2: Basic query with guaranteed columns
      const { data: d2, error: e2 } = await supabase
        .from('media')
        .select('id, filename, url, mime_type, size, alt_text, created_at')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (e2) {
        // If even the basic query fails, then it's a real error
        console.error('[admin-api] getMediaList failed:', e2.message);
        return [];
      }
      return (d2 || []).map(mapMedia);
    }

    // Other unexpected errors (e.g., connection, RLS)
    console.error('[admin-api] getMediaList error:', error.message);
    return [];
  }

  return (data || []).map(mapMedia);
}

function mapMedia(m: any): MediaListItem {
  const mime = m.mime_type ?? '';
  return {
    id: m.id,
    filename: m.filename ?? '',
    url: m.url ?? '',
    mimeType: mime,
    size: m.size ?? 0,
    altText: m.alt_text ?? '',
    createdAt: m.created_at ?? '',
    type: mime.startsWith('image/') ? 'image' : 'document',
    storagePath: m.storage_path ?? null,
  };
}

/**
 * Delete a media record.
 * 1. Try to remove from Supabase Storage (if storagePath known).
 * 2. Soft-delete via deleted_at, or hard-delete if column missing.
 */
export async function deleteMedia(
  id: string,
  storagePath: string | null
): Promise<{ error: string | null }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  // 1. Remove from Storage if we have a path
  if (storagePath) {
    const { error: storageErr } = await supabase.storage
      .from('media')
      .remove([storagePath]);
    if (storageErr) {
      // Non-fatal — continue to DB delete even if storage fails
      console.warn('[admin-api] storage remove warning:', storageErr.message);
    }
  }

  // 2. Soft-delete first (set deleted_at)
  const { error: softErr } = await supabase
    .from('media')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (softErr) {
    if (softErr.code === '42703') {
      // deleted_at column missing — hard delete
      const { error: hardErr } = await supabase
        .from('media')
        .delete()
        .eq('id', id);
      if (hardErr) { console.error('[admin-api] hard delete media error:', hardErr); return { error: hardErr.message }; }
      return { error: null };
    }
    console.error('[admin-api] soft delete media error:', softErr);
    return { error: softErr.message };
  }

  return { error: null };
}

// ─── Category CRUD ─────────────────────────────────────────────

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  articleCount: number;
}

export interface CategoryPayload {
  name: string;
  slug: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export async function getCategoriesAdmin(): Promise<{ categories: CategoryItem[]; error: string | null }> {
  if (!checkSupabase()) return { categories: [], error: 'Supabase belum dikonfigurasi.' };

  try {
    // 1. Fetch categories (Primary attempt)
    let { data: cats, error: catError } = await supabase
      .from('categories')
      .select('id, name, slug, description, sort_order, is_active, created_at')
      .is('deleted_at', null)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });

    // Fallback: If empty results and no error, try without the deleted_at filter
    // This handles cases where data might be accidentally soft-deleted or column behavior is unexpected
    if (!catError && (!cats || cats.length === 0)) {
      console.warn('[DEBUG] getCategoriesAdmin - Primary query empty, trying fallback without deleted_at filter');
      const { data: fallbackCats, error: fallbackError } = await supabase
        .from('categories')
        .select('id, name, slug, description, sort_order, is_active, created_at')
        .order('name', { ascending: true });
      
      if (!fallbackError && fallbackCats && fallbackCats.length > 0) {
        console.log('[DEBUG] getCategoriesAdmin - Fallback succeeded:', fallbackCats.length, 'items found');
        cats = fallbackCats;
      } else {
        catError = fallbackError;
      }
    }

    if (catError) {
      console.error('[DEBUG] getCategoriesAdmin Error:', catError);
      return { categories: [], error: `Gagal memuat kategori: ${catError.message}` };
    }

    if (!cats || cats.length === 0) {
      const { data: { session } } = await supabase.auth.getSession();
      console.warn('[DEBUG] getCategoriesAdmin - ALL queries returned empty. User:', session?.user?.email || 'No Session');
      return { categories: [], error: null };
    }

    // 2. Fetch article counts separately to avoid complex joins failing the whole query
    const { data: articles, error: artError } = await supabase
      .from('articles')
      .select('id, category_id')
      .is('deleted_at', null);

    if (artError) {
      console.warn('[admin-api] getCategoriesAdmin (articles) warning:', artError.message);
      // Don't fail the whole request, just set counts to 0
    }

    // 3. Map counts
    const countMap: Record<string, number> = {};
    if (articles) {
      articles.forEach((a: any) => {
        if (a.category_id) {
          countMap[a.category_id] = (countMap[a.category_id] || 0) + 1;
        }
      });
    }

    const categories = cats.map((c: any) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description ?? '',
      sortOrder: c.sort_order ?? 0,
      isActive: c.is_active ?? true,
      createdAt: c.created_at ?? '',
      articleCount: countMap[c.id] || 0,
    }));

    return { categories, error: null };
  } catch (err: any) {
    console.error('[admin-api] getCategoriesAdmin exception:', err);
    return { categories: [], error: 'Terjadi kesalahan sistem saat memuat kategori.' };
  }
}

function mapCategory(c: any): CategoryItem {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description ?? '',
    sortOrder: c.sort_order ?? 0,
    isActive: c.is_active ?? true,
    createdAt: c.created_at ?? '',
    articleCount: Array.isArray(c.articles) ? c.articles.length : 0,
  };
}

export async function createCategory(
  payload: CategoryPayload
): Promise<{ id: string } | { error: string }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  // 1. Pre-validation: check slug
  const taken = await isCategorySlugTaken(payload.slug);
  if (taken) {
    return { error: `Slug kategori "${payload.slug}" sudah digunakan. Gunakan slug lain atau edit kategori yang sudah ada.` };
  }

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('categories')
    .insert({
      name: payload.name,
      slug: payload.slug,
      description: payload.description || null,
      sort_order: payload.sortOrder ?? 0,
      is_active: payload.isActive ?? true,
      created_at: now,
      updated_at: now,
    })
    .select('id')
    .single();

  if (error) {
    console.error('[admin-api] createCategory error:', error);
    if (error.code === '23505') {
      return { error: 'Gagal membuat kategori: Slug atau Nama sudah terdaftar.' };
    }
    return { error: error.message || 'Gagal membuat kategori.' };
  }

  if (!data) return { error: 'Gagal mendapatkan ID kategori baru.' };
  return { id: data.id };
}

export async function updateCategory(
  id: string,
  payload: Partial<CategoryPayload>
): Promise<{ error: string | null }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  const row: Record<string, any> = { updated_at: new Date().toISOString() };
  if (payload.name !== undefined) row.name = payload.name;
  if (payload.slug !== undefined) row.slug = payload.slug;
  if (payload.description !== undefined) row.description = payload.description || null;
  if (payload.sortOrder !== undefined) row.sort_order = payload.sortOrder;
  if (payload.isActive !== undefined) row.is_active = payload.isActive;

  const { error } = await supabase
    .from('categories')
    .update(row)
    .eq('id', id);

  if (error) { console.error('[admin-api] updateCategory error:', error); return { error: error.message }; }
  return { error: null };
}

/**
 * Delete a category.
 * - Checks if articles are still referencing this category.
 * - If yes: returns an error (won't delete).
 * - If no: soft-delete via deleted_at, or hard-delete if column missing.
 */
export async function deleteCategory(
  id: string
): Promise<{ error: string | null }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  // Check if articles still reference this category
  const { count, error: countErr } = await supabase
    .from('articles')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', id)
    .is('deleted_at', null);

  if (countErr && countErr.code !== '42703') {
    console.warn('[admin-api] deleteCategory count check:', countErr.message);
  }

  if ((count ?? 0) > 0) {
    return { error: `Kategori masih digunakan oleh ${count} artikel. Pindahkan atau hapus artikel tersebut terlebih dahulu.` };
  }

  // Try soft delete first
  const { error: softErr } = await supabase
    .from('categories')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (softErr) {
    if (softErr.code === '42703') {
      // deleted_at column missing — hard delete
      const { error: hardErr } = await supabase.from('categories').delete().eq('id', id);
      if (hardErr) { console.error('[admin-api] hard delete category error:', hardErr); return { error: hardErr.message }; }
      return { error: null };
    }
    console.error('[admin-api] soft delete category error:', softErr);
    return { error: softErr.message };
  }

  return { error: null };
}

/** Check if a slug already exists in categories (for uniqueness validation) */
export async function isCategorySlugTaken(
  slug: string,
  excludeId?: string
): Promise<boolean> {
  if (!checkSupabase()) return false;

  let query = supabase
    .from('categories')
    .select('id', { count: 'exact', head: true })
    .eq('slug', slug)
    .is('deleted_at', null);

  if (excludeId) query = query.neq('id', excludeId);

  const { count } = await query;
  return (count ?? 0) > 0;
}

// ─── Site Settings ─────────────────────────────────────────────

export interface SiteSettingsData {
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

const SETTINGS_DEFAULTS: SiteSettingsData = {
  siteName: '', tagline: '', brandName: '', contactEmail: '',
  socialInstagram: '', socialTwitter: '', socialFacebook: '', socialYoutube: '',
  seoTitle: '', seoDescription: '',
};

const SETTINGS_KEYS: (keyof SiteSettingsData)[] = [
  'siteName', 'tagline', 'brandName', 'contactEmail',
  'socialInstagram', 'socialTwitter', 'socialFacebook', 'socialYoutube',
  'seoTitle', 'seoDescription',
];

/** Load all settings rows and map to a typed object */
export async function getSettings(): Promise<SiteSettingsData> {
  if (!checkSupabase()) return { ...SETTINGS_DEFAULTS };

  const { data, error } = await supabase
    .from('settings')
    .select('key, value')
    .in('key', SETTINGS_KEYS);

  if (error || !data) {
    console.error('[admin-api] getSettings error:', error);
    return { ...SETTINGS_DEFAULTS };
  }

  const result: SiteSettingsData = { ...SETTINGS_DEFAULTS };
  for (const row of data) {
    const key = row.key as keyof SiteSettingsData;
    if (key in result) {
      const raw = row.value;
      // value column may be jsonb — handle string, number, or object
      result[key] = typeof raw === 'string' ? raw : (raw as any)?.toString?.() ?? '';
    }
  }
  return result;
}

/**
 * Save all settings via upsert.
 * Each key is stored as a separate row: { key, value, updated_at }.
 */
export async function saveSettings(
  data: SiteSettingsData
): Promise<{ error: string | null }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  const now = new Date().toISOString();
  const rows = SETTINGS_KEYS.map(key => ({
    key,
    value: data[key] ?? '',
    updated_at: now,
  }));

  const { error } = await supabase
    .from('settings')
    .upsert(rows, { onConflict: 'key' });

  if (error) {
    console.error('[admin-api] saveSettings error:', error);
    return { error: error.message };
  }
  return { error: null };
}

// ─── User Management ───────────────────────────────────────────

export type UserRole =
  | 'super_admin' | 'admin' | 'editor'
  | 'author' | 'seo_manager' | 'moderator';

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  username: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface UserUpdatePayload {
  displayName?: string;
  username?: string;
  role?: UserRole;
  isActive?: boolean;
}

export async function getUsers(): Promise<AdminUser[]> {
  if (!checkSupabase()) return [];

  const { data, error } = await supabase
    .from('users')
    .select('id, email, display_name, username, role, is_active, created_at')
    .order('created_at', { ascending: false });

  if (error || !data) {
    console.error('[admin-api] getUsers error:', error);
    return [];
  }

  return data.map((u: any) => ({
    id: u.id,
    email: u.email ?? '',
    displayName: u.display_name ?? u.email ?? '',
    username: u.username ?? '',
    role: (u.role ?? 'author') as UserRole,
    isActive: u.is_active ?? true,
    createdAt: u.created_at ?? '',
  }));
}

export async function updateUser(
  id: string,
  payload: UserUpdatePayload
): Promise<{ error: string | null }> {
  if (!checkSupabase()) return { error: 'Supabase belum dikonfigurasi.' };

  const row: Record<string, any> = { updated_at: new Date().toISOString() };
  if (payload.displayName !== undefined) row.display_name = payload.displayName;
  if (payload.username !== undefined) row.username = payload.username || null;
  if (payload.role !== undefined) row.role = payload.role;
  if (payload.isActive !== undefined) row.is_active = payload.isActive;

  const { error } = await supabase
    .from('users')
    .update(row)
    .eq('id', id);

  if (error) {
    console.error('[admin-api] updateUser error:', error);
    return { error: error.message };
  }
  return { error: null };
}

/**
 * Deactivate a user (set is_active = false).
 * Preferred over hard delete.
 */
export async function deactivateUser(id: string): Promise<{ error: string | null }> {
  return updateUser(id, { isActive: false });
}

// ─── Audit Logs ────────────────────────────────────────────────

export interface AuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  oldValue: any;
  newValue: any;
  ipAddress: string | null;
  createdAt: string;
  userId: string | null;
  userDisplayName: string;
  userRole: string;
}

export async function getAuditLogs(
  page = 1,
  limit = 20
): Promise<{ data: AuditLogItem[]; total: number; totalPages: number }> {
  const empty = { data: [], total: 0, totalPages: 1 };
  if (!checkSupabase()) return empty;

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  // Query audit logs without join to ensure it works even if FK/Join metadata is flaky
  const { data, error, count } = await supabase
    .from('audit_logs')
    .select('id, action, entity_type, entity_id, old_value, new_value, ip_address, created_at, user_id', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error || !data) {
    console.error('[admin-api] getAuditLogs error:', {
      message: error?.message,
      code: error?.code,
      details: error?.details,
      hint: error?.hint
    });
    return empty;
  }

  // Perform a separate lookup for user names to avoid complex nested join issues
  const userIds = [...new Set(data.map((l: any) => l.user_id).filter(Boolean))];
  let userMap: Record<string, { display_name: string; role: string }> = {};

  if (userIds.length > 0) {
    const { data: users } = await supabase
      .from('users')
      .select('id, display_name, role')
      .in('id', userIds);
    
    if (users) {
      userMap = Object.fromEntries(users.map((u: any) => [u.id, u]));
    }
  }

  const total = count ?? 0;
  return {
    data: data.map((l: any) => {
      const userData = l.user_id ? userMap[l.user_id] : null;
      return {
        id: l.id,
        action: l.action ?? '',
        entityType: l.entity_type ?? '',
        entityId: l.entity_id ?? null,
        oldValue: l.old_value ?? null,
        newValue: l.new_value ?? null,
        ipAddress: l.ip_address ?? null,
        createdAt: l.created_at ?? '',
        userId: l.user_id ?? null,
        userDisplayName: userData?.display_name ?? 'Sistem',
        userRole: userData?.role ?? 'system',
      };
    }),
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}
