'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { X, Upload, ImageIcon, Check, Loader2, AlertCircle } from 'lucide-react';
import DOMPurify from 'isomorphic-dompurify';
import { useAdminAuth } from '../../layout';
import RichTextEditor from '@/components/admin/RichTextEditor';
import {
  getAdminCategories, getAdminUsers, getAdminMedia,
  uploadMediaToSupabase, createArticle, generateSlug,
  type ArticleStatusValue, type AdminCategory,
} from '@/lib/supabase/admin-api';
import MediaPickerModal from '@/components/admin/MediaPickerModal';

const VALID_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 5;
const DRAFT_KEY = 'bakung_draft_new';

const timeToSeconds = (t: string): number => {
  if (!t) return 0;
  const parts = t.trim().split(':').map(v => parseInt(v, 10));
  if (parts.length === 3) return (parts[0]||0)*3600+(parts[1]||0)*60+(parts[2]||0);
  if (parts.length === 2) return (parts[0]||0)*60+(parts[1]||0);
  return parts[0]||0;
};

export default function ArticleEditor() {
  const router = useRouter();
  const { user: currentUser } = useAdminAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isInitialMount = useRef(true);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [slug, setSlug] = useState('');
  const [activeTab, setActiveTab] = useState<'editor'|'preview'>('editor');
  const [status, setStatus] = useState<ArticleStatusValue>('draft');
  const [scheduledAt, setScheduledAt] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoStartTime, setVideoStartTime] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [featuredImageId, setFeaturedImageId] = useState<string|null>(null);
  const [featuredImage, setFeaturedImage] = useState<{url:string;alt:string}|null>(null);

  // Data
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [authors, setAuthors] = useState<{id:string;displayName:string;email:string}[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // UI state
  const [isUploading, setIsUploading] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string|null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string|null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string,string>>({});
  const [draftStatus, setDraftStatus] = useState('');
  const [hasDraft, setHasDraft] = useState(false);
  const [draftData, setDraftData] = useState<any>(null);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [isSuccessSave, setIsSuccessSave] = useState(false);
  const [toast, setToast] = useState<{message:string;type:'success'|'error'}|null>(null);

  const showToast = (message: string, type: 'success'|'error' = 'success') => {
    setToast({message, type});
    setTimeout(() => setToast(null), 3500);
  };

  // Load categories + authors
  useEffect(() => {
    let mounted = true;
    setLoadingData(true);
    
    Promise.all([getAdminCategories(), getAdminUsers()])
      .then(([cats, users]) => {
        if (!mounted) return;
        setCategories(cats);
        setAuthors(users);
        if (currentUser) setAuthorId(currentUser.id);
      })
      .catch(err => {
        console.error('[ArticleEditor] Initial load error:', err);
        showToast('Gagal memuat data pendukung.', 'error');
      })
      .finally(() => {
        if (mounted) setLoadingData(false);
      });
      
    return () => { mounted = false; };
  }, [currentUser]);

  // Draft recovery
  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (p.title || p.content) { setDraftData(p); setHasDraft(true); }
        else localStorage.removeItem(DRAFT_KEY);
      } catch { localStorage.removeItem(DRAFT_KEY); }
    }
  }, []);

  const loadDraft = () => {
    if (!draftData) return;
    if (draftData.title) setTitle(draftData.title);
    if (draftData.content) setContent(draftData.content);
    if (draftData.excerpt) setExcerpt(draftData.excerpt);
    if (draftData.slug) setSlug(draftData.slug);
    if (draftData.categoryId) setCategoryId(draftData.categoryId);
    if (draftData.status) setStatus(draftData.status);
    if (draftData.scheduledAt) setScheduledAt(draftData.scheduledAt);
    if (draftData.expiresAt) setExpiresAt(draftData.expiresAt);
    if (draftData.videoUrl) setVideoUrl(draftData.videoUrl);
    if (draftData.videoStartTime) setVideoStartTime(draftData.videoStartTime);
    if (draftData.authorId) setAuthorId(draftData.authorId);
    if (draftData.featuredImageId) { setFeaturedImageId(draftData.featuredImageId); setFeaturedImage(draftData.featuredImage||null); }
    setHasDraft(false); setDraftData(null);
    showToast('Draft berhasil dipulihkan');
  };

  const discardDraft = () => { localStorage.removeItem(DRAFT_KEY); setHasDraft(false); setDraftData(null); };

  // Auto-generate slug
  useEffect(() => { setSlug(title ? generateSlug(title) : ''); }, [title]);

  // Autosave to localStorage
  useEffect(() => {
    if (isInitialMount.current) { isInitialMount.current = false; return; }
    if (hasDraft || isSuccessSave) return;
    if (title || content) setIsFormDirty(true);
    setDraftStatus('Menyimpan draft...');
    const t = setTimeout(() => {
      if (title || content) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, content, excerpt, slug, categoryId, status, scheduledAt, expiresAt, videoUrl, videoStartTime, authorId, featuredImageId, featuredImage }));
        setDraftStatus('Draft tersimpan');
        setTimeout(() => setDraftStatus(''), 2000);
      } else { setDraftStatus(''); }
    }, 1500);
    return () => clearTimeout(t);
  }, [title, content, excerpt, slug, categoryId, status, scheduledAt, expiresAt, videoUrl, videoStartTime, authorId, featuredImageId, featuredImage, hasDraft, isSuccessSave]);

  // Unsaved changes guard
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => { if (isFormDirty && !isSuccessSave) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isFormDirty, isSuccessSave]);

  // File upload via Supabase Storage
  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!VALID_IMAGE_TYPES.includes(file.type)) { setUploadError('Format tidak didukung. Gunakan JPG, PNG, atau WebP.'); return; }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) { setUploadError(`Ukuran file terlalu besar. Maksimal ${MAX_FILE_SIZE_MB}MB.`); return; }
    
    setIsUploading(true);
    try {
      const result = await uploadMediaToSupabase(file, title || file.name);
      if ('error' in result) { 
        setUploadError(result.error); 
        showToast(result.error, 'error'); 
        return; 
      }
      setFeaturedImageId(result.id);
      setFeaturedImage({ url: result.url, alt: result.altText });
      showToast('Gambar berhasil diunggah');
    } catch (err: any) {
      console.error('[ArticleEditor] Upload failed:', err);
      const msg = err.message || 'Gagal mengunggah gambar.';
      setUploadError(msg);
      showToast(msg, 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [title]);

  const handleSelectFromMedia = () => {
    setIsMediaPickerOpen(true);
  };

  const handleRemoveImage = useCallback(() => {
    setFeaturedImageId(null); setFeaturedImage(null); setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  const validateForm = (): boolean => {
    const errors: Record<string,string> = {};
    if (!title.trim()) errors.title = 'Judul artikel wajib diisi';
    if (!content.trim()) errors.content = 'Konten artikel wajib diisi';
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (publishNow = false) => {
    if (!validateForm()) { showToast('Mohon lengkapi form yang wajib diisi', 'error'); return; }
    setIsSaving(true); setSaveError(null);

    const finalStatus: ArticleStatusValue = publishNow ? 'published' : status;
    const result = await createArticle({
      title, slug: slug || generateSlug(title), content,
      excerpt: excerpt || undefined,
      status: finalStatus,
      categoryId: categoryId || undefined,
      authorId: authorId || currentUser?.id || undefined,
      featuredImageId: featuredImageId || undefined,
      scheduledAt: status === 'scheduled' ? scheduledAt : undefined,
      expiresAt: expiresAt || undefined,
      videoUrl: videoUrl || undefined,
      videoStartTime: videoStartTime ? timeToSeconds(videoStartTime) : undefined,
    });

    setIsSaving(false);
    if ('error' in result) { setSaveError(result.error); showToast(result.error, 'error'); return; }

    setIsSuccessSave(true);
    localStorage.removeItem(DRAFT_KEY);
    showToast(publishNow ? 'Artikel berhasil dipublikasikan!' : 'Artikel berhasil disimpan!');
    setTimeout(() => router.push(`/admin/artikel/${result.id}`), 500);
  };

  return (
    <div className="py-2 h-[calc(100vh-8rem)] flex flex-col">
      {/* Draft Recovery Modal */}
      {hasDraft && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-lg max-w-md w-full shadow-xl">
            <h3 className="font-display font-bold text-lg text-ink mb-2">Draft Tersimpan Ditemukan</h3>
            <p className="text-sm text-ink-soft mb-6">Anda memiliki draft yang belum disimpan ke server. Lanjutkan atau buang?</p>
            <div className="flex gap-3 justify-end">
              <button onClick={discardDraft} className="px-4 py-2 border border-rule text-ink-soft rounded text-sm font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors">Buang Draft</button>
              <button onClick={loadDraft} className="px-4 py-2 bg-ink text-white rounded text-sm font-mono uppercase tracking-widest hover:bg-ink-soft transition-colors">Lanjutkan Draft</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 ${toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-600 text-white'}`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6 shrink-0">
        <div className="flex items-center space-x-4">
          <Link href="/admin/artikel" className="text-ink-muted hover:text-ink transition-colors">&larr; Kembali</Link>
          <h1 className="text-2xl font-display font-bold text-ink">Tulis Artikel Baru</h1>
        </div>
        <div className="flex items-center space-x-3 text-sm font-mono text-ink-muted">
          {draftStatus && <span className="text-accent text-xs italic">{draftStatus}</span>}
          {loadingData ? <Loader2 size={14} className="animate-spin" /> : <span>Siap</span>}
          <span className={`px-2 py-1 rounded text-xs uppercase tracking-widest ${status === 'published' ? 'bg-green-100 text-green-800' : status === 'pending_review' ? 'bg-amber-100 text-amber-800' : 'bg-gray-200 text-gray-700'}`}>
            {status.replace(/_/g, ' ')}
          </span>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Left Panel: Editor */}
        <div className="flex-1 flex flex-col bg-white rounded-lg border border-rule shadow-sm overflow-hidden min-w-[500px]">
          <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
            <input
              type="text" value={title} onChange={e => setTitle(e.target.value)}
              placeholder="Judul Artikel..."
              className={`w-full text-4xl font-display font-black text-ink placeholder-ink-muted/50 border-none outline-none mb-4 ${validationErrors.title ? 'border-b-2 border-red-500' : ''}`}
            />
            {validationErrors.title && <p className="text-xs text-red-600 mb-4">{validationErrors.title}</p>}
            <div className="flex items-center space-x-2 text-sm font-mono text-ink-muted mb-8">
              <span>bakungmedia.id/kategori/</span>
              <input type="text" value={slug} onChange={e => setSlug(e.target.value)} placeholder="slug-otomatis" className="border-b border-dashed border-rule outline-none text-ink w-64 bg-transparent focus:border-accent transition-colors" />
            </div>

            {/* Editor/Preview toggle */}
            <div className="sticky top-0 -mx-8 px-8 py-2 bg-white border-b border-rule flex items-center justify-between mb-6 z-10">
              <div className="flex items-center space-x-1 p-1 bg-paper-warm rounded-lg border border-rule">
                {(['editor','preview'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-1.5 text-xs font-mono uppercase tracking-widest rounded-md transition-all ${activeTab === tab ? 'bg-white text-ink shadow-sm' : 'text-ink-muted hover:text-ink'}`}>
                    {tab === 'editor' ? 'Editor' : 'Preview'}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'editor' ? (
              <div className={validationErrors.content ? 'border-2 border-red-500 rounded' : ''}>
                <RichTextEditor content={content} onChange={setContent} />
              </div>
            ) : (
              <div className="prose prose-lg max-w-none text-ink font-serif prose-headings:font-display prose-headings:font-bold prose-a:text-accent"
                dangerouslySetInnerHTML={{ __html: content ? DOMPurify.sanitize(content) : '<p class="text-ink-muted italic">Belum ada konten untuk dipratinjau.</p>' }}
              />
            )}
            {validationErrors.content && <p className="text-xs text-red-600 mt-2">{validationErrors.content}</p>}
          </div>
        </div>

        {/* Right Panel: Metadata */}
        <div className="w-80 flex-shrink-0 flex flex-col gap-6 overflow-y-auto custom-scrollbar pb-6 pr-2">
          {/* Publikasi */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">Publikasi</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value as ArticleStatusValue)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent">
                  <option value="draft">Draft</option>
                  <option value="pending_review">Pending Review</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
              {status === 'scheduled' && (
                <div>
                  <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Jadwal Tayang</label>
                  <input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" />
                </div>
              )}
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Tanggal Kadaluarsa (Opsional)</label>
                <input type="datetime-local" value={expiresAt} onChange={e => setExpiresAt(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Ringkasan (Excerpt)</label>
                <textarea value={excerpt} onChange={e => setExcerpt(e.target.value)} rows={3} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent resize-none" placeholder="Ringkasan singkat artikel..." />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">URL Video (YouTube)</label>
                <input type="text" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" placeholder="https://youtube.com/watch?v=..." />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Waktu Mulai</label>
                <input type="text" value={videoStartTime} onChange={e => setVideoStartTime(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" placeholder="13:29 atau 1:05:00" />
              </div>
              {saveError && <div className="p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">{saveError}</div>}
              <div className="pt-4 flex gap-2">
                <button onClick={() => handleSave(false)} disabled={isSaving || isUploading} className="flex-1 bg-ink text-white hover:bg-ink-soft py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  {isSaving ? <Loader2 size={12} className="animate-spin" /> : 'Simpan'}
                </button>
              </div>
              {status !== 'published' && (
                <button onClick={() => handleSave(true)} disabled={isSaving || isUploading} className="w-full bg-green-700 hover:bg-green-800 text-white py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  {isSaving ? <Loader2 size={12} className="animate-spin" /> : 'Publikasikan Sekarang'}
                </button>
              )}
            </div>
          </div>

          {/* Organisasi */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">Organisasi</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Kategori Utama</label>
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)} disabled={loadingData} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50">
                  <option value="">Pilih Kategori</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
                {categories.length === 0 && !loadingData && <p className="text-xs text-ink-muted mt-1">Belum ada kategori. Buat kategori terlebih dahulu.</p>}
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Penulis</label>
                <select value={authorId} onChange={e => setAuthorId(e.target.value)} disabled={loadingData} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50">
                  <option value="">Default (Saya)</option>
                  {authors.map(a => <option key={a.id} value={a.id}>{a.displayName}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Featured Image */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">Gambar Utama</h3>
            {uploadError && <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">{uploadError}</div>}
            {featuredImage ? (
              <div className="space-y-3">
                <div className="relative w-full aspect-[4/3] bg-paper-dark rounded overflow-hidden group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={featuredImage.url} alt={featuredImage.alt} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={handleRemoveImage} className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors" title="Hapus gambar"><X size={16} /></button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Alt Text (SEO)</label>
                  <input type="text" value={featuredImage.alt} onChange={e => setFeaturedImage({...featuredImage, alt: e.target.value})} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" placeholder="Deskripsi gambar..." />
                </div>
                <button onClick={() => fileInputRef.current?.click()} className="w-full border border-rule py-2 rounded text-xs font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors text-ink-soft">Ganti Gambar</button>
              </div>
            ) : (
              <div className="space-y-3">
                <button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="w-full aspect-[4/3] bg-paper-dark border-2 border-dashed border-rule rounded flex flex-col items-center justify-center text-ink-muted hover:text-ink hover:border-ink transition-colors disabled:opacity-50">
                  {isUploading ? <Loader2 size={24} className="animate-spin mb-2" /> : <><Upload size={24} className="mb-2" /><span className="text-xs font-mono uppercase">Upload Gambar</span></>}
                </button>
                <button onClick={handleSelectFromMedia} disabled={isUploading} className="w-full border border-rule py-2 rounded text-xs font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors text-ink-soft flex items-center justify-center gap-2 disabled:opacity-50">
                  <ImageIcon size={14} /> Pilih dari Media Library
                </button>
                <p className="text-[10px] text-ink-muted text-center">JPG, PNG, WebP. Maks {MAX_FILE_SIZE_MB}MB.</p>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={handleFileChange} />
          </div>

          {/* SEO Info */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5 opacity-75">
            <h3 className="font-display font-bold text-ink mb-3 border-b border-rule pb-2">SEO Metadata</h3>
            <div className="text-[10px] text-ink-muted space-y-1">
              <p><strong>Slug:</strong> {slug || 'Akan digenerate otomatis'}</p>
              <p><strong>Meta Title:</strong> {title || 'Akan menggunakan judul artikel'}</p>
              <p><strong>Meta Desc:</strong> {excerpt || 'Akan menggunakan excerpt'}</p>
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(m) => {
          setFeaturedImageId(m.id);
          setFeaturedImage({ url: m.url, alt: m.altText || title || m.filename });
          setIsMediaPickerOpen(false);
          showToast('Gambar dipilih');
        }}
        selectedId={featuredImageId}
      />
    </div>
  );
}
