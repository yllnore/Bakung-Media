import Link from "next/link";
import type { Metadata } from 'next';
import { ArrowRight, Clock, MapPin, Eye } from "lucide-react";
import { fetchApi } from "@/lib/api";
import ArticleImage from "@/components/public/ArticleImage";

export const metadata: Metadata = {
  title: "Bakung Media | Berita Terkini dan Terpercaya",
  description: "Portal berita digital yang menyajikan informasi mendalam, akurat, dan terpercaya.",
};

async function getLatestArticles(limit: number = 7) {
  try {
    const res = await fetchApi(`/articles?limit=${limit}`);
    return res.data || [];
  } catch (error) {
    console.error("Failed to fetch latest articles:", error);
    return [];
  }
}

async function getPopularArticles(limit: number = 4) {
  try {
    const res = await fetchApi(`/articles?sortBy=popular&limit=${limit}`);
    return res.data || [];
  } catch (error) {
    console.error("Failed to fetch popular articles:", error);
    return [];
  }
}

async function getCategoryArticles(slug: string, limit: number = 3) {
  try {
    const res = await fetchApi(`/articles?categorySlug=${slug}&limit=${limit}`);
    return res.data || [];
  } catch (error) {
    console.error(`Failed to fetch ${slug} articles:`, error);
    return [];
  }
}

