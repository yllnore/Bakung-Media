'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { X, Upload, ImageIcon, Check, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import DOMPurify from 'isomorphic-dompurify';
import { fetchApi, ApiError } from '@/lib/api';
import RichTextEditor from '@/components/admin/RichTextEditor';

// Helper to convert time string (HH:MM:SS or MM:SS) to seconds
const timeToSeconds = (timeStr: string): number => {
  if (!timeStr) return 0;
  // Remove spaces and split
  const parts = timeStr.trim().split(':').map(val => parseInt(val, 10));
  let seconds = 0;
  if (parts.length === 3) {
    seconds = (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
  } else if (parts.length === 2) {
    seconds = (parts[0] || 0) * 60 + (parts[1] || 0);
  } else if (parts.length === 1) {
    seconds = parts[0] || 0;
  }
  return seconds;
};

// Helper to convert seconds to MM:SS or HH:MM:SS
const secondsToTime = (seconds: number): string => {
  if (!seconds || isNaN(seconds)) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  
  const pad = (n: number) => n.toString().padStart(2, '0');
  
  if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
  return `${m}:${pad(s)}`;
};

// Valid image file types
const VALID_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 5;

interface Article {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  categoryId: string;
  status: string;
  authorId: string;
  publishedAt: string;
  updatedAt: string;
  expiresAt: string | null;
  tags: any[];
  videoUrl: string | null;
  videoStartTime: number | null;
  featuredImage: {
    id: string;
    url: string;
    alt: string;
  } | null;
}

export default function EditArticlePage() {
  const params = useParams();
  const router = useRouter();
  const articleId = params.id as string;

  // Load article data
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  
  // Data state
  const [categories, setCategories] = useState<any[]>([]);
  const [authors, setAuthors] = useState<any[]>([]);
  
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [categoryId, setCategoryId] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [status, setStatus] = useState('draft');
  const [scheduledAt, setScheduledAt] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoStartTime, setVideoStartTime] = useState(''); // String format like "13:29"
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  
  // Featured image state
  const [featuredImage, setFeaturedImage] = useState<any | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Autosave state
  const DRAFT_KEY = `bakung_draft_edit_${articleId}`;
  const [draftStatus, setDraftStatus] = useState<string>('');
  const [hasDraft, setHasDraft] = useState(false);
  const [draftData, setDraftData] = useState<any>(null);
  const initialDataLoaded = useRef(false);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [isSuccessSave, setIsSuccessSave] = useState(false);

  // Toast notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchInitialData = useCallback(async () => {
    try {
      setLoading(true);
      const [articleData, categoriesData, authorsData] = await Promise.all([
        fetchApi<Article>(`/articles/${articleId}`),
        fetchApi('/categories'),
        fetchApi('/users'),
      ]);

      setCategories(categoriesData);
      setAuthors(authorsData);
      setArticle(articleData);
      
      // Initialize form
      setTitle(articleData.title || '');
      setContent(articleData.content || '');
      setExcerpt(articleData.excerpt || '');
      setCategoryId(articleData.categoryId || '');
      setAuthorId(articleData.authorId || '');
      setStatus(articleData.status || 'draft');
      setVideoUrl(articleData.videoUrl || '');
      setVideoStartTime(articleData.videoStartTime !== null ? secondsToTime(articleData.videoStartTime) : '');
      
      // Format dates for datetime-local input
      if (articleData.publishedAt && articleData.status === 'SCHEDULED') {
        const d = new Date(articleData.publishedAt);
        setScheduledAt(d.toISOString().slice(0, 16));
      }
      if (articleData.expiresAt) {
        const d = new Date(articleData.expiresAt);
        setExpiresAt(d.toISOString().slice(0, 16));
      }

      setFeaturedImage(articleData.featuredImage);
      setSelectedTagIds(articleData.tags?.map(t => t.id) || []);
      
    } catch (err: any) {
      console.error('Fetch article error:', err);
      setFetchError(err.message || 'Gagal mengambil data artikel');
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // Draft recovery check
  useEffect(() => {
    if (!loading && !fetchError) {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.title || parsed.content) {
            setDraftData(parsed);
            setHasDraft(true);
          } else {
            localStorage.removeItem(DRAFT_KEY);
          }
        } catch (e) {
          localStorage.removeItem(DRAFT_KEY);
        }
      }
    }
  }, [loading, fetchError, DRAFT_KEY]);

  const loadDraft = () => {
    if (!draftData) return;
    if (draftData.title !== undefined) setTitle(draftData.title);
    if (draftData.content !== undefined) setContent(draftData.content);
    if (draftData.excerpt !== undefined) setExcerpt(draftData.excerpt);
    if (draftData.categoryId !== undefined) setCategoryId(draftData.categoryId);
    if (draftData.status !== undefined) setStatus(draftData.status);
    if (draftData.scheduledAt !== undefined) setScheduledAt(draftData.scheduledAt);
    if (draftData.expiresAt !== undefined) setExpiresAt(draftData.expiresAt);
    if (draftData.videoUrl !== undefined) setVideoUrl(draftData.videoUrl);
    if (draftData.videoStartTime !== undefined) setVideoStartTime(draftData.videoStartTime);
    if (draftData.selectedTagIds !== undefined) setSelectedTagIds(draftData.selectedTagIds);
    if (draftData.authorId !== undefined) setAuthorId(draftData.authorId);
    
    setHasDraft(false);
    setDraftData(null);
    showToast('Draft lokal berhasil dipulihkan', 'success');
  };

  const discardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
    setDraftData(null);
  };

  // Autosave effect
  useEffect(() => {
    if (loading || fetchError || hasDraft || isSuccessSave) return;
    
    if (!initialDataLoaded.current) {
      initialDataLoaded.current = true;
      return;
    }

    setIsFormDirty(true);

    const dataToSave = {
      title, content, excerpt, categoryId, status, 
      scheduledAt, expiresAt, videoUrl, videoStartTime, 
      selectedTagIds, authorId
    };

    setDraftStatus('Menyimpan draft...');
    
    const timeoutId = setTimeout(() => {
      if (title || content) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(dataToSave));
        setDraftStatus('Draft tersimpan');
        setTimeout(() => setDraftStatus(''), 2000);
      } else {
        setDraftStatus('');
      }
    }, 1500);

    return () => clearTimeout(timeoutId);
  }, [title, content, excerpt, categoryId, status, scheduledAt, expiresAt, videoUrl, videoStartTime, selectedTagIds, authorId, hasDraft, isSuccessSave, loading, fetchError, DRAFT_KEY]);

  // Unsaved changes protection
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isFormDirty && !isSuccessSave) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isFormDirty, isSuccessSave]);

  const handleSave = async (publishNow = false) => {
    if (!title) {
      showToast('Judul artikel wajib diisi', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title,
        content,
        excerpt,
        categoryId: categoryId || undefined,
        authorId: authorId || undefined,
        status: publishNow ? 'published' : status.toLowerCase(),
        publishedAt: (status.toLowerCase() === 'scheduled') ? scheduledAt : undefined,
        expiresAt: expiresAt || null,
        featuredImageId: featuredImage?.id || null,
        videoUrl: videoUrl || undefined,
        videoStartTime: videoStartTime ? timeToSeconds(videoStartTime) : undefined,
      };

      await fetchApi(`/articles/${articleId}`, {
        method: 'PUT',
        data: payload,
      });

      setIsSuccessSave(true);
      localStorage.removeItem(DRAFT_KEY);
      showToast(publishNow ? 'Artikel dipublikasikan!' : 'Artikel berhasil diperbarui!', 'success');
      
      if (publishNow) {
        setStatus('published');
      }
    } catch (err: any) {
      console.error('Update article error:', err);
      showToast(err.message || 'Gagal menyimpan perubahan', 'error');
    } finally {
      setIsSaving(false);
    }
  };



  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    if (!VALID_IMAGE_TYPES.includes(file.type)) {
      setUploadError('Format tidak didukung. Gunakan JPG, PNG, atau WebP.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setUploadError(`Ukuran file terlalu besar. Maksimal ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetchApi<{ id: string; url: string; altText?: string }>('/media/upload', {
        method: 'POST',
        data: formData,
      });
      
      setFeaturedImage({
        id: response.id,
        url: response.url,
        alt: response.altText || title || 'Article featured image',
      });
      showToast('Gambar berhasil diunggah', 'success');
    } catch (err: any) {
      console.error('Upload failed:', err);
      showToast('Gagal mengunggah gambar ke server. Silakan coba lagi.', 'error');
    } finally {
      setIsUploading(false);
    }
  }, [title]);

  if (loading) {
    return (
      <div className="py-20 text-center flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-accent mb-4" size={40} />
        <p className="text-ink-muted font-mono tracking-widest uppercase text-xs">Memuat artikel...</p>
      </div>
    );
  }

  if (fetchError || !article) {
    return (
      <div className="py-8">
        <Link href="/admin/artikel" className="text-ink-muted hover:text-ink transition-colors mb-4 inline-flex items-center gap-1 text-sm">
          <ArrowLeft size={16} /> Kembali ke daftar
        </Link>
        <div className="bg-white rounded-lg border border-rule p-12 text-center flex flex-col items-center">
          <AlertCircle size={48} className="text-red-500 mb-4" />
          <h2 className="text-xl font-bold text-ink mb-2">Artikel Tidak Ditemukan</h2>
          <p className="text-ink-muted mb-6">{fetchError || 'Artikel yang Anda cari tidak tersedia atau telah dihapus.'}</p>
          <Link href="/admin/artikel" className="bg-ink text-white px-6 py-2 rounded font-mono text-sm uppercase tracking-widest">
            Lihat Semua Artikel
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-2 h-[calc(100vh-8rem)] flex flex-col">
      {/* Draft Recovery Modal */}
      {hasDraft && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-lg max-w-md w-full shadow-xl">
            <h3 className="font-display font-bold text-lg text-ink mb-2">Draft Lokal Tersimpan</h3>
            <p className="text-sm text-ink-soft mb-6">Anda memiliki perubahan lokal yang belum disimpan ke server untuk artikel ini. Ingin memulihkan perubahan tersebut?</p>
            <div className="flex gap-3 justify-end">
              <button onClick={discardDraft} className="px-4 py-2 border border-rule text-ink-soft rounded text-sm font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors">Buang Draft</button>
              <button onClick={loadDraft} className="px-4 py-2 bg-ink text-white rounded text-sm font-mono uppercase tracking-widest hover:bg-ink-soft transition-colors shadow-sm">Lanjutkan Draft</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 ${
          toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-600 text-white'
        }`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      <div className="flex justify-between items-center mb-6 shrink-0">
        <div className="flex items-center space-x-4">
          <Link href="/admin/artikel" className="text-ink-muted hover:text-ink transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-display font-bold text-ink">Edit Artikel</h1>
            <p className="text-xs text-ink-muted font-mono">ID: {articleId}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 text-sm font-mono text-ink-muted">
          {draftStatus && <span className="text-accent text-xs italic">{draftStatus}</span>}
          {isSaving ? (
            <span className="flex items-center gap-2"><Loader2 size={12} className="animate-spin" /> Menyimpan...</span>
          ) : (
            <span>Terakhir diperbarui: {new Date(article.updatedAt || Date.now()).toLocaleTimeString('id-ID')}</span>
          )}
          <span className={`px-2 py-1 bg-paper-dark rounded text-[10px] font-bold uppercase tracking-widest ${status.toLowerCase() === 'published' ? 'text-green-700' : status.toLowerCase() === 'pending_review' ? 'text-amber-700' : 'text-ink'}`}>
            {status.replace('_', ' ')}
          </span>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Panel Kiri: Editor Utama */}
        <div className="flex-1 flex flex-col bg-white rounded-lg border border-rule shadow-sm overflow-hidden min-w-[500px]">
          <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul Artikel..."
              className="w-full text-4xl font-display font-black text-ink placeholder-ink-muted/50 border-none outline-none mb-4"
            />
            <div className="flex items-center space-x-2 text-sm font-mono text-ink-muted mb-8">
              <span className="shrink-0 text-accent/70">URL SLUG:</span>
              <span className="truncate border-b border-dashed border-rule pb-1">{article.slug}</span>
            </div>

            {/* Editor/Preview Toggle */}
            <div className="sticky top-0 -mx-8 px-8 py-2 bg-white border-b border-rule flex items-center justify-between mb-6 z-10">
              <div className="flex items-center space-x-1 p-1 bg-paper-warm rounded-lg border border-rule">
                <button 
                  onClick={() => setActiveTab('editor')}
                  className={`px-4 py-1.5 text-xs font-mono uppercase tracking-widest rounded-md transition-all ${
                    activeTab === 'editor' 
                      ? 'bg-white text-ink shadow-sm' 
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Editor
                </button>
                <button 
                  onClick={() => setActiveTab('preview')}
                  className={`px-4 py-1.5 text-xs font-mono uppercase tracking-widest rounded-md transition-all ${
                    activeTab === 'preview' 
                      ? 'bg-white text-ink shadow-sm' 
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Preview
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-mono text-ink-muted uppercase tracking-tighter">HTML Supported</span>
              </div>
            </div>

            {/* Editor Body */}
            {activeTab === 'editor' ? (
              <div className="w-full">
                <RichTextEditor 
                  content={content} 
                  onChange={setContent} 
                />
              </div>
            ) : (
              <div className="w-full h-full min-h-[500px] overflow-y-auto">
                <div 
                  className="prose prose-lg max-w-none text-ink font-serif
                    prose-headings:font-display prose-headings:font-bold prose-headings:text-ink
                    prose-p:leading-relaxed prose-a:text-accent prose-a:no-underline hover:prose-a:text-orange-700
                    prose-blockquote:border-l-4 prose-blockquote:border-accent prose-blockquote:bg-paper-warm 
                    prose-blockquote:text-gray-700 prose-blockquote:font-style-italic prose-blockquote:py-2 prose-blockquote:px-6
                    prose-img:rounded-lg prose-img:shadow-md"
                  dangerouslySetInnerHTML={{ 
                    __html: content 
                      ? DOMPurify.sanitize(content)
                      : '<p class="text-ink-muted font-sans italic">Belum ada konten untuk dipratinjau.</p>' 
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Panel Kanan: Metadata & Settings */}
        <div className="w-80 flex-shrink-0 flex flex-col gap-6 overflow-y-auto custom-scrollbar pb-6 pr-2">
          
          {/* Status & Publish */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">Publikasi</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Status</label>
                <select 
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PENDING_REVIEW">Pending Review</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="SCHEDULED">Scheduled</option>
                </select>
              </div>

              {status.toLowerCase() === 'scheduled' && (
                <div>
                  <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Jadwal Tayang</label>
                  <input 
                    type="datetime-local" 
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" 
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Tanggal Kadaluarsa (Opsional)</label>
                <input 
                  type="datetime-local" 
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" 
                />
              </div>
              
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Ringkasan (Excerpt)</label>
                <textarea 
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  rows={3}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent resize-none"
                  placeholder="Ringkasan singkat artikel..."
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">URL Video (YouTube)</label>
                <input 
                  type="text" 
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" 
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Waktu Mulai Berita</label>
                <input 
                  type="text" 
                  value={videoStartTime}
                  onChange={(e) => setVideoStartTime(e.target.value)}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" 
                  placeholder="Contoh: 13:29 atau 1:05:00"
                />
              </div>

              <div className="pt-4 flex gap-2">
                <button 
                  onClick={() => window.open(`/artikel/${article.slug}`, '_blank')}
                  className="flex-1 border border-ink text-ink hover:bg-paper-warm py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors"
                >
                  Lihat Live
                </button>
                 <button 
                  onClick={() => handleSave(false)}
                  disabled={isSaving || isUploading}
                  className="flex-1 bg-ink text-white hover:bg-ink-soft py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSaving ? <Loader2 size={12} className="animate-spin" /> : 'Simpan'}
                </button>
              </div>

              {/* Publish/Unpublish toggle */}
              <div className="pt-2 border-t border-rule mt-4">
                {status === 'PUBLISHED' ? (
                  <button
                    onClick={async () => {
                      if (confirm('Artikel akan disembunyikan dari portal publik. Lanjutkan?')) {
                        setStatus('draft');
                        await handleSave(false);
                        showToast('Artikel ditarik kembali ke Draft');
                      }
                    }}
                    disabled={isSaving || isUploading}
                    className="w-full border border-amber-600 text-amber-700 hover:bg-amber-50 py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors"
                  >
                    Tarik ke Draft
                  </button>
                ) : (
                  <button
                    onClick={() => handleSave(true)}
                    disabled={isSaving || isUploading || !title || !content}
                    className="w-full bg-green-700 hover:bg-green-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors shadow-sm"
                  >
                    Publikasikan Sekarang
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Kategori & Tag */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">Organisasi</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Kategori Utama</label>
                <select 
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  <option value="">Pilih Kategori</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Penulis</label>
                <select 
                  value={authorId}
                  onChange={(e) => setAuthorId(e.target.value)}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  <option value="">Pilih Penulis</option>
                  {authors.map(author => (
                    <option key={author.id} value={author.id}>{author.displayName}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Featured Image */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">Gambar Utama</h3>
            
            {uploadError && (
              <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                {uploadError}
              </div>
            )}
            
            {featuredImage ? (
              <div className="space-y-3">
                <div className="relative w-full aspect-[4/3] bg-paper-dark rounded overflow-hidden group">
                  <img
                    src={featuredImage.url}
                    alt={featuredImage.alt}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                    <button
                      onClick={() => setFeaturedImage(null)}
                      className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                      title="Hapus gambar"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">
                    Alt Text (SEO)
                  </label>
                  <input
                    type="text"
                    value={featuredImage.alt}
                    onChange={(e) => setFeaturedImage({ ...featuredImage, alt: e.target.value })}
                    className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                    placeholder="Deskripsi gambar..."
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="w-full aspect-[4/3] bg-paper-dark border-2 border-dashed border-rule rounded flex flex-col items-center justify-center text-ink-muted hover:text-ink hover:border-ink transition-colors disabled:opacity-50"
                >
                  {isUploading ? (
                    <Loader2 size={24} className="animate-spin mb-2" />
                  ) : (
                    <>
                      <Upload size={24} className="mb-2" />
                      <span className="text-xs font-mono uppercase">Upload Gambar</span>
                    </>
                  )}
                </button>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
          
          {/* SEO Metadata */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5 opacity-75 hover:opacity-100 transition-opacity">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">SEO Metadata</h3>
            <div className="text-[10px] text-ink-muted space-y-1">
              <p><strong>Meta Title:</strong> {title || 'Otomatis'}</p>
              <p><strong>Meta Description:</strong> {excerpt || 'Otomatis'}</p>
            </div>
            <button className="w-full border border-rule py-2 rounded text-[10px] font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors text-ink mt-3">
              Config SEO Manual
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
