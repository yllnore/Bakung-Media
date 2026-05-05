'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search, Filter, Edit2, Eye, Trash2, ImageIcon,
  ChevronLeft, ChevronRight, AlertTriangle, X, Check, Loader2, RefreshCw,
} from 'lucide-react';
import {
  getAdminArticles, getAdminCategories, softDeleteArticle,
  type AdminArticle, type AdminCategory, type ArticleSortBy, type ArticleFilter,
} from '@/lib/supabase/admin-api';

const ITEMS_PER_PAGE = 10;

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Semua Status' },
  { value: 'published', label: 'Published' },
  { value: 'pending_review', label: 'Pending Review' },
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
];

export default function ArticleList() {
  const router = useRouter();

  // Data state
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<ArticleSortBy>('newest');
  const [filter, setFilter] = useState<ArticleFilter>('all');
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // UI
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; article: AdminArticle | null }>({ isOpen: false, article: null });
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Fetch articles
  const fetchArticles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getAdminArticles({
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search: searchQuery,
        status: statusFilter,
        categorySlug: categoryFilter,
        sortBy,
        filter,
      });
      setArticles(result.articles);
      setTotalPages(result.totalPages);
      setTotalItems(result.total);
    } catch (err: any) {
      console.error('Failed to fetch articles:', err);
      setArticles([]);
      setTotalPages(1);
      setTotalItems(0);
      setError(err.message || 'Gagal memuat artikel. Periksa konfigurasi Supabase.');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, statusFilter, categoryFilter, sortBy, filter]);

  // Fetch categories once
  useEffect(() => {
    getAdminCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => { fetchArticles(); }, [fetchArticles]);

  // Reset page on filter change
  useEffect(() => { setCurrentPage(1); }, [searchQuery, statusFilter, categoryFilter, sortBy, filter]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':     return 'bg-green-100 text-green-800';
      case 'pending_review':return 'bg-amber-100 text-amber-800';
      case 'scheduled':     return 'bg-blue-100 text-blue-800';
      case 'draft':         return 'bg-gray-200 text-gray-700';
      case 'archived':      return 'bg-red-50 text-red-700';
      default:              return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDelete = useCallback(async () => {
    if (!deleteModal.article) return;
    setDeleteLoading(true);
    const { error: deleteError } = await softDeleteArticle(deleteModal.article.id);
    setDeleteLoading(false);
    setDeleteModal({ isOpen: false, article: null });

    if (deleteError) {
      showToast(`Gagal menghapus: ${deleteError}`, 'error');
    } else {
      showToast(`Artikel "${deleteModal.article.title}" berhasil dihapus.`);
      fetchArticles();
    }
  }, [deleteModal.article, fetchArticles, showToast]);

  const handleView = useCallback((article: AdminArticle) => {
    const catSlug = article.category?.slug || 'berita';
    window.open(`/${catSlug}/${article.slug || article.id}`, '_blank');
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setSortBy('newest');
    setFilter('all');
  }, []);

  const hasActiveFilters =
    searchQuery || statusFilter !== 'ALL' || categoryFilter !== 'ALL' || sortBy !== 'newest' || filter !== 'all';

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

  return (
    <div className="py-2">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 transition-all ${
          toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-800 text-white'
        }`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4 text-red-600">
              <AlertTriangle size={24} />
              <h3 className="text-lg font-display font-bold">Konfirmasi Hapus</h3>
            </div>
            <p className="text-ink-soft mb-6">
              Apakah Anda yakin ingin menghapus artikel{' '}
              <strong className="text-ink">&ldquo;{deleteModal.article?.title}&rdquo;</strong>?
              <br /><br />
              Artikel akan disembunyikan (soft delete) dan tidak bisa dikembalikan dari admin.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteModal({ isOpen: false, article: null })}
                disabled={deleteLoading}
                className="px-4 py-2 border border-rule rounded text-sm font-sans hover:bg-paper-warm transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteLoading}
                className="px-4 py-2 bg-red-600 text-white rounded text-sm font-sans hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {deleteLoading && <Loader2 size={14} className="animate-spin" />}
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Manajemen Artikel</h1>
          <p className="text-sm text-ink-muted mt-1">Kelola semua artikel portal berita</p>
        </div>
        <Link
          href="/admin/artikel/baru"
          className="px-4 py-2 bg-ink hover:bg-ink-soft text-white rounded font-mono text-sm tracking-wide uppercase transition-colors"
        >
          + Tulis Artikel
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-rule shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-rule flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-paper-warm/30">
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-muted">
              <Search size={16} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-8 py-2 border border-rule rounded-md leading-5 bg-white placeholder-ink-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent sm:text-sm font-sans"
              placeholder="Cari judul artikel..."
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-ink-muted hover:text-ink"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <div className="flex space-x-2 w-full sm:w-auto">
            <button
              onClick={() => setShowFilterPanel(!showFilterPanel)}
              className={`flex items-center px-3 py-2 border shadow-sm text-sm font-medium rounded-md transition-colors ${
                showFilterPanel || hasActiveFilters
                  ? 'border-accent bg-accent-pale text-accent'
                  : 'border-rule bg-white text-ink hover:bg-paper-warm'
              }`}
            >
              <Filter size={16} className="mr-2" />
              Filter
              {hasActiveFilters && (
                <span className="ml-2 w-5 h-5 rounded-full bg-accent text-white text-xs flex items-center justify-center">
                  {[statusFilter, categoryFilter].filter(f => f !== 'ALL').length + (searchQuery ? 1 : 0)}
                </span>
              )}
            </button>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="px-3 py-2 text-sm text-ink-muted hover:text-ink transition-colors">
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Filter Panel */}
        {showFilterPanel && (
          <div className="p-4 border-b border-rule bg-paper-warm/20">
            <div className="flex flex-wrap gap-4">
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Status</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent">
                  {STATUS_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Kategori</label>
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent">
                  <option value="ALL">Semua Kategori</option>
                  {categories.map(cat => (
                    <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Urutan</label>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value as ArticleSortBy)} className="border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent">
                  <option value="newest">Terbaru</option>
                  <option value="oldest">Terlama</option>
                  <option value="popular">Terpopuler</option>
                  <option value="alphabetical">A - Z</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Masa Tayang</label>
                <select value={filter} onChange={(e) => setFilter(e.target.value as ArticleFilter)} className="border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent">
                  <option value="all">Semua</option>
                  <option value="active">Masih Aktif</option>
                  <option value="expired">Sudah Expired</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="p-12 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-ink-muted">Memuat artikel...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={24} className="text-red-500" />
            </div>
            <h3 className="text-lg font-display font-bold text-ink mb-2">Gagal memuat data</h3>
            <p className="text-ink-muted text-sm max-w-md mx-auto mb-4">{error}</p>
            <button
              onClick={fetchArticles}
              className="flex items-center gap-2 mx-auto px-4 py-2 bg-ink text-white rounded text-sm hover:bg-ink-soft transition-colors"
            >
              <RefreshCw size={14} /> Coba Lagi
            </button>
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            {articles.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-paper-warm rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search size={24} className="text-ink-muted" />
                </div>
                <h3 className="text-lg font-display font-bold text-ink mb-2">
                  {searchQuery ? 'Tidak ada hasil pencarian' : 'Belum ada artikel'}
                </h3>
                <p className="text-ink-muted text-sm max-w-md mx-auto mb-4">
                  {searchQuery
                    ? `Tidak ditemukan artikel dengan kata kunci "${searchQuery}".`
                    : 'Belum ada artikel. Mulai dengan menulis artikel pertama.'}
                </p>
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-accent hover:underline text-sm">
                    Hapus pencarian
                  </button>
                )}
              </div>
            ) : (
              <table className="min-w-full divide-y divide-rule">
                <thead className="bg-paper-warm/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Judul Artikel</th>
                    <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Kategori</th>
                    <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Penulis</th>
                    <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Tanggal</th>
                    <th className="relative px-6 py-3"><span className="sr-only">Aksi</span></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-rule">
                  {articles.map((article) => (
                    <tr key={article.id} className="hover:bg-paper-warm/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12 bg-paper-dark rounded overflow-hidden">
                            {article.featuredImage ? (
                              <img src={article.featuredImage.url} alt={article.featuredImage.altText || 'Cover'} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ImageIcon size={18} className="text-ink-muted/50" />
                              </div>
                            )}
                          </div>
                          <div className="ml-4 max-w-xs">
                            <div className="text-sm font-semibold text-ink line-clamp-1">{article.title}</div>
                            {article.slug && (
                              <div className="text-xs text-ink-muted font-mono mt-0.5 truncate">/{article.slug}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-ink-soft">{article.category?.name || 'Uncategorized'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-ink-soft">{article.author?.displayName || 'Redaksi'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {article.expiresAt && new Date(article.expiresAt) < new Date() ? (
                          <span className="px-3 py-1 inline-flex text-[10px] leading-5 font-mono uppercase tracking-wider font-semibold rounded-sm bg-red-100 text-red-800">
                            EXPIRED
                          </span>
                        ) : (
                          <span className={`px-3 py-1 inline-flex text-[10px] leading-5 font-mono uppercase tracking-wider font-semibold rounded-sm ${getStatusBadge(article.status)}`}>
                            {article.status.replace(/_/g, ' ')}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-ink-soft font-mono">
                        {article.publishedAt
                          ? new Date(article.publishedAt).toLocaleDateString('id-ID')
                          : new Date(article.createdAt).toLocaleDateString('id-ID')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-3 text-ink-muted">
                          <button onClick={() => handleView(article)} className="hover:text-ink transition-colors" title="Lihat di portal">
                            <Eye size={18} />
                          </button>
                          <button onClick={() => router.push(`/admin/artikel/${article.id}`)} className="hover:text-accent transition-colors" title="Edit">
                            <Edit2 size={18} />
                          </button>
                          <button onClick={() => setDeleteModal({ isOpen: true, article })} className="hover:text-red-600 transition-colors" title="Hapus">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && articles.length > 0 && (
          <div className="bg-white px-4 py-3 border-t border-rule flex items-center justify-between sm:px-6">
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
              <p className="text-sm text-ink-soft font-sans">
                Menampilkan <span className="font-medium">{startItem}</span> sampai{' '}
                <span className="font-medium">{endItem}</span> dari{' '}
                <span className="font-medium">{totalItems}</span> artikel
              </p>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-rule bg-white text-sm text-ink-muted hover:bg-paper-warm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                      page === currentPage
                        ? 'z-10 border-accent bg-accent-pale text-accent'
                        : 'border-rule bg-white text-ink hover:bg-paper-warm'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-rule bg-white text-sm text-ink-muted hover:bg-paper-warm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={16} />
                </button>
              </nav>
            </div>
            {/* Mobile */}
            <div className="flex sm:hidden items-center justify-between w-full">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 border border-rule rounded text-sm disabled:opacity-40">
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm text-ink-soft">Halaman {currentPage} dari {totalPages}</span>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1 border border-rule rounded text-sm disabled:opacity-40">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
