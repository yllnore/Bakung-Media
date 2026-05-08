'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { X, Upload, ImageIcon, Check, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import DOMPurify from 'isomorphic-dompurify';
import RichTextEditor from '@/components/admin/RichTextEditor';
import {
  getArticleForEdit, getAdminCategories, getAdminUsers,
  uploadMediaToSupabase, updateArticle, getAdminMedia,
  type ArticleStatusValue, type AdminCategory,
} from '@/lib/supabase/admin-api';
import MediaPickerModal from '@/components/admin/MediaPickerModal';

const VALID_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 5;

const timeToSeconds = (t: string): number => {
  if (!t) return 0;
  const parts = t.trim().split(':').map(v => parseInt(v, 10));
  if (parts.length === 3) return (parts[0]||0)*3600+(parts[1]||0)*60+(parts[2]||0);
  if (parts.length === 2) return (parts[0]||0)*60+(parts[1]||0);
  return parts[0]||0;
};

const secondsToTime = (s: number): string => {
  if (!s || isNaN(s)) return '';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
};

export default function EditArticlePage() {
  const params = useParams();
  const router = useRouter();
  const articleId = params.id as string;
  const DRAFT_KEY = `bakung_draft_edit_${articleId}`;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialDataLoaded = useRef(false);

  // Load state
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [originalSlug, setOriginalSlug] = useState('');
  const [updatedAt, setUpdatedAt] = useState<string>('');

  // Form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [activeTab, setActiveTab] = useState<'editor'|'preview'>('editor');
  const [categoryId, setCategoryId] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [status, setStatus] = useState<ArticleStatusValue>('draft');
  const [scheduledAt, setScheduledAt] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoStartTime, setVideoStartTime] = useState('');
  const [featuredImage, setFeaturedImage] = useState<{id:string;url:string;alt:string}|null>(null);

  // Data
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [authors, setAuthors] = useState<{id:string;displayName:string;email:string}[]>([]);

  // UI
  const [isUploading, setIsUploading] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string|null>(null);
  const [isSaving, setIsSaving] = useState(false);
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

  // Load article + support data
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setFetchError(null);

    Promise.all([
      getArticleForEdit(articleId),
      getAdminCategories(),
      getAdminUsers(),
    ]).then(([article, cats, users]) => {
      if (!mounted) return;
      setCategories(cats);
      setAuthors(users);
      if (!article) { setFetchError('Artikel tidak ditemukan atau sudah dihapus.'); return; }

      setTitle(article.title);
      setContent(article.content);
      setExcerpt(article.excerpt);
      setOriginalSlug(article.slug);
      setCategoryId(article.categoryId);
      setAuthorId(article.authorId);
      setStatus(article.status as ArticleStatusValue);
      setVideoUrl(article.videoUrl || '');
      setVideoStartTime(article.videoStartTime ? secondsToTime(article.videoStartTime) : '');
      if (article.publishedAt && article.status === 'scheduled') {
        setScheduledAt(new Date(article.publishedAt).toISOString().slice(0, 16));
      }
      if (article.expiresAt) setExpiresAt(new Date(article.expiresAt).toISOString().slice(0, 16));
      setFeaturedImage(article.featuredImage ? { id: article.featuredImage.id, url: article.featuredImage.url, alt: article.featuredImage.alt } : null);
      setUpdatedAt(new Date().toISOString());
    }).catch(err => {
      if (mounted) setFetchError(err.message || 'Gagal memuat artikel.');
    }).finally(() => {
      if (mounted) setLoading(false);
    });

    return () => { mounted = false; };
  }, [articleId]);

  // Draft recovery check (after load)
  useEffect(() => {
    if (!loading && !fetchError) {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        try {
          const p = JSON.parse(saved);
          if (p.title || p.content) { setDraftData(p); setHasDraft(true); }
          else localStorage.removeItem(DRAFT_KEY);
        } catch { localStorage.removeItem(DRAFT_KEY); }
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
    if (draftData.authorId !== undefined) setAuthorId(draftData.authorId);
    setHasDraft(false); setDraftData(null);
    showToast('Draft lokal berhasil dipulihkan');
  };

  const discardDraft = () => { localStorage.removeItem(DRAFT_KEY); setHasDraft(false); setDraftData(null); };

  // Autosave
  useEffect(() => {
    if (loading || fetchError || hasDraft || isSuccessSave) return;
    if (!initialDataLoaded.current) { initialDataLoaded.current = true; return; }
    setIsFormDirty(true);
    setDraftStatus('Menyimpan draft...');
    const t = setTimeout(() => {
      if (title || content) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, content, excerpt, categoryId, status, scheduledAt, expiresAt, videoUrl, videoStartTime, authorId }));
        setDraftStatus('Draft tersimpan');
        setTimeout(() => setDraftStatus(''), 2000);
      } else { setDraftStatus(''); }
    }, 1500);
    return () => clearTimeout(t);
  }, [title, content, excerpt, categoryId, status, scheduledAt, expiresAt, videoUrl, videoStartTime, authorId, hasDraft, isSuccessSave, loading, fetchError, DRAFT_KEY]);

  // Unsaved guard
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (isFormDirty && !isSuccessSave) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [isFormDirty, isSuccessSave]);

  // Image upload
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
      setFeaturedImage({ id: result.id, url: result.url, alt: result.altText });
      showToast('Gambar berhasil diunggah');
    } catch (err: any) {
      console.error('[EditArticle] Upload failed:', err);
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

  const handleSave = async (publishNow = false) => {
    if (!title) { showToast('Judul artikel wajib diisi', 'error'); return; }
    setIsSaving(true);
    const finalStatus: ArticleStatusValue = publishNow ? 'published' : status;
    const { error } = await updateArticle(articleId, {
      title, content, excerpt: excerpt || undefined,
      status: finalStatus,
      categoryId: categoryId || undefined,
      authorId: authorId || undefined,
      featuredImageId: featuredImage?.id ?? null,
      scheduledAt: status === 'scheduled' ? scheduledAt : undefined,
      expiresAt: expiresAt || null,
      videoUrl: videoUrl || null,
      videoStartTime: videoStartTime ? timeToSeconds(videoStartTime) : null,
    });
    setIsSaving(false);
    if (error) { showToast(error, 'error'); return; }
    setIsSuccessSave(true);
    localStorage.removeItem(DRAFT_KEY);
    setUpdatedAt(new Date().toISOString());
    if (publishNow) setStatus('published');
    showToast(publishNow ? 'Artikel dipublikasikan!' : 'Artikel berhasil diperbarui!');
    setTimeout(() => setIsSuccessSave(false), 3000);
  };

  if (loading) return (
    <div className="py-20 text-center flex flex-col items-center justify-center">
      <Loader2 className="animate-spin text-accent mb-4" size={40} />
      <p className="text-ink-muted font-mono tracking-widest uppercase text-xs">Memuat artikel...</p>
    </div>
  );

  if (fetchError) return (
    <div className="py-8">
      <Link href="/admin/artikel" className="text-ink-muted hover:text-ink transition-colors mb-4 inline-flex items-center gap-1 text-sm"><ArrowLeft size={16} /> Kembali ke daftar</Link>
      <div className="bg-white rounded-lg border border-rule p-12 text-center flex flex-col items-center">
        <AlertCircle size={48} className="text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-ink mb-2">Artikel Tidak Ditemukan</h2>
        <p className="text-ink-muted mb-6">{fetchError}</p>
        <Link href="/admin/artikel" className="bg-ink text-white px-6 py-2 rounded font-mono text-sm uppercase tracking-widest">Lihat Semua Artikel</Link>
      </div>
    </div>
  );

  return (
    <div className="py-2 h-[calc(100vh-8rem)] flex flex-col">
      {hasDraft && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-lg max-w-md w-full shadow-xl">
            <h3 className="font-display font-bold text-lg text-ink mb-2">Draft Lokal Tersimpan</h3>
            <p className="text-sm text-ink-soft mb-6">Ada perubahan lokal yang belum disimpan ke server. Ingin memulihkan?</p>
            <div className="flex gap-3 justify-end">
              <button onClick={discardDraft} className="px-4 py-2 border border-rule text-ink-soft rounded text-sm font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors">Buang</button>
              <button onClick={loadDraft} className="px-4 py-2 bg-ink text-white rounded text-sm font-mono uppercase tracking-widest hover:bg-ink-soft transition-colors">Pulihkan</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 ${toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-600 text-white'}`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      <div className="flex justify-between items-center mb-6 shrink-0">
        <div className="flex items-center space-x-4">
          <Link href="/admin/artikel" className="text-ink-muted hover:text-ink transition-colors"><ArrowLeft size={20} /></Link>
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
            <span>Diperbarui: {new Date(updatedAt || Date.now()).toLocaleTimeString('id-ID')}</span>
          )}
          <span className={`px-2 py-1 bg-paper-dark rounded text-[10px] font-bold uppercase tracking-widest ${status === 'published' ? 'text-green-700' : status === 'pending_review' ? 'text-amber-700' : 'text-ink'}`}>
            {status.replace(/_/g, ' ')}
          </span>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Editor */}
        <div className="flex-1 flex flex-col bg-white rounded-lg border border-rule shadow-sm overflow-hidden min-w-[500px]">
          <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Judul Artikel..." className="w-full text-4xl font-display font-black text-ink placeholder-ink-muted/50 border-none outline-none mb-4" />
            <div className="flex items-center space-x-2 text-sm font-mono text-ink-muted mb-8">
              <span className="shrink-0 text-accent/70">URL SLUG:</span>
              <span className="truncate border-b border-dashed border-rule pb-1">{originalSlug}</span>
            </div>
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
              <RichTextEditor content={content} onChange={setContent} />
            ) : (
              <div className="prose prose-lg max-w-none text-ink font-serif prose-headings:font-display prose-headings:font-bold prose-a:text-accent"
                dangerouslySetInnerHTML={{ __html: content ? DOMPurify.sanitize(content) : '<p class="text-ink-muted italic">Belum ada konten.</p>' }}
              />
            )}
          </div>
        </div>

        {/* Sidebar */}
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
                  <option value="archived">Archived</option>
                </select>
              </div>
              {status === 'scheduled' && (
                <div>
                  <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Jadwal Tayang</label>
                  <input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" />
                </div>
              )}
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Tanggal Kadaluarsa</label>
                <input type="datetime-local" value={expiresAt} onChange={e => setExpiresAt(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Ringkasan</label>
                <textarea value={excerpt} onChange={e => setExcerpt(e.target.value)} rows={3} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent resize-none" placeholder="Ringkasan singkat..." />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">URL Video</label>
                <input type="text" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" placeholder="https://youtube.com/watch?v=..." />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Waktu Mulai</label>
                <input type="text" value={videoStartTime} onChange={e => setVideoStartTime(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" placeholder="13:29 atau 1:05:00" />
              </div>
              <div className="pt-4 flex gap-2">
                <button onClick={() => window.open(`/${originalSlug}`, '_blank')} className="flex-1 border border-ink text-ink hover:bg-paper-warm py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors">Lihat Live</button>
                <button onClick={() => handleSave(false)} disabled={isSaving || isUploading} className="flex-1 bg-ink text-white hover:bg-ink-soft py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2">
                  {isSaving ? <Loader2 size={12} className="animate-spin" /> : 'Simpan'}
                </button>
              </div>
              <div className="pt-2 border-t border-rule mt-2">
                {status === 'published' ? (
                  <button onClick={async () => { if (confirm('Artikel akan ditarik ke draft. Lanjutkan?')) { setStatus('draft'); await handleSave(false); showToast('Artikel ditarik ke Draft'); } }} disabled={isSaving} className="w-full border border-amber-600 text-amber-700 hover:bg-amber-50 py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors">
                    Tarik ke Draft
                  </button>
                ) : (
                  <button onClick={() => handleSave(true)} disabled={isSaving || isUploading || !title || !content} className="w-full bg-green-700 hover:bg-green-800 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors shadow-sm">
                    Publikasikan Sekarang
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Organisasi */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">Organisasi</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Kategori</label>
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent">
                  <option value="">Pilih Kategori</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Penulis</label>
                <select value={authorId} onChange={e => setAuthorId(e.target.value)} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent">
                  <option value="">Pilih Penulis</option>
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
                    <button onClick={() => setFeaturedImage(null)} className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors" title="Hapus gambar"><X size={16} /></button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Alt Text (SEO)</label>
                  <input type="text" value={featuredImage.alt} onChange={e => setFeaturedImage({...featuredImage, alt: e.target.value})} className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent" placeholder="Deskripsi gambar..." />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="w-full aspect-[4/3] bg-paper-dark border-2 border-dashed border-rule rounded flex flex-col items-center justify-center text-ink-muted hover:text-ink hover:border-ink transition-colors disabled:opacity-50">
                  {isUploading ? <Loader2 size={24} className="animate-spin mb-2" /> : <><Upload size={24} className="mb-2" /><span className="text-xs font-mono uppercase">Upload Gambar</span></>}
                </button>
                <button onClick={handleSelectFromMedia} disabled={isUploading} className="w-full border border-rule py-2 rounded text-xs font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors text-ink-soft flex items-center justify-center gap-2">
                  <ImageIcon size={14} /> Pilih dari Media Library
                </button>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/jpg,image/png,image/webp" className="hidden" onChange={handleFileChange} />
          </div>

          {/* SEO Info */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5 opacity-75 hover:opacity-100 transition-opacity">
            <h3 className="font-display font-bold text-ink mb-3 border-b border-rule pb-2">SEO Metadata</h3>
            <div className="text-[10px] text-ink-muted space-y-1">
              <p><strong>Meta Title:</strong> {title || 'Otomatis'}</p>
              <p><strong>Meta Description:</strong> {excerpt || 'Otomatis'}</p>
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(m) => {
          setFeaturedImage({ id: m.id, url: m.url, alt: m.altText || title || m.filename });
          setIsMediaPickerOpen(false);
          showToast('Gambar dipilih');
        }}
        selectedId={featuredImage?.id}
      />
    </div>
  );
}