export default async function Home() {
  const latestArticles = await getLatestArticles(7);
  const popularArticles = await getPopularArticles(4);
  
  const heroArticle = latestArticles[0];
  const gridArticles = latestArticles.slice(1, 7);

  const targetCategories = [
    { title: 'Nasional', slug: 'nasional' },
    { title: 'Daerah', slug: 'daerah' },
    { title: 'Ekonomi', slug: 'ekonomi' },
    { title: 'Teknologi', slug: 'teknologi' },
    { title: 'Opini', slug: 'opini' },
  ];

  const categoryData = await Promise.all(
    targetCategories.map(async (cat) => ({
      ...cat,
      articles: await getCategoryArticles(cat.slug, 3)
    }))
  );

  return (
    <div className="min-h-screen bg-[var(--color-paper)]">
      {/* 1. Dynamic Hero Section */}
      {heroArticle ? (
        <section className="bg-[var(--color-ink)] text-[var(--color-paper)] pt-24 pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="inline-block px-3 py-1 bg-[var(--color-accent)]/20 text-[var(--color-accent)] font-mono text-xs uppercase tracking-wider rounded-sm">
                {heroArticle.category?.name || "Uncategorized"}
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold leading-tight break-words">
                <Link href={`/${heroArticle.category?.slug || 'berita'}/${heroArticle.slug}`} className="hover:text-[var(--color-accent)] transition-colors">
                  {heroArticle.title}
                </Link>
              </h1>
              <p className="text-lg text-gray-300 font-sans max-w-xl">
                {heroArticle.excerpt}
              </p>
              <div className="flex items-center space-x-4 text-sm text-gray-400 font-mono mt-4">
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-gray-500 mr-2 overflow-hidden flex items-center justify-center font-sans text-[10px] text-white">
                    {heroArticle.author?.avatarUrl ? (
                      <img src={heroArticle.author.avatarUrl} alt={heroArticle.author.displayName} className="w-full h-full object-cover" />
                    ) : (
                      heroArticle.author?.displayName?.charAt(0) || "B"
                    )}
                  </div>
                  Oleh {heroArticle.author?.displayName || 'Tim Bakung Media'}
                </div>
                <span>•</span>
                <span className="flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  {heroArticle.publishedAt 
                    ? new Date(heroArticle.publishedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                    : new Date(heroArticle.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                  }
                </span>
              </div>
            </div>
            <div className="relative aspect-[4/3] bg-gray-800 rounded-lg overflow-hidden group">
              <Link href={`/${heroArticle.category?.slug || 'berita'}/${heroArticle.slug}`}>
                <ArticleImage
                  image={heroArticle.featuredImage}
                  alt={heroArticle.title}
                  aspectRatio="aspect-[4/3]"
                  priority
                  className="group-hover:scale-105 transition-transform duration-700"
                />
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="py-32 text-center flex flex-col items-center justify-center bg-[var(--color-ink)] text-[var(--color-paper)]">
          <h2 className="text-2xl font-serif font-bold mb-2">Belum ada publikasi</h2>
          <p className="text-gray-400 font-mono text-sm max-w-md">Sistem belum menemukan artikel yang dipublikasikan di database. Silakan buat artikel di dashboard Manggala.</p>
        </div>
      )}

      {/* 2. Latest Articles Section */}
      {gridArticles.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex justify-between items-end border-b border-[var(--color-sidebar)] pb-4 mb-8">
            <h2 className="text-3xl font-serif font-bold text-[var(--color-ink)]">Terbaru</h2>
            <Link href="/berita" className="group flex items-center text-sm font-mono font-medium text-[var(--color-accent)] hover:text-orange-700 transition-colors">
              Indeks Berita <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {gridArticles.map((article: any) => (
              <article key={article.id} className="group flex flex-col space-y-4">
                <Link href={`/${article.category?.slug || 'berita'}/${article.slug}`} className="relative aspect-[16/9] overflow-hidden rounded-md block bg-[var(--color-sidebar)]">
                  <ArticleImage
                    image={article.featuredImage}
                    alt={article.title}
                    aspectRatio="aspect-[16/9]"
                    className="group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
                <div className="flex flex-col flex-1">
                  <span className="text-[var(--color-accent)] font-mono text-xs font-semibold uppercase tracking-wider mb-2">
                    {article.category?.name || "Berita"}
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[var(--color-ink)] leading-snug mb-3 group-hover:text-[var(--color-accent)] transition-colors line-clamp-3 break-words">
                    <Link href={`/${article.category?.slug || 'berita'}/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h3>
                  <p className="text-gray-600 font-sans text-sm line-clamp-2 mb-4 flex-1">
                    {article.excerpt}
                  </p>
                  <div className="mt-auto flex items-center justify-between text-xs text-gray-500 font-mono">
                    <div className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {article.publishedAt 
                        ? new Date(article.publishedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                        : new Date(article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                      }
                    </div>
                    {article.author?.displayName && (
                       <span>{article.author.displayName}</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 3 & 4. Popular & Selected Categories Grid */}
      <section className="py-12 bg-white border-y border-[var(--color-sidebar)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            
            {/* Main Content: Categories (Takes 3 columns) */}
            <div className="lg:col-span-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {categoryData.filter(c => c.articles.length > 0).map((cat) => (
                  <div key={cat.slug} className="flex flex-col">
                    <div className="flex justify-between items-end border-b-2 border-black pb-2 mb-6">
                      <h3 className="text-2xl font-serif font-bold text-[var(--color-ink)]">{cat.title}</h3>
                      <Link href={`/${cat.slug}`} className="text-xs font-mono text-[var(--color-accent)] hover:text-orange-700 transition-colors uppercase tracking-widest">
                        Selengkapnya
                      </Link>
                    </div>
                    
                    <div className="space-y-6">
                      {cat.articles.map((article: any, idx: number) => {
                        // For the first article in category, show a larger thumbnail
                        if (idx === 0) {
                          return (
                            <Link key={article.id} href={`/${article.category?.slug || 'berita'}/${article.slug}`} className="group block mb-4">
                              <div className="aspect-[16/9] w-full bg-[var(--color-sidebar)] rounded mb-3 overflow-hidden">
                                <ArticleImage
                                  image={article.featuredImage}
                                  alt={article.title}
                                  aspectRatio="aspect-[16/9]"
                                  className="group-hover:scale-105 transition-transform duration-500"
                                />
                              </div>
                              <h4 className="text-lg font-serif font-bold text-[var(--color-ink)] leading-tight group-hover:text-[var(--color-accent)] transition-colors mb-2">
                                {article.title}
                              </h4>
                              <p className="text-sm font-sans text-gray-600 line-clamp-2">{article.excerpt}</p>
                            </Link>
                          )
                        }
                        // Other articles in category show as small side-by-side list
                        return (
                          <Link key={article.id} href={`/${article.category?.slug || 'berita'}/${article.slug}`} className="group flex gap-4 items-start">
                            <div className="w-24 h-24 shrink-0 bg-[var(--color-sidebar)] rounded overflow-hidden">
                              <ArticleImage
                                image={article.featuredImage}
                                alt={article.title}
                                aspectRatio="aspect-square"
                                className="group-hover:scale-105 transition-transform duration-500 object-cover h-full"
                              />
                            </div>
                            <div className="flex flex-col flex-1">
                              <h4 className="text-sm md:text-base font-serif font-bold text-[var(--color-ink)] leading-snug group-hover:text-[var(--color-accent)] transition-colors line-clamp-3 mb-1">
                                {article.title}
                              </h4>
                              <span className="text-xs font-mono text-gray-500 mt-auto">
                                {article.publishedAt 
                                  ? new Date(article.publishedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                                  : new Date(article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                                }
                              </span>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar: Popular/Trending (Takes 1 column) */}
            <div className="lg:col-span-1">
              <div className="bg-[var(--color-sidebar)]/[0.3] rounded-lg p-6 border border-[var(--color-sidebar)] sticky top-24">
                <div className="flex items-center mb-6 border-b border-[var(--color-accent)]/20 pb-4">
                  <div className="w-3 h-3 rounded-full bg-[var(--color-accent)] mr-3 animate-pulse"></div>
                  <h3 className="text-xl font-serif font-bold text-[var(--color-ink)]">Terpopuler</h3>
                </div>
                
                {popularArticles.length > 0 ? (
                  <div className="space-y-6">
                    {popularArticles.map((article: any, idx: number) => (
                      <Link key={article.id} href={`/${article.category?.slug || 'berita'}/${article.slug}`} className="group flex gap-4 items-start">
                        <span className="text-3xl font-black font-serif text-[var(--color-sidebar)] shrink-0 group-hover:text-[var(--color-accent)]/20 transition-colors">
                          {idx + 1}
                        </span>
                        <div>
                          <h4 className="text-sm font-sans font-bold text-[var(--color-ink)] leading-snug group-hover:text-[var(--color-accent)] transition-colors line-clamp-3 mb-2">
                            {article.title}
                          </h4>
                          <div className="flex items-center text-[10px] font-mono text-gray-500 uppercase tracking-wider">
                            <span className="text-[var(--color-accent)]">{article.category?.name}</span>
                            <span className="mx-2">•</span>
                            <span className="flex items-center"><Eye className="w-3 h-3 mr-1" /> {article.viewCount || 0}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 font-mono">Belum ada data popularitas.</p>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
