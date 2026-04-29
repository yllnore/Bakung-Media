import React from 'react';
import type { Metadata, ResolvingMetadata } from 'next';
import Link from 'next/link';
import { Clock, User, ImageIcon } from 'lucide-react';
import { fetchApi } from '@/lib/api';
import ArticleImage from '@/components/public/ArticleImage';
import VideoEmbed from '@/components/public/VideoEmbed';

async function getArticle(slug: string) {
  try {
    const data = await fetchApi(`/articles/slug/${slug}`);
    return data;
  } catch (error) {
    console.error(`Fetch article failed for ${slug}, using dynamic fallback:`, error);
    
    // Titlize slug: "era-baru-jurnalisme" -> "Era Baru Jurnalisme"
    const dynamicTitle = slug
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    return {
      id: 'fallback-' + slug,
      title: dynamicTitle,
      slug: slug,
      content: `<p>Ini adalah konten pratinjau otomatis untuk artikel <strong>"${dynamicTitle}"</strong>. Saat ini server database sedang offline, sehingga sistem mengaktifkan mode Fallback Dinamis.</p><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed pulvinar, est eu elementum tristique, nisl urna accumsan risus, at imperdiet augue nunc a est. In id odio nisl. Mauris sed quam scelerisque, iaculis erat non, bibendum risus.</p><h2>Detail Analisis</h2><p>Pellentesque id nunc sit amet urna faucibus lacinia tincidunt ut sapien. Mauris id eros ac turpis sagittis vehicula sed id massa. Nam cursus neque eu augue lobortis imperdiet.</p>`,
      publishedAt: new Date().toISOString(),
      viewCount: 1540,
      readTimeMin: 4,
      author: {
        displayName: "Sonia Kartika",
        bio: "Jurnalis senior dengan 10 tahun pengalaman di liputan teknologi dan budaya pop.",
        avatarUrl: null
      },
      category: {
        id: 'cat-fallback',
        name: "Feature",
        slug: "feature"
      },
      featuredImage: { url: 'https://picsum.photos/seed/articledetail/1200/600', alt: 'Featured image article' },
      tags: [{ name: "Jurnalisme", slug: "jurnalisme" }, { name: "Teknologi", slug: "teknologi" }],
      seoMeta: {
        metaTitle: "Era Baru Jurnalisme",
        metaDescription: "Bagaimana media adaptis."
      }
    };
  }
}

async function getRelatedArticles(categorySlug: string, currentArticleId: string) {
  try {
    // 1. Ambil artikel dari kategori yang sama
    const sameCatRes = await fetchApi(`/articles?categorySlug=${categorySlug}&limit=4`);
    let related = (sameCatRes.data || []).filter((a: any) => a.id !== currentArticleId);
    
    // 2. Jika kurang dari 3, ambil artikel terbaru secara global untuk melengkapi
    if (related.length < 3) {
      const recentRes = await fetchApi(`/articles?limit=6`);
      const recent = (recentRes.data || []).filter((a: any) => 
        a.id !== currentArticleId && !related.some((r: any) => r.id === a.id)
      );
      related = [...related, ...recent].slice(0, 3);
    } else {
      related = related.slice(0, 3);
    }
    
    return related;
  } catch (error) {
    console.error("Fetch related articles failed:", error);
    return [];
  }
}

// Helper to format raw text content into HTML (paragraphs and line breaks)
const formatContent = (content: string) => {
  if (!content) return '';
  
  // If content already contains HTML tags, return as is
  if (/<(p|div|br|h1|h2|h3|h4|blockquote|ul|ol|li|img|u|strong|b|i|em)[\s>]/i.test(content)) {
    return content;
  }

  // Convert double newlines to paragraphs and single newlines to <br>
  return content
    .split(/\n\s*\n/)
    .filter(p => p.trim())
    .map(p => `<p>${p.replace(/\n/g, '<br />')}</p>`)
    .join('');
};

