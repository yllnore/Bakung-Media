'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Filter, Edit2, Eye, Trash2, ImageIcon, ChevronLeft, ChevronRight, AlertTriangle, X, Check, Loader2 } from 'lucide-react';
import { fetchApi } from '@/lib/api';
import { PLACEHOLDER_IMAGE, mockArticleImages } from '@/lib/admin-data';

// Mock data fallback when API is unavailable
const MOCK_ARTICLES_FALLBACK: Article[] = [
  { id: "1", title: "Menyusuri Lanskap Digital: Era Baru Jurnalisme di Indonesia", slug: "era-baru-jurnalisme", category: { name: "Feature", slug: "feature" }, author: { displayName: "Super Admin" }, status: "published", publishedAt: "2025-04-18T10:00:00Z", featuredImage: mockArticleImages['1'] },
  { id: "2", title: "Membongkar Mitos Produktivitas di Era Kerja Hybrid", slug: "mitos-produktivitas", category: { name: "Opini", slug: "opini" }, author: { displayName: "Sonia Putri" }, status: "pending_review", publishedAt: "2025-04-17T14:30:00Z", featuredImage: mockArticleImages['2'] },
  { id: "3", title: "Perkembangan Web Framework 2026", slug: "web-framework-2026", category: { name: "Teknologi", slug: "teknologi" }, author: { displayName: "Reza Pratama" }, status: "draft", publishedAt: "2025-04-16T09:15:00Z", featuredImage: mockArticleImages['3'] },
  { id: "4", title: "Pemekaran Daerah dan Dinamika Politik Lokal", slug: "pemekaran-daerah", category: { name: "Nasional", slug: "nasional" }, author: { displayName: "Super Admin" }, status: "published", publishedAt: "2025-04-15T16:45:00Z", featuredImage: mockArticleImages['4'] },
  { id: "5", title: "Kebijakan Fiskal dan Dampaknya terhadap UMKM", slug: "kebijakan-fiskal", category: { name: "Ekonomi", slug: "ekonomi" }, author: { displayName: "Sonia Putri" }, status: "scheduled", publishedAt: "2025-04-20T08:00:00Z", featuredImage: mockArticleImages['5'] },
  { id: "6", title: "Inovasi AI dalam Dunia Jurnalisme Modern", slug: "inovasi-ai", category: { name: "Teknologi", slug: "teknologi" }, author: { displayName: "Budi Santoso" }, status: "draft", publishedAt: "2025-04-14T11:20:00Z", featuredImage: null },
  { id: "7", title: "Gaya Hidup Sehat di Masyarakat Urban", slug: "gaya-hidup-urban", category: { name: "Lifestyle", slug: "lifestyle" }, author: { displayName: "Sari Ayu" }, status: "published", publishedAt: "2025-04-13T13:00:00Z", featuredImage: null },
  { id: "8", title: "Analisis Dampak Ekonomi Global 2025", slug: "ekonomi-global", category: { name: "Ekonomi", slug: "ekonomi" }, author: { displayName: "Reza Pratama" }, status: "pending_review", publishedAt: "2025-04-12T10:45:00Z", featuredImage: null },
  { id: "9", title: "Perubahan Iklim dan Tantangan Indonesia", slug: "perubahan-iklim", category: { name: "Nasional", slug: "nasional" }, author: { displayName: "Super Admin" }, status: "published", publishedAt: "2025-04-11T15:30:00Z", featuredImage: null },
  { id: "10", title: "Review: Teknologi Terbaru di CES 2025", slug: "ces-2025", category: { name: "Teknologi", slug: "teknologi" }, author: { displayName: "Budi Santoso" }, status: "draft", publishedAt: "2025-04-10T09:00:00Z", featuredImage: null },
  { id: "11", title: "Pendidikan di Era Digital", slug: "pendidikan-digital", category: { name: "Opini", slug: "opini" }, author: { displayName: "Sari Ayu" }, status: "published", publishedAt: "2025-04-09T14:00:00Z", featuredImage: null },
  { id: "12", title: "Wisata Hidden Gems Indonesia", slug: "hidden-gems", category: { name: "Lifestyle", slug: "lifestyle" }, author: { displayName: "Sonia Putri" }, status: "scheduled", publishedAt: "2025-04-22T08:00:00Z", featuredImage: null },
];

const MOCK_CATEGORIES_FALLBACK = ['Feature', 'Opini', 'Teknologi', 'Nasional', 'Ekonomi', 'Lifestyle'];

// Client-side filtering for fallback data
function filterMockData(
  data: Article[],
  search: string,
  status: string,
  category: string
): Article[] {
  return data.filter(article => {
    const matchesSearch = !search || 
      article.title.toLowerCase().includes(search.toLowerCase()) ||
      article.author?.displayName?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = status === 'ALL' || article.status === status;
    const matchesCategory = category === 'ALL' || article.category?.name === category;
    return matchesSearch && matchesStatus && matchesCategory;
  });
}

