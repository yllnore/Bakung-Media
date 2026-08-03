import { supabase, isSupabaseConfigured } from './client';

// Fallback Mock Data to prevent crashes and assist debugging/offline development
export const MOCK_ARTICLES = [
  {
    id: 'mock-1',
    title: 'Peluncuran Bakung Media: Inovasi Portal Berita Serverless Modern',
    slug: 'peluncuran-bakung-media-inovasi-portal-berita-serverless-modern',
    excerpt: 'Bakung Media resmi diluncurkan menggunakan arsitektur mutakhir Next.js dan Cloudflare Workers untuk kecepatan akses tanpa batas.',
    content: 'Ini adalah konten berita mock untuk demonstrasi portal berita Bakung Media.',
    status: 'published',
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    view_count: 320,
    category: { id: 'cat-1', name: 'Teknologi', slug: 'teknologi' },
    author: { id: 'auth-1', display_name: 'Yllnore Admin', avatar_url: '' },
    featuredImage: { id: 'img-1', url: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80', alt_text: 'Jurnalistik', caption: 'Peralatan Jurnalistik' }
  },
  {
    id: 'mock-2',
    title: 'Perkembangan Ekonomi Digital di Tingkat Daerah',
    slug: 'perkembangan-ekonomi-digital-di-tingkat-daerah',
    excerpt: 'Transformasi digital mulai merambah pelaku UMKM di berbagai penjuru daerah, membuka pasar baru dan meningkatkan efisiensi.',
    content: 'Ini adalah konten berita mock untuk demonstrasi portal berita Bakung Media.',
    status: 'published',
    published_at: new Date(Date.now() - 3600000).toISOString(),
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
    view_count: 154,
    category: { id: 'cat-2', name: 'Ekonomi', slug: 'ekonomi' },
    author: { id: 'auth-2', display_name: 'Tim Redaksi', avatar_url: '' },
    featuredImage: { id: 'img-2', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80', alt_text: 'Ekonomi', caption: 'Grafik Ekonomi' }
  },
  {
    id: 'mock-3',
    title: 'Gaya Hidup Minimalis di Tengah Hiruk Pikuk Kota Besar',
    slug: 'gaya-hidup-minimalis-di-tengah-hiruk-pikuk-kota-besar',
    excerpt: 'Bagaimana tren gaya hidup minimalis membantu masyarakat perkotaan mengurangi tingkat stres dan menemukan kebahagiaan sejati.',
    content: 'Ini adalah konten berita mock untuk demonstrasi portal berita Bakung Media.',
    status: 'published',
    published_at: new Date(Date.now() - 7200000).toISOString(),
    created_at: new Date(Date.now() - 7200000).toISOString(),
    updated_at: new Date(Date.now() - 7200000).toISOString(),
    view_count: 98,
    category: { id: 'cat-3', name: 'Lifestyle', slug: 'lifestyle' },
    author: { id: 'auth-2', display_name: 'Tim Redaksi', avatar_url: '' },
    featuredImage: { id: 'img-3', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80', alt_text: 'Lifestyle', caption: 'Ruangan Minimalis' }
  },
  {
    id: 'mock-4',
    title: 'Opini: Masa Depan Jurnalisme di Era Kecerdasan Buatan',
    slug: 'opini-masa-depan-jurnalisme-di-era-kecerdasan-buatan',
    excerpt: 'Menelaah tantangan dan peluang para jurnalis profesional dalam memanfaatkan teknologi kecerdasan buatan demi kredibilitas berita.',
    content: 'Ini adalah konten berita mock untuk demonstrasi portal berita Bakung Media.',
    status: 'published',
    published_at: new Date(Date.now() - 10800000).toISOString(),
    created_at: new Date(Date.now() - 10800000).toISOString(),
    updated_at: new Date(Date.now() - 10800000).toISOString(),
    view_count: 245,
    category: { id: 'cat-4', name: 'Opini', slug: 'opini' },
    author: { id: 'auth-1', display_name: 'Yllnore Admin', avatar_url: '' },
    featuredImage: { id: 'img-4', url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80', alt_text: 'Teknologi AI', caption: 'Ilustrasi AI' }
  },
  {
    id: 'mock-5',
    title: 'Pembangunan Infrastruktur Nasional Terus Digenjot',
    slug: 'pembangunan-infrastruktur-nasional-terus-digenjot',
    excerpt: 'Pemerintah memastikan proyek strategis nasional selesai tepat waktu guna mempercepat konektivitas antar pulau di Indonesia.',
    content: 'Ini adalah konten berita mock untuk demonstrasi portal berita Bakung Media.',
    status: 'published',
    published_at: new Date(Date.now() - 14400000).toISOString(),
    created_at: new Date(Date.now() - 14400000).toISOString(),
    updated_at: new Date(Date.now() - 14400000).toISOString(),
    view_count: 188,
    category: { id: 'cat-5', name: 'Nasional', slug: 'nasional' },
    author: { id: 'auth-2', display_name: 'Tim Redaksi', avatar_url: '' },
    featuredImage: { id: 'img-5', url: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?auto=format&fit=crop&w=800&q=80', alt_text: 'Infrastruktur', caption: 'Pembangunan Jalan Tol' }
  },
  {
    id: 'mock-6',
    title: 'Festival Budaya Daerah Menarik Minat Wisatawan Mancanegara',
    slug: 'festival-budaya-daerah-menarik-minat-wisatawan-mancanegara',
    excerpt: 'Ratusan seniman lokal memukau penonton lewat pagelaran tari tradisional di festival budaya tahunan.',
    content: 'Ini adalah konten berita mock untuk demonstrasi portal berita Bakung Media.',
    status: 'published',
    published_at: new Date(Date.now() - 18000000).toISOString(),
    created_at: new Date(Date.now() - 18000000).toISOString(),
    updated_at: new Date(Date.now() - 18000000).toISOString(),
    view_count: 120,
    category: { id: 'cat-6', name: 'Daerah', slug: 'daerah' },
    author: { id: 'auth-2', display_name: 'Tim Redaksi', avatar_url: '' },
    featuredImage: { id: 'img-6', url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80', alt_text: 'Festival Budaya', caption: 'Tarian Tradisional' }
  },
  {
    id: 'mock-7',
    title: 'Peningkatan Kualitas Pendidikan di Era Baru',
    slug: 'peningkatan-kualitas-pendidikan-di-era-baru',
    excerpt: 'Metode pengajaran baru diperkenalkan guna meningkatkan minat belajar siswa pada mata pelajaran sains dan seni.',
    content: 'Ini adalah konten berita mock untuk demonstrasi portal berita Bakung Media.',
    status: 'published',
    published_at: new Date(Date.now() - 21600000).toISOString(),
    created_at: new Date(Date.now() - 21600000).toISOString(),
    updated_at: new Date(Date.now() - 21600000).toISOString(),
    view_count: 75,
    category: { id: 'cat-1', name: 'Teknologi', slug: 'teknologi' },
    author: { id: 'auth-1', display_name: 'Yllnore Admin', avatar_url: '' },
    featuredImage: { id: 'img-7', url: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=800&q=80', alt_text: 'Pendidikan', caption: 'Siswa Belajar' }
  }
];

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
  if (!checkSupabase()) {
    console.warn('[public-api] Supabase not configured. Returning fallback mock articles for getLatestArticles.');
    return MOCK_ARTICLES.slice(0, limit).map(mapArticleData);
  }

  try {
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
      console.error('[public-api] getLatestArticles error:', error.message || JSON.stringify(error, null, 2));
      return MOCK_ARTICLES.slice(0, limit).map(mapArticleData);
    }

    console.log(`[public-api] getLatestArticles found ${data?.length ?? 0} articles`);
    return data.map(mapArticleData);
  } catch (err: any) {
    console.error('[public-api] getLatestArticles exception:', err?.message || JSON.stringify(err, null, 2));
    return MOCK_ARTICLES.slice(0, limit).map(mapArticleData);
  }
}

// Helper to fetch popular articles
export async function getPopularArticles(limit: number = 4) {
  if (!checkSupabase()) {
    console.warn('[public-api] Supabase not configured. Returning fallback mock articles for getPopularArticles.');
    return [...MOCK_ARTICLES]
      .sort((a, b) => b.view_count - a.view_count)
      .slice(0, limit)
      .map(mapArticleData);
  }

  try {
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
      console.error('[public-api] getPopularArticles error:', error.message || JSON.stringify(error, null, 2));
      return [...MOCK_ARTICLES]
        .sort((a, b) => b.view_count - a.view_count)
        .slice(0, limit)
        .map(mapArticleData);
    }

    return data.map(mapArticleData);
  } catch (err: any) {
    console.error('[public-api] getPopularArticles exception:', err?.message || JSON.stringify(err, null, 2));
    return [...MOCK_ARTICLES]
      .sort((a, b) => b.view_count - a.view_count)
      .slice(0, limit)
      .map(mapArticleData);
  }
}

// Helper to fetch articles by category slug
export async function getCategoryArticles(categorySlug: string, limit: number = 3) {
  if (!checkSupabase()) {
    console.warn(`[public-api] Supabase not configured. Returning fallback mock articles for category: ${categorySlug}.`);
    return MOCK_ARTICLES
      .filter(a => a.category.slug === categorySlug)
      .slice(0, limit)
      .map(mapArticleData);
  }

  try {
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
      console.error(`[public-api] getCategoryArticles error for "${categorySlug}":`, error.message || JSON.stringify(error, null, 2));
      return MOCK_ARTICLES
        .filter(a => a.category.slug === categorySlug)
        .slice(0, limit)
        .map(mapArticleData);
    }

    console.log(`[public-api] getCategoryArticles found ${data?.length ?? 0} for "${categorySlug}"`);
    return data.map(mapArticleData);
  } catch (err: any) {
    console.error(`[public-api] getCategoryArticles exception for "${categorySlug}":`, err?.message || JSON.stringify(err, null, 2));
    return MOCK_ARTICLES
      .filter(a => a.category.slug === categorySlug)
      .slice(0, limit)
      .map(mapArticleData);
  }
}

// Helper to fetch single article by slug
export async function getArticleBySlug(slug: string) {
  if (!checkSupabase()) {
    console.warn(`[public-api] Supabase not configured. Searching fallback mock articles for slug: ${slug}.`);
    const mock = MOCK_ARTICLES.find(a => a.slug === slug);
    return mock ? mapArticleData(mock) : null;
  }

  try {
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
        console.error(`[public-api] getArticleBySlug error for "${slug}":`, error.message || JSON.stringify(error, null, 2));
      }
      // Try finding in mock as fallback
      const mock = MOCK_ARTICLES.find(a => a.slug === slug);
      return mock ? mapArticleData(mock) : null;
    }

    return mapArticleData(data);
  } catch (err: any) {
    console.error(`[public-api] getArticleBySlug exception for "${slug}":`, err?.message || JSON.stringify(err, null, 2));
    const mock = MOCK_ARTICLES.find(a => a.slug === slug);
    return mock ? mapArticleData(mock) : null;
  }
}

// Helper to search articles
export async function searchArticles(query: string, limit: number = 10) {
  if (!checkSupabase()) {
    console.warn(`[public-api] Supabase not configured. Searching fallback mock articles for query: ${query}.`);
    return MOCK_ARTICLES
      .filter(a => a.title.toLowerCase().includes(query.toLowerCase()) || a.excerpt.toLowerCase().includes(query.toLowerCase()))
      .slice(0, limit)
      .map(mapArticleData);
  }

  try {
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
      console.error('[public-api] searchArticles error:', error.message || JSON.stringify(error, null, 2));
      return MOCK_ARTICLES
        .filter(a => a.title.toLowerCase().includes(query.toLowerCase()) || a.excerpt.toLowerCase().includes(query.toLowerCase()))
        .slice(0, limit)
        .map(mapArticleData);
    }

    return data.map(mapArticleData);
  } catch (err: any) {
    console.error('[public-api] searchArticles exception:', err?.message || JSON.stringify(err, null, 2));
    return MOCK_ARTICLES
      .filter(a => a.title.toLowerCase().includes(query.toLowerCase()) || a.excerpt.toLowerCase().includes(query.toLowerCase()))
      .slice(0, limit)
      .map(mapArticleData);
  }
}

