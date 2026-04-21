import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Star } from "lucide-react";
import { fetchApi } from "@/lib/api";

const KATEGORI_META: Record<string, { title: string; desc: string }> = {
  nasional: { title: "Nasional", desc: "Berita utama seputar peristiwa penting di seluruh penjuru Indonesia." },
  daerah: { title: "Daerah", desc: "Kabar terkini dan peristiwa menarik dari pelbagai pelosok negeri." },
  ekonomi: { title: "Ekonomi", desc: "Analisis bisnis, pasar modal, dan kebijakan finansial terkini." },
  teknologi: { title: "Teknologi", desc: "Inovasi terbaru, disrupsi digital, dan masa depan teknologi." },
  lifestyle: { title: "Lifestyle", desc: "Gaya hidup, tren harian, hobi, dan inspirasi hidup modern." },
  opini: { title: "Ruang Opini", desc: "Pandangan tajam dan ulasan mendalam dari para pakar dan redaksi." },
  feature: { title: "Feature", desc: "Liputan mendalam dengan perspektif humanis dan narasi yang kuat." },
};

async function getCategoryArticles(categorySlug: string) {
  try {
    const res = await fetchApi(`/articles?categorySlug=${categorySlug}&limit=12`);
    return res.data;
  } catch (error) {
    console.error("Fetch category articles failed, using fallback:", error);
    return [
      {
        id: "1",
        title: "Menyusuri Lanskap Digital: Era Baru Jurnalisme",
        excerpt: "Bagaimana media adaptasi dengan disrupsi teknologi.",
        slug: "era-baru-jurnalisme",
        category: { name: "Teknologi", slug: "teknologi" },
        publishedAt: new Date().toISOString(),
      },
       {
        id: "2",
         title: "Membongkar Mitos Produktivitas di Era Kerja Hybrid",
         excerpt: "Sebuah tinjauan komprehensif tentang bagaimana perusahaan.",
         slug: "mitos-produktivitas",
         category: { name: "Opini", slug: "opini" },
         publishedAt: new Date().toISOString(),
      }
    ];
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ kategori: string }>;
}) {
  const { kategori } = await params;
  const meta = KATEGORI_META[kategori] || { title: kategori.charAt(0).toUpperCase() + kategori.slice(1), desc: "Kumpulan artikel terbaru." };
  const articles = await getCategoryArticles(kategori);

  return (
    <div className="py-8">
      {/* Category Header */}
      <div className="border-b-2 border-rule pb-8 mb-8">
        <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-ink-muted mb-4">
          <Link href="/" className="hover:text-ink transition-colors">Home</Link>
          <span>/</span>
          <span className="text-accent">{meta.title}</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-display font-black text-ink mb-4 capitalize">
          {meta.title}
        </h1>
        <p className="text-ink-soft max-w-2xl text-lg font-serif">
          {meta.desc}
        </p>
      </div>

      {/* Grid Articles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles.map((article: any) => (
          <article key={article.id} className="group cursor-pointer flex flex-col space-y-4">
             <Link href={`/${article.category?.slug || kategori}/${article.slug}`} className="relative aspect-[16/9] bg-gray-200 overflow-hidden rounded-md block">
                {article.featuredImage ? (
                    <img src={article.featuredImage.url} alt={article.title} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="absolute inset-0 bg-sidebar-hover group-hover:scale-105 transition-transform duration-500 origin-center bg-gray-200 flex items-center justify-center text-gray-400 font-mono text-sm">Image</div>
                )}
              </Link>
            <div className="flex flex-col flex-1">
              <div className="flex items-center space-x-2 text-xs font-mono uppercase tracking-widest text-ink-muted mb-2">
                <span className="text-accent">{meta.title}</span>
                <span>•</span>
                <span>
                  {article.publishedAt 
                    ? new Date(article.publishedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                    : new Date(article.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                  }
                </span>
              </div>
              <h3 className="text-lg font-display font-bold text-ink mb-2 group-hover:text-accent transition-colors leading-tight break-words">
                 <Link href={`/${kategori}/${article.slug}`}>
                    {article.title}
                 </Link>
              </h3>
              <p className="text-sm text-ink-soft line-clamp-2">
                {article.excerpt}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Pagination Mock */}
      <div className="mt-16 flex justify-center">
        <nav className="flex items-center space-x-2">
          <button className="px-4 py-2 border border-rule text-ink-soft hover:border-ink hover:text-ink transition-colors font-mono text-sm" disabled>
            &larr; Prev
          </button>
          <button className="px-4 py-2 bg-ink text-white font-mono text-sm">1</button>
          <button className="px-4 py-2 border border-rule text-ink-soft hover:border-ink hover:text-ink transition-colors font-mono text-sm">2</button>
          <button className="px-4 py-2 border border-rule text-ink-soft hover:border-ink hover:text-ink transition-colors font-mono text-sm">3</button>
          <span className="px-2 text-ink-soft">...</span>
          <button className="px-4 py-2 border border-rule text-ink-soft hover:border-ink hover:text-ink transition-colors font-mono text-sm">
            Next &rarr;
          </button>
        </nav>
      </div>
    </div>
  );
}
