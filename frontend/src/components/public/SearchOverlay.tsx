'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Search as SearchIcon, X } from 'lucide-react';

type Article = {
  id: string;
  title: string;
  slug: string;
  category?: { name: string; slug: string };
  publishedAt: string;
};

const mockArticles: Article[] = [
  {
    id: '1',
    title: 'Menyusuri Lanskap Digital: Era Baru Jurnalisme di Indonesia',
    slug: 'era-baru-jurnalisme',
    category: { name: 'Feature', slug: 'feature' },
    publishedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Membongkar Mitos Produktivitas di Era Kerja Hybrid',
    slug: 'mitos-produktivitas',
    category: { name: 'Opini', slug: 'opini' },
    publishedAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Inovasi AI: Ancaman atau Kesempatan Emas bagi Kreator Konten?',
    slug: 'inovasi-ai-ancaman',
    category: { name: 'Teknologi', slug: 'teknologi' },
    publishedAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'Pemekaran Daerah dan Dinamika Politik Lokal',
    slug: 'pemekaran-daerah',
    category: { name: 'Nasional', slug: 'nasional' },
    publishedAt: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'Tren Ekonomi Digital di Kalimantan Timur',
    slug: 'ekonomi-digital-kaltim',
    category: { name: 'Ekonomi', slug: 'ekonomi' },
    publishedAt: new Date().toISOString(),
  },
  {
    id: '6',
    title: 'Kebijakan Fiskal dan Dampaknya terhadap UMKM',
    slug: 'kebijakan-fiskal-umkm',
    category: { name: 'Ekonomi', slug: 'ekonomi' },
    publishedAt: new Date().toISOString(),
  },
  {
    id: '7',
    title: 'Lifestyle Minimalis: Hidup Lebih dengan Lebih Sedikit',
    slug: 'lifestyle-minimalis',
    category: { name: 'Lifestyle', slug: 'lifestyle' },
    publishedAt: new Date().toISOString(),
  },
  {
    id: '8',
    title: 'Potensi Wisata Daerah yang Belum Ter eksplorasi',
    slug: 'potensi-wisata-daerah',
    category: { name: 'Daerah', slug: 'daerah' },
    publishedAt: new Date().toISOString(),
  },
];

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return mockArticles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.category?.name.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="search-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[90] bg-black/40"
            onClick={onClose}
          />

          {/* Search Panel */}
          <motion.div
            key="search-panel"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed left-0 right-0 z-[95] bg-white text-[var(--color-ink)] shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
            style={{ top: 'var(--header-offset, 148px)' }}
          >
            <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
              {/* Search Input */}
              <div className="flex items-center gap-3 border-b-2 border-[var(--color-ink)] pb-3">
                <SearchIcon size={22} className="text-[var(--color-ink-muted)] shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari berita, topik, atau artikel..."
                  className="flex-1 bg-transparent text-lg sm:text-xl font-display placeholder:text-[var(--color-ink-muted)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="shrink-0 inline-flex items-center justify-center w-8 h-8 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors"
                  aria-label="Tutup pencarian"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </div>

              {/* Results Area */}
              <div className="mt-4 max-h-[50vh] overflow-y-auto custom-scrollbar">
                {/* Empty state - no query */}
                {query.trim() === '' && (
                  <p className="text-[var(--color-ink-muted)] text-sm py-4 text-center">
                    Mulai ketik untuk mencari artikel.
                  </p>
                )}

                {/* No results */}
                {query.trim() !== '' && results.length === 0 && (
                  <p className="text-[var(--color-ink-muted)] text-sm py-4 text-center">
                    Tidak ada hasil yang ditemukan.
                  </p>
                )}

                {/* Results list */}
                {results.length > 0 && (
                  <ul className="space-y-1">
                    {results.map((article) => (
                      <li key={article.id}>
                        <Link
                          href={`/${article.category?.slug || 'berita'}/${article.slug}`}
                          onClick={onClose}
                          className="flex items-start gap-3 py-3 px-2 hover:bg-[var(--color-paper-warm)] transition-colors group"
                        >
                          <span className="shrink-0 mt-1 w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="min-w-0">
                            <p className="font-display text-base sm:text-lg font-medium text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors leading-snug">
                              {article.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-[12px] text-[var(--color-ink-muted)]">
                              {article.category && (
                                <span className="uppercase tracking-wider font-mono">
                                  {article.category.name}
                                </span>
                              )}
                              <span>·</span>
                              <span>
                                {new Date(article.publishedAt).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </span>
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