// Category details
export async function getCategoryBySlug(slug: string) {
  if (!checkSupabase()) {
    console.warn(`[public-api] Supabase not configured. Checking fallback categories for slug: ${slug}.`);
    const mock = MOCK_ARTICLES.find(a => a.category.slug === slug);
    return mock ? mock.category : null;
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) {
      console.error(`[public-api] getCategoryBySlug error for "${slug}":`, error.message || JSON.stringify(error, null, 2));
      const mock = MOCK_ARTICLES.find(a => a.category.slug === slug);
      return mock ? mock.category : null;
    }
    return data;
  } catch (err: any) {
    console.error(`[public-api] getCategoryBySlug exception for "${slug}":`, err?.message || JSON.stringify(err, null, 2));
    const mock = MOCK_ARTICLES.find(a => a.category.slug === slug);
    return mock ? mock.category : null;
  }
}

// Increments view count
export async function incrementArticleView(id: string) {
  if (!checkSupabase()) return;

  try {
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
  } catch (err: any) {
    console.error(`[public-api] incrementArticleView exception for id "${id}":`, err?.message || JSON.stringify(err, null, 2));
  }
}

// Map database column names to frontend camelCase expected properties
function mapArticleData(row: any) {
  if (!row) return row;

  const mapped: any = {
    ...row,
    authorId: row.author_id || row.authorId,
    categoryId: row.category_id || row.categoryId,
    featuredImageId: row.featured_image_id || row.featuredImageId,
    publishedAt: row.published_at || row.publishedAt,
    createdAt: row.created_at || row.createdAt,
    updatedAt: row.updated_at || row.updatedAt,
    viewCount: row.view_count || row.viewCount,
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
