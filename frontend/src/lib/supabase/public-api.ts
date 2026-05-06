import { supabase, isSupabaseConfigured } from './client';

// Helper to check if supabase is ready
function checkSupabase() {
  if (!isSupabaseConfigured) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    console.error(`[public-api] Supabase NOT configured! URL: ${url ? 'present' : 'MISSING'}, Key: ${key ? 'present' : 'MISSING'}`);
    return false;
  }
  return true;
}

// Helper: returns a timestamp slightly in the future to account for clock drift
function nowWithBuffer(minutesAhead = 5): string {
  const t = new Date();
  t.setMinutes(t.getMinutes() + minutesAhead);
  return t.toISOString();
}

// Helper to fetch latest published articles
export async function getLatestArticles(limit: number = 7) {
  if (!checkSupabase()) return [];

  const { data, error } = await supabase
    .from('articles')
    .select(`
      *,
      category:categories(id, name, slug),
      author:users(id, display_name, avatar_url),
      featuredImage:media(id, url, alt_text, caption)
    `)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowWithBuffer())
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[public-api] getLatestArticles error:', error);
    return [];
  }

  console.log(`[public-api] getLatestArticles found ${data?.length ?? 0} articles`);
  return data.map(mapArticleData);
}

// Helper to fetch popular articles
export async function getPopularArticles(limit: number = 4) {
  if (!checkSupabase()) return [];

  const { data, error } = await supabase
    .from('articles')
    .select(`
      *,
      category:categories(id, name, slug),
      author:users(id, display_name, avatar_url),
      featuredImage:media(id, url, alt_text, caption)
    `)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowWithBuffer())
    .order('view_count', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[public-api] getPopularArticles error:', error);
    return [];
  }

  return data.map(mapArticleData);
}

// Helper to fetch articles by category slug
export async function getCategoryArticles(categorySlug: string, limit: number = 3) {
  if (!checkSupabase()) return [];

  const { data: categoryData } = await supabase
    .from('categories')
    .select('id')
    .eq('slug', categorySlug)
    .single();

  if (!categoryData) {
    console.warn(`[public-api] Category not found for slug: "${categorySlug}"`);
    return [];
  }

  const { data, error } = await supabase
    .from('articles')
    .select(`
      *,
      category:categories(id, name, slug),
      author:users(id, display_name, avatar_url),
      featuredImage:media(id, url, alt_text, caption)
    `)
    .eq('category_id', categoryData.id)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowWithBuffer())
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error(`[public-api] getCategoryArticles error for "${categorySlug}":`, error);
    return [];
  }

  console.log(`[public-api] getCategoryArticles found ${data?.length ?? 0} for "${categorySlug}"`);
  return data.map(mapArticleData);
}

// Helper to fetch single article by slug
export async function getArticleBySlug(slug: string) {
  if (!checkSupabase()) return null;

  const { data, error } = await supabase
    .from('articles')
    .select(`
      *,
      category:categories(id, name, slug),
      author:users(id, display_name, avatar_url),
      featuredImage:media(id, url, alt_text, caption)
    `)
    .eq('slug', slug)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowWithBuffer())
    .single();

  if (error || !data) {
    if (error?.code !== 'PGRST116') {
      console.error(`[public-api] getArticleBySlug error for "${slug}":`, error);
    }
    return null;
  }

  return mapArticleData(data);
}

// Helper to search articles
export async function searchArticles(query: string, limit: number = 10) {
  if (!checkSupabase()) return [];

  const { data, error } = await supabase
    .from('articles')
    .select(`
      *,
      category:categories(id, name, slug),
      author:users(id, display_name, avatar_url),
      featuredImage:media(id, url, alt_text, caption)
    `)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', nowWithBuffer())
    .ilike('title', `%${query}%`)
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[public-api] searchArticles error:', error);
    return [];
  }

  return data.map(mapArticleData);
}

// Category details
export async function getCategoryBySlug(slug: string) {
  if (!checkSupabase()) return null;

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error) return null;
  return data;
}

// Increments view count
export async function incrementArticleView(id: string) {
  if (!checkSupabase()) return;

  const { data: article } = await supabase
    .from('articles')
    .select('view_count')
    .eq('id', id)
    .single();

  if (article) {
    await supabase
      .from('articles')
      .update({ view_count: (article.view_count || 0) + 1 })
      .eq('id', id);
  }
}

// Map database column names to frontend camelCase expected properties
function mapArticleData(row: any) {
  if (!row) return row;

  const mapped: any = {
    ...row,
    authorId: row.author_id,
    categoryId: row.category_id,
    featuredImageId: row.featured_image_id,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    viewCount: row.view_count,
  };

  if (row.author) {
    mapped.author = {
      ...row.author,
      displayName: row.author.display_name || row.author.displayName,
      avatarUrl: row.author.avatar_url || row.author.avatarUrl,
    };
  }

  if (row.featuredImage) {
    mapped.featuredImage = {
      ...row.featuredImage,
      altText: row.featuredImage.alt_text || row.featuredImage.altText,
    };
  }

  return mapped;
}