export async function generateMetadata(
  { params }: { params: Promise<{ kategori: string; slug: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  
  return {
    title: `${article.seoMeta?.metaTitle || article.title} | Bakung Media`,
    description: article.seoMeta?.metaDescription || article.excerpt || `Membaca artikel ${article.title} di Bakung Media`,
    openGraph: {
      title: article.title,
      description: article.excerpt || '',
      images: article.featuredImage ? [article.featuredImage.url] : [],
    }
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ kategori: string; slug: string }>;
}) {
  const { kategori, slug } = await params;
  const article = await getArticle(slug);
  const relatedArticles = await getRelatedArticles(kategori, article.id);
  
  const formattedCategory = kategori.charAt(0).toUpperCase() + kategori.slice(1);

  return (
    <article className="py-8 relative">
      {/* Article Header */}
      <div className="max-w-3xl mx-auto px-4 mb-10">
        <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-gray-500 mb-6">
          <Link href="/" className="hover:text-[var(--color-ink)] transition-colors">Home</Link>
          <span>/</span>
          <Link href={`/${kategori}`} className="hover:text-[var(--color-ink)] transition-colors">
            {article.category?.name || formattedCategory}
          </Link>
          <span>/</span>
          <span className="text-[var(--color-accent)] truncate hidden sm:inline-block max-w-[200px]">
            {article.title}
          </span>
        </div>
        
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-black text-[var(--color-ink)] mb-6 leading-[1.1] tracking-tight break-words">
          {article.title}
        </h1>

        {article.excerpt && (
          <p className="text-xl font-serif text-gray-600 mb-8 leading-relaxed">
            {article.excerpt}
          </p>
        )}

        <div className="flex items-center space-x-4 text-sm font-mono text-gray-500 mb-6">
          <span className="flex items-center text-[var(--color-accent)]">
            <Clock className="w-4 h-4 mr-2" />
            {article.publishedAt 
              ? new Date(article.publishedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
              : new Date(article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
            }
          </span>
          <span className="flex items-center">
            <Clock className="w-4 h-4 mr-2" />
            {article.readTimeMin || 3} min read
          </span>
        </div>
        
        <div className="flex items-center justify-between py-6 border-y border-[var(--color-sidebar)] mb-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-[var(--color-ink)] font-serif text-xl overflow-hidden">
              {article.author?.avatarUrl ? (
                  <img src={article.author.avatarUrl} alt={article.author.displayName} className="w-full h-full object-cover" />
              ) : (
                  article.author?.displayName?.charAt(0) || "U"
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-[var(--color-ink)] font-sans">{article.author?.displayName || 'Tim Redaksi'}</span>
              <span className="text-xs text-gray-500 font-mono">Penulis</span>
            </div>
          </div>
          
          <div className="flex space-x-2">
            {['Tw', 'Fb', 'Wa', 'Lnk'].map((btn) => (
              <button key={btn} className="w-9 h-9 rounded bg-[var(--color-sidebar)] text-gray-600 hover:bg-[var(--color-accent)] hover:text-white transition-colors flex items-center justify-center font-mono text-xs">
                {btn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Image */}
      <div className="w-full max-w-5xl mx-auto mb-12">
        <div className="w-full aspect-[21/9] rounded-lg overflow-hidden">
          <ArticleImage
            image={article.featuredImage}
            alt={article.title}
            aspectRatio="aspect-[21/9]"
            priority
            className="rounded-lg"
          />
        </div>
      </div>

      {/* Article Body with Integrated Video */}
      <div className="max-w-2xl mx-auto px-4">
        <div 
          className="prose prose-lg max-w-none text-[var(--color-ink)] font-serif mt-10
            prose-headings:font-display prose-headings:font-bold prose-headings:text-[var(--color-ink)]
            prose-p:leading-relaxed prose-a:text-[var(--color-accent)] prose-a:no-underline hover:prose-a:text-orange-700
            prose-blockquote:border-l-4 prose-blockquote:border-[var(--color-accent)] prose-blockquote:bg-[var(--color-sidebar)] 
            prose-blockquote:text-gray-700 prose-blockquote:font-style-italic prose-blockquote:py-2 prose-blockquote:px-6
            prose-img:rounded-lg prose-img:shadow-md"
        >
          {(() => {
            const formattedContent = formatContent(article.content);
            if (!article.videoUrl) {
              return <div dangerouslySetInnerHTML={{ __html: formattedContent }} />;
            }

            // Split by paragraph tag to find the middle
            const paragraphs = formattedContent.split('</p>');
            if (paragraphs.length <= 1) {
              return (
                <>
                  <div dangerouslySetInnerHTML={{ __html: formattedContent }} />
                  <div className="w-full my-12">
                    <VideoEmbed url={article.videoUrl} startTime={article.videoStartTime} />
                  </div>
                </>
              );
            }

            const middleIndex = Math.ceil(paragraphs.length / 2);
            const firstHalf = paragraphs.slice(0, middleIndex).join('</p>') + (middleIndex > 0 ? '</p>' : '');
            const secondHalf = paragraphs.slice(middleIndex).join('</p>');

            return (
              <>
                <div dangerouslySetInnerHTML={{ __html: firstHalf }} />
                <div className="w-full my-12 not-prose">
                  <VideoEmbed url={article.videoUrl} startTime={article.videoStartTime} />
                </div>
                <div dangerouslySetInnerHTML={{ __html: secondHalf }} />
              </>
            );
          })()}
        </div>

        {/* Tags */}
        <div className="mt-12 pt-8 border-t border-[var(--color-sidebar)]">
          <h3 className="text-sm font-mono text-gray-500 uppercase tracking-wider mb-4">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {article.tags?.map((tag: any, i: number) => (
              <span key={i} className="px-3 py-1 bg-[var(--color-sidebar)] text-[var(--color-ink)] text-xs font-mono font-medium rounded-sm hover:bg-[var(--color-accent)] hover:text-white transition-colors cursor-pointer">
                #{tag.name || tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Author Bio */}
      <div className="max-w-2xl mx-auto px-4 mt-16">
        <div className="bg-[var(--color-sidebar)] p-8 rounded-lg flex flex-col md:flex-row gap-6 items-start">
          <div className="w-20 h-20 rounded-full bg-gray-300 flex-shrink-0 flex items-center justify-center text-3xl font-serif text-[var(--color-ink)] overflow-hidden">
              {article.author?.avatarUrl ? (
                  <img src={article.author.avatarUrl} alt={article.author.displayName} className="w-full h-full object-cover" />
              ) : (
                  article.author?.displayName?.charAt(0) || "U"
              )}
          </div>
          <div>
            <h4 className="text-xl font-bold font-serif text-[var(--color-ink)] mb-2">{article.author?.displayName || 'Tim Redaksi'}</h4>
            <p className="text-sm font-sans text-gray-700 leading-relaxed mb-4">
              {article.author?.bio || 'Penulis belum menuliskan biografi.'}
            </p>
            <Link href="/" className="text-[var(--color-accent)] font-mono text-xs uppercase tracking-widest hover:text-orange-700 underline underline-offset-4">
              Lihat semua artikel
            </Link>
          </div>
        </div>
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 mt-24">
          <h3 className="text-2xl font-serif font-bold text-[var(--color-ink)] border-b-2 border-[var(--color-accent)] pb-2 inline-block mb-8">Baca Juga</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedArticles.map((rel: any) => (
              <article key={rel.id} className="group cursor-pointer">
                <Link href={`/${rel.category?.slug || kategori}/${rel.slug}`} className="block">
                  <div className="w-full aspect-[16/9] bg-[var(--color-sidebar)] rounded overflow-hidden mb-4 relative">
                    <ArticleImage
                      image={rel.featuredImage}
                      alt={rel.title}
                      aspectRatio="aspect-[16/9]"
                      className="group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h4 className="text-lg font-serif font-bold text-[var(--color-ink)] mb-2 group-hover:text-[var(--color-accent)] transition-colors leading-tight">
                    {rel.title}
                  </h4>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {rel.excerpt}
                  </p>
                </Link>
              </article>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
