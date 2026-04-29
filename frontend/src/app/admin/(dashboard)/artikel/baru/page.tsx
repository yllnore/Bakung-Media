'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { X, Upload, ImageIcon, Check, Loader2, AlertCircle } from 'lucide-react';
import DOMPurify from 'isomorphic-dompurify';
import { fetchApi, ApiError } from '@/lib/api';
import { useAdminAuth } from '../../layout';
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

// Valid image file types
const VALID_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_MB = 5;

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
}

interface Author {
  id: string;
  displayName: string;
  email: string;
}

type ArticleStatus = 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'SCHEDULED';

// Status display mapping
const STATUS_DISPLAY: Record<ArticleStatus, string> = {
  DRAFT: 'Draft',
  PENDING_REVIEW: 'Pending Review',
  PUBLISHED: 'Published',
  SCHEDULED: 'Scheduled',
};

export default function ArticleEditor() {
  const router = useRouter();
  const { user: currentUser } = useAdminAuth();
  
  // Article state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [slug, setSlug] = useState('');
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [status, setStatus] = useState<ArticleStatus>('DRAFT');
  const [scheduledAt, setScheduledAt] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoStartTime, setVideoStartTime] = useState(''); // String format like "13:29"
  
  // Relations state
  const [categoryId, setCategoryId] = useState<string>('');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  
  // Featured image state
  const [featuredImageId, setFeaturedImageId] = useState<string | null>(null);
  const [featuredImage, setFeaturedImage] = useState<{ url: string; alt: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Data state
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [authorId, setAuthorId] = useState<string>('');
  
  // Form state
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Autosave state
  const DRAFT_KEY = 'bakung_draft_new';
  const [draftStatus, setDraftStatus] = useState<string>('');
  const [hasDraft, setHasDraft] = useState(false);
  const [draftData, setDraftData] = useState<any>(null);
  const isInitialMount = useRef(true);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [isSuccessSave, setIsSuccessSave] = useState(false);

  // Toast notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Draft recovery check on mount
  useEffect(() => {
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
  }, []);

  const loadDraft = () => {
    if (!draftData) return;
    setTitle(draftData.title || '');
    setContent(draftData.content || '');
    setExcerpt(draftData.excerpt || '');
    if (draftData.slug) setSlug(draftData.slug);
    if (draftData.categoryId) setCategoryId(draftData.categoryId);
    if (draftData.status) setStatus(draftData.status);
    if (draftData.scheduledAt) setScheduledAt(draftData.scheduledAt);
    if (draftData.expiresAt) setExpiresAt(draftData.expiresAt);
    if (draftData.videoUrl) setVideoUrl(draftData.videoUrl);
    if (draftData.videoStartTime) setVideoStartTime(draftData.videoStartTime);
    if (draftData.selectedTagIds) setSelectedTagIds(draftData.selectedTagIds);
    if (draftData.authorId) setAuthorId(draftData.authorId);
    if (draftData.featuredImageId) {
      setFeaturedImageId(draftData.featuredImageId);
      setFeaturedImage(draftData.featuredImage || null);
    }
    setHasDraft(false);
    setDraftData(null);
    showToast('Draft berhasil dipulihkan', 'success');
  };

  const discardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
    setDraftData(null);
  };

  // Autosave effect
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    
    if (hasDraft || isSuccessSave) return;

    if (title || content) setIsFormDirty(true);

    const dataToSave = {
      title, content, excerpt, slug, categoryId, status, 
      scheduledAt, expiresAt, videoUrl, videoStartTime, 
      selectedTagIds, authorId, featuredImageId, featuredImage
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
  }, [title, content, excerpt, slug, categoryId, status, scheduledAt, expiresAt, videoUrl, videoStartTime, selectedTagIds, authorId, featuredImageId, featuredImage, hasDraft, isSuccessSave]);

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

  // Fetch categories, tags, and authors on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesRes, tagsRes, authorsRes] = await Promise.all([
          fetchApi<Category[]>('/categories'),
          fetchApi<Tag[]>('/tags'),
          fetchApi<any[]>('/users'),
        ]);
        setCategories(categoriesRes || []);
        setTags(tagsRes || []);
        
        const mappedAuthors: Author[] = (authorsRes || []).map(u => ({
          id: u.id,
          displayName: u.displayName,
          email: u.email
        }));
        setAuthors(mappedAuthors);

        // Auto-select current user as default author if available
        if (currentUser) {
          // Verify if current user is in the list, or just set it
          const isUserInList = mappedAuthors.some(a => a.id === currentUser.id);
          if (isUserInList) {
            setAuthorId(currentUser.id);
          } else {
            // Include current user in the list to allow selection
            setAuthors([{ 
              id: currentUser.id, 
              displayName: currentUser.displayName, 
              email: currentUser.email 
            }, ...mappedAuthors]);
            setAuthorId(currentUser.id);
          }
        }
      } catch (err) {
        console.error('Failed to fetch initial data:', err);
        setCategories([]);
        setTags([]);
        
        if (currentUser) {
          setAuthors([{ 
            id: currentUser.id, 
            displayName: currentUser.displayName, 
            email: currentUser.email 
          }]);
          setAuthorId(currentUser.id);
        } else {
          setAuthors([]);
        }
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, [currentUser]);

  // Generate slug from title
  useEffect(() => {
    if (title) {
      const generatedSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .substring(0, 100);
      setSlug(generatedSlug);
    } else {
      setSlug('');
    }
  }, [title]);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);

    // Validate file type
    if (!VALID_IMAGE_TYPES.includes(file.type)) {
      setUploadError('Format tidak didukung. Gunakan JPG, PNG, atau WebP.');
      return;
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setUploadError(`Ukuran file terlalu besar. Maksimal ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    // Try upload to backend, fallback to local preview
    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetchApi<{ id: string; url: string; altText?: string }>('/media/upload', {
        method: 'POST',
        data: formData,
      });
      
      setFeaturedImageId(response.id);
      setFeaturedImage({
        url: response.url,
        alt: response.altText || title || 'Article featured image',
      });
      showToast('Gambar berhasil diunggah', 'success');
    } catch (err: any) {
      console.error('Upload failed:', err);
      showToast('Gagal mengunggah gambar ke server. Silakan coba lagi.', 'error');
      // No longer falling back to local preview as it causes data loss on save
    } finally {
      setIsUploading(false);
    }
  }, [title]);

  const handleRemoveImage = useCallback(() => {
    if (featuredImage?.url && featuredImage.url.startsWith('blob:')) {
      URL.revokeObjectURL(featuredImage.url);
    }
    setFeaturedImageId(null);
    setFeaturedImage(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    showToast('Gambar dihapus', 'success');
  }, [featuredImage]);

  const handleAltChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAlt = e.target.value;
    if (featuredImage) {
      setFeaturedImage({ ...featuredImage, alt: newAlt });
    }
    if (featuredImageId) {
      try {
        await fetchApi(`/media/${featuredImageId}`, {
          method: 'PATCH',
          data: { altText: newAlt },
        });
      } catch (err) {
        console.error('Failed to update alt text:', err);
      }
    }
  }, [featuredImage, featuredImageId]);

  const handleSelectFromMedia = async () => {
    try {
      // API returns media ordered by createdAt DESC, so [0] is the most recently uploaded
      const response = await fetchApi<{ data: any[] }>('/media');
      const mediaLibrary = response.data || [];
      
      if (mediaLibrary.length > 0) {
        const latestImage = mediaLibrary[0];
        setFeaturedImageId(latestImage.id);
        setFeaturedImage({
          url: latestImage.url,
          alt: latestImage.altText || title || 'Featured image',
        });
        showToast('Gambar terbaru dipilih dari Media Library', 'success');
      } else {
        showToast('Media library masih kosong. Upload gambar terlebih dahulu.', 'error');
      }
    } catch (err) {
      showToast('Gagal mengakses media library. Pastikan sudah login.', 'error');
    }
  };

  const handleTagToggle = (tagId: string) => {
    setSelectedTagIds(prev => 
      prev.includes(tagId) 
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleTagAdd = (tagName: string) => {
    if (!tagName.trim()) return;
    // Create new tag
    // For now, just add to selected tags with a temp ID
    const tempId = `temp-${Date.now()}`;
    setSelectedTagIds(prev => [...prev, tempId]);
    setTags(prev => [...prev, { id: tempId, name: tagName, slug: tagName.toLowerCase() }]);
  };



  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!title.trim()) {
      errors.title = 'Judul artikel wajib diisi';
    }
    
    if (!content.trim()) {
      errors.content = 'Konten artikel wajib diisi';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (publishNow = false) => {
    if (!validateForm()) {
      showToast('Mohon lengkapi form yang wajib diisi', 'error');
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      const payload: any = {
        title,
        content,
        excerpt: excerpt || undefined,
        categoryId: categoryId || undefined,
        authorId: authorId || undefined,
        tagIds: selectedTagIds.length > 0 ? selectedTagIds : undefined,
        featuredImageId: featuredImageId || undefined,
        status: publishNow ? 'published' : (status.toLowerCase() as any),
        videoUrl: videoUrl || undefined,
        videoStartTime: videoStartTime ? timeToSeconds(videoStartTime) : undefined,
      };

      if (scheduledAt && status === 'SCHEDULED') {
        payload.publishedAt = scheduledAt;
      }

      if (expiresAt) {
        payload.expiresAt = expiresAt;
      }

      const response = await fetchApi<{ id: string; slug: string }>('/articles', {
        method: 'POST',
        data: payload,
      });

      setIsSuccessSave(true);
      localStorage.removeItem(DRAFT_KEY);
      showToast(publishNow ? 'Artikel berhasil dipublikasikan!' : 'Artikel berhasil disimpan!', 'success');
      
      // Redirect to edit page
      setTimeout(() => {
        router.push(`/admin/artikel/${response.id}`);
      }, 500);
    } catch (err: any) {
      console.error('Save article error:', err);
      let errorMsg = 'Gagal menyimpan artikel. Silakan coba lagi.';
      
      if (err instanceof ApiError) {
        errorMsg = err.message;
      } else if (err instanceof Error) {
        errorMsg = `Kesalahan: ${err.message}`;
        if (err.message === 'Failed to fetch') {
          errorMsg = 'Koneksi ke server gagal. Pastikan backend sudah menyala.';
        }
      }
      
      setSaveError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreview = () => {
    if (!title) {
      showToast('Judul artikel diperlukan untuk preview', 'error');
      return;
    }
    // Open preview in new tab with current data
    const previewData = encodeURIComponent(JSON.stringify({
      title,
      content,
      excerpt,
      featuredImage: featuredImage?.url,
      category: categories.find(c => c.id === categoryId)?.name,
    }));
    window.open(`/admin/artikel/preview?data=${previewData}`, '_blank');
  };

  return (
    <div className="py-2 h-[calc(100vh-8rem)] flex flex-col">
      {/* Draft Recovery Modal */}
      {hasDraft && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-lg max-w-md w-full shadow-xl">
            <h3 className="font-display font-bold text-lg text-ink mb-2">Draft Tersimpan Ditemukan</h3>
            <p className="text-sm text-ink-soft mb-6">Anda memiliki draft artikel baru yang belum disimpan ke server. Apakah Anda ingin melanjutkan draft tersebut atau membuangnya?</p>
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
            &larr; Kembali
          </Link>
          <h1 className="text-2xl font-display font-bold text-ink">Tulis Artikel Baru</h1>
        </div>
        <div className="flex items-center space-x-3 text-sm font-mono text-ink-muted">
          {draftStatus && <span className="text-accent text-xs italic">{draftStatus}</span>}
          {loadingData ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <span>Siap</span>
          )}
          <span className={`px-2 py-1 rounded text-xs uppercase tracking-widest text-ink ${
            status === 'PUBLISHED' ? 'bg-green-100 text-green-800' :
            status === 'PENDING_REVIEW' ? 'bg-amber-100 text-amber-800' :
            'bg-gray-200 text-gray-700'
          }`}>
            {STATUS_DISPLAY[status]}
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
              className={`w-full text-4xl font-display font-black text-ink placeholder-ink-muted/50 border-none outline-none mb-4 ${
                validationErrors.title ? 'border-b-2 border-red-500' : ''
              }`}
            />
            {validationErrors.title && (
              <p className="text-xs text-red-600 mb-4">{validationErrors.title}</p>
            )}
            <div className="flex items-center space-x-2 text-sm font-mono text-ink-muted mb-8">
              <span>bakungmedia.id/kategori/</span>
              <input 
                type="text" 
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="slug-artikel-otomatis" 
                className="border-b border-dashed border-rule outline-none text-ink w-64 bg-transparent focus:border-accent transition-colors"
              />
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
              <div className={validationErrors.content ? 'border-2 border-red-500 rounded' : ''}>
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
            {validationErrors.content && (
              <p className="text-xs text-red-600 mt-2">{validationErrors.content}</p>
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
                  onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PENDING_REVIEW">Pending Review</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="SCHEDULED">Scheduled</option>
                </select>
              </div>
              {status === 'SCHEDULED' && (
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
              {saveError && (
                <div className="p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                  {saveError}
                </div>
              )}
              <div className="pt-4 flex gap-2">
                <button 
                  onClick={handlePreview}
                  disabled={isSaving}
                  className="flex-1 border border-ink text-ink hover:bg-paper-warm py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  Preview
                </button>
                <button 
                  onClick={() => handleSave(false)}
                  disabled={isSaving || isUploading}
                  className="flex-1 bg-ink text-white hover:bg-ink-soft py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSaving ? <Loader2 size={12} className="animate-spin" /> : 'Simpan'}
                </button>
              </div>
              {status !== 'PUBLISHED' && (
                <button 
                  onClick={() => handleSave(true)}
                  disabled={isSaving || isUploading}
                  className="w-full bg-green-700 hover:bg-green-800 text-white py-2 rounded text-xs font-mono uppercase tracking-widest transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSaving ? <Loader2 size={12} className="animate-spin" /> : 'Publikasikan Sekarang'}
                </button>
              )}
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
                  disabled={loadingData}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50"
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
                  disabled={loadingData}
                  className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-50"
                >
                  <option value="">Default (Saya)</option>
                  {authors.map(author => (
                    <option key={author.id} value={author.id}>{author.displayName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Tags</label>
                <div className="flex gap-2 mb-2">
                  <input 
                    type="text" 
                    placeholder="Tambah tag..." 
                    className="flex-1 border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleTagAdd((e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = '';
                      }
                    }}
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {tags.filter(tag => selectedTagIds.includes(tag.id)).map(tag => (
                    <span key={tag.id} className="bg-tag-bg text-tag-text text-[10px] uppercase font-mono px-2 py-1 rounded flex items-center">
                      {tag.name} <button onClick={() => handleTagToggle(tag.id)} className="ml-1 text-ink-muted hover:text-red-500">&times;</button>
                    </span>
                  ))}
                </div>
                {tags.length > 0 && selectedTagIds.length < tags.length && (
                  <div className="mt-2">
                    <p className="text-[10px] text-ink-muted mb-1">Pilih tag yang ada:</p>
                    <div className="flex flex-wrap gap-1">
                      {tags.filter(tag => !selectedTagIds.includes(tag.id)).slice(0, 5).map(tag => (
                        <button 
                          key={tag.id} 
                          onClick={() => handleTagToggle(tag.id)}
                          className="text-[10px] bg-paper-warm text-ink-soft px-2 py-1 rounded hover:bg-paper-dark hover:text-ink transition-colors"
                        >
                          + {tag.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Featured Image */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">Gambar Utama</h3>
            
            {/* Error message */}
            {uploadError && (
              <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                {uploadError}
              </div>
            )}
            
            {featuredImage ? (
              <div className="space-y-3">
                {/* Image Preview */}
                <div className="relative w-full aspect-[4/3] bg-paper-dark rounded overflow-hidden group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featuredImage.url}
                    alt={featuredImage.alt}
                    className="w-full h-full object-cover"
                  />
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                    <button
                      onClick={handleRemoveImage}
                      className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                      title="Hapus gambar"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
                
                {/* Alt text input */}
                <div>
                  <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">
                    Alt Text (SEO)
                  </label>
                  <input
                    type="text"
                    value={featuredImage.alt}
                    onChange={handleAltChange}
                    className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
                    placeholder="Deskripsi gambar..."
                  />
                </div>
                
                {/* Replace button */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border border-rule py-2 rounded text-xs font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors text-ink-soft"
                >
                  Ganti Gambar
                </button>
              </div>
            ) : (
              /* Upload Area */
              <div className="space-y-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="w-full aspect-[4/3] bg-paper-dark border-2 border-dashed border-rule rounded flex flex-col items-center justify-center text-ink-muted hover:text-ink hover:border-ink transition-colors disabled:opacity-50"
                >
                  {isUploading ? (
                    <span className="text-xs font-mono">Mengunggah...</span>
                  ) : (
                    <>
                      <Upload size={24} className="mb-2" />
                      <span className="text-xs font-mono uppercase">Upload Gambar</span>
                    </>
                  )}
                </button>
                
                {/* Select from Media Library */}
                <button
                  onClick={handleSelectFromMedia}
                  disabled={isUploading}
                  className="w-full border border-rule py-2 rounded text-xs font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors text-ink-soft flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ImageIcon size={14} />
                  Pilih dari Media Library
                </button>
                
                {/* Helper text */}
                <p className="text-[10px] text-ink-muted text-center">
                  JPG, PNG, WebP. Maks {MAX_FILE_SIZE_MB}MB.
                </p>
              </div>
            )}
            
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
          
          {/* SEO Metadata */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-5">
            <h3 className="font-display font-bold text-ink mb-4 border-b border-rule pb-2">SEO Metadata</h3>
            <p className="text-xs text-ink-soft mb-2">Konfigurasi SEO dasar akan dibuat otomatis dari judul dan konten.</p>
            <div className="text-[10px] text-ink-muted space-y-1">
              <p><strong>Slug:</strong> {slug || 'Akan digenerate otomatis'}</p>
              <p><strong>Meta Title:</strong> {title || 'Akan menggunakan judul artikel'}</p>
              <p><strong>Meta Description:</strong> {excerpt || 'Akan menggunakan excerpt atau potongan konten'}</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