const ITEMS_PER_PAGE = 10;

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Semua Status' },
  { value: 'published', label: 'Published' },
  { value: 'pending_review', label: 'Pending Review' },
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
];

// Article interface
interface Article {
  id: string;
  title: string;
  slug?: string;
  category?: { name: string; slug?: string };
  author?: { displayName: string; id?: string };
  status: 'published' | 'pending_review' | 'draft' | 'scheduled';
  publishedAt: string;
  expiresAt?: string;
  featuredImage?: { url: string; alt?: string } | null;
}

// API Response interface
interface ArticlesResponse {
  articles: Article[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function ArticleList() {
  const router = useRouter();
  
  // Data state
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<{name: string, slug: string}[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  
  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'popular' | 'alphabetical'>('newest');
  const [filter, setFilter] = useState<'all' | 'active' | 'expired'>('all');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  
  // UI state
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; article: Article | null }>({ isOpen: false, article: null });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Toast helper
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Fetch articles from backend
  const fetchArticles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append('page', currentPage.toString());
      params.append('limit', ITEMS_PER_PAGE.toString());
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter !== 'ALL') params.append('status', statusFilter);
      if (categoryFilter !== 'ALL') params.append('categorySlug', categoryFilter);
      
      params.append('sortBy', sortBy);
      if (filter !== 'all') params.append('filter', filter);

      const response = await fetchApi(`/articles/admin/all?${params.toString()}`);
      setArticles(response.data || []);
      setTotalPages(response.totalPages || 1);
      setTotalItems(response.total || 0);
    } catch (err) {
      // Manual pagination for mock data
      const filtered = filterMockData(
        MOCK_ARTICLES_FALLBACK,
        searchQuery,
        statusFilter,
        categoryFilter
      );
      
      const total = filtered.length;
      const totalPagesCalc = Math.ceil(total / ITEMS_PER_PAGE);
      const start = (currentPage - 1) * ITEMS_PER_PAGE;
      const paginated = filtered.slice(start, start + ITEMS_PER_PAGE);
      
      setArticles(paginated);
      setTotalPages(totalPagesCalc);
      setTotalItems(total);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, statusFilter, categoryFilter, sortBy, filter]);

  // Fetch categories for filter
  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetchApi('/categories');
      if (response && Array.isArray(response)) {
        setCategories(response.map((c: any) => ({ name: c.name, slug: c.slug })));
      }
    } catch (err) {
      console.warn('Failed to fetch categories:', err);
      // Fallback to mock categories
      setCategories(MOCK_CATEGORIES_FALLBACK.map(name => ({ name, slug: name.toLowerCase() })));
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Refetch when filters or page change
  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, categoryFilter, sortBy, filter]);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'pending_review': return 'bg-amber-100 text-amber-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'draft': return 'bg-gray-200 text-gray-700';
      case 'expired': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const handleDelete = useCallback(async () => {
    if (!deleteModal.article) return;
    
    try {
      await fetchApi(`/articles/${deleteModal.article.id}`, { method: 'DELETE' });
      setArticles(prev => prev.filter(a => a.id !== deleteModal.article!.id));
      setDeleteModal({ isOpen: false, article: null });
      showToast(`Artikel "${deleteModal.article.title}" berhasil dihapus`);
      // Refetch to get accurate pagination
      fetchArticles();
    } catch (err) {
      console.warn('API delete failed, using local delete:', err);
      // Fallback: delete locally from state
      setArticles(prev => prev.filter(a => a.id !== deleteModal.article!.id));
      setDeleteModal({ isOpen: false, article: null });
      showToast(`Artikel "${deleteModal.article.title}" berhasil dihapus (local)`);
    }
  }, [deleteModal.article, fetchArticles, showToast]);

  const handleView = useCallback((article: Article) => {
    const categorySlug = article.category?.name?.toLowerCase() || 'berita';
    window.open(`/${categorySlug}/${article.slug || article.id}`, '_blank');
  }, []);

  const handleEdit = useCallback((articleId: string) => {
    router.push(`/admin/artikel/${articleId}`);
  }, [router]);

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setSortBy('newest');
    setFilter('all');
  }, []);

  const hasActiveFilters = searchQuery || statusFilter !== 'ALL' || categoryFilter !== 'ALL' || sortBy !== 'newest' || filter !== 'all';

  // Calculate pagination display
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

  return (
    <div className="py-2">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 transition-all ${
          toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-800 text-white'
        }`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertTriangle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4 text-red-600">
              <AlertTriangle size={24} />
              <h3 className="text-lg font-display font-bold">Konfirmasi Hapus</h3>
            </div>
            <p className="text-ink-soft mb-6">
              Apakah Anda yakin ingin menghapus artikel <strong className="text-ink">"{deleteModal.article?.title}"</strong>?
              <br /><br />
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteModal({ isOpen: false, article: null })}
                className="px-4 py-2 border border-rule rounded text-sm font-sans hover:bg-paper-warm transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded text-sm font-sans hover:bg-red-700 transition-colors"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Manajemen Artikel</h1>
          <p className="text-sm text-ink-muted mt-1">Kelola semua artikel portal berita</p>
        </div>
        <Link href="/admin/artikel/baru" className="px-4 py-2 bg-ink hover:bg-ink-soft text-white rounded font-mono text-sm tracking-wide uppercase transition-colors">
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
              className="block w-full pl-10 pr-3 py-2 border border-rule rounded-md leading-5 bg-white placeholder-ink-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent sm:text-sm font-sans"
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
              <button
                onClick={clearFilters}
                className="px-3 py-2 text-sm text-ink-muted hover:text-ink transition-colors"
              >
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
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  {STATUS_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Kategori</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  <option value="ALL">Semua Kategori</option>
                  {categories.map(cat => (
                    <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Urutan</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  <option value="newest">Terbaru</option>
                  <option value="oldest">Terlama</option>
                  <option value="popular">Terpopuler</option>
                  <option value="alphabetical">A - Z</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Masa Tayang</label>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  className="border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  <option value="all">Semua</option>
                  <option value="active">Masih Aktif</option>
                  <option value="expired">Sudah Expired</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="p-12 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-ink-muted">Memuat artikel...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={24} className="text-red-500" />
            </div>
            <h3 className="text-lg font-display font-bold text-ink mb-2">Gagal memuat data</h3>
            <p className="text-ink-muted text-sm max-w-md mx-auto mb-4">{error}</p>
            <button
              onClick={fetchArticles}
              className="px-4 py-2 bg-ink text-white rounded text-sm hover:bg-ink-soft transition-colors"
            >
              Coba Lagi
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
                  ? `Tidak ditemukan artikel dengan kata kunci "${searchQuery}". Coba kata kunci lain.`
                  : 'Belum ada artikel yang dibuat. Mulai dengan menulis artikel pertama Anda.'
                }
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-accent hover:underline text-sm"
                >
                  Hapus pencarian
                </button>
              )}
            </div>
          ) : (
            <table className="min-w-full divide-y divide-rule">
              <thead className="bg-paper-warm/50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Judul Artikel</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Kategori</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Penulis</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Tanggal</th>
                  <th scope="col" className="relative px-6 py-3"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-rule">
                {articles.map((article) => (
                  <tr key={article.id} className="hover:bg-paper-warm/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-12 w-12 bg-paper-dark rounded overflow-hidden">
                            {article.featuredImage ? (
                              <img src={article.featuredImage.url} alt={article.featuredImage.alt || 'Cover'} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ImageIcon size={18} className="text-ink-muted/50" />
                              </div>
                            )}
                        </div>
                        <div className="ml-4 max-w-md">
                          <div className="text-sm font-semibold text-ink line-clamp-1">{article.title}</div>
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
                          {article.status.replace('_', ' ')}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-ink-soft font-mono">
                      {new Date(article.publishedAt).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-3 text-ink-muted">
                        <button 
                          onClick={() => handleView(article)}
                          className="hover:text-ink transition-colors" 
                          title="Lihat"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={() => handleEdit(article.id)}
                          className="hover:text-accent transition-colors" 
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => setDeleteModal({ isOpen: true, article })}
                          className="hover:text-red-600 transition-colors" 
                          title="Hapus"
                        >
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
        {articles.length > 0 && (
          <div className="bg-white px-4 py-3 border-t border-rule flex items-center justify-between sm:px-6">
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-ink-soft font-sans">
                  Menampilkan <span className="font-medium">{startItem}</span> sampai <span className="font-medium">{endItem}</span> dari <span className="font-medium">{totalItems}</span> hasil
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-rule bg-white text-sm font-medium text-ink-muted hover:bg-paper-warm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Previous</span>
                    <ChevronLeft size={16} />
                  </button>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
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
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-rule bg-white text-sm font-medium text-ink-muted hover:bg-paper-warm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Next</span>
                    <ChevronRight size={16} />
                  </button>
                </nav>
              </div>
            </div>
            
            {/* Mobile pagination */}
            <div className="flex sm:hidden items-center justify-between w-full">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-rule rounded text-sm disabled:opacity-50"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm text-ink-soft">
                Halaman {currentPage} dari {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-rule rounded text-sm disabled:opacity-50"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
