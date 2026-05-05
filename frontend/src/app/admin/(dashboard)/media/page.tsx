'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload, Trash2, X, Check, Image as ImageIcon,
  FileText, Loader2, AlertCircle, AlertTriangle,
  Copy, RefreshCw, Search,
} from 'lucide-react';
import {
  getMediaList, uploadMediaToSupabase, deleteMedia,
  type MediaListItem,
} from '@/lib/supabase/admin-api';

const VALID_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
const MAX_FILE_SIZE_MB = 10;

export default function MediaLibraryPage() {
  const [media, setMedia] = useState<MediaListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<MediaListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [filter, setFilter] = useState<'all' | 'image' | 'document'>('all');
  const [search, setSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    const items = await getMediaList(200);
    if (items.length === 0 && !loading) {
      // Could be an RLS error — check if we got nothing due to error
    }
    setMedia(items);
    setLoading(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchMedia(); }, [fetchMedia]);

  // Filter + search
  const filtered = media.filter(m => {
    const matchType = filter === 'all' || m.type === filter;
    const matchSearch = !search.trim() || m.filename.toLowerCase().includes(search.toLowerCase()) || m.altText.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const formatSize = (bytes: number) => {
    if (!bytes) return '–';
    const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    if (fileInputRef.current) fileInputRef.current.value = '';

    setIsUploading(true);
    let successCount = 0;
    let failCount = 0;

    for (const file of files) {
      // Validate type
      if (!VALID_TYPES.includes(file.type)) {
        showToast(`"${file.name}": format tidak didukung.`, 'error');
        failCount++;
        continue;
      }
      // Validate size
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        showToast(`"${file.name}": ukuran melebihi ${MAX_FILE_SIZE_MB}MB.`, 'error');
        failCount++;
        continue;
      }

      setUploadProgress(`Mengunggah ${file.name}...`);
      const result = await uploadMediaToSupabase(file, file.name);
      if ('error' in result) {
        showToast(`Gagal: ${result.error}`, 'error');
        failCount++;
      } else {
        successCount++;
      }
    }

    setIsUploading(false);
    setUploadProgress('');
    if (successCount > 0) showToast(`${successCount} file berhasil diunggah${failCount > 0 ? `, ${failCount} gagal` : ''}`);
    fetchMedia();
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setIsDeleting(true);
    const { error: err } = await deleteMedia(deleteConfirm.id, deleteConfirm.storagePath);
    setIsDeleting(false);
    setDeleteConfirm(null);
    if (err) { showToast(`Gagal menghapus: ${err}`, 'error'); return; }
    showToast('Media berhasil dihapus.');
    setMedia(prev => prev.filter(m => m.id !== deleteConfirm.id));
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url).then(() => showToast('URL disalin ke clipboard.'));
  };

  return (
    <div className="py-2">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 ${toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-600 text-white'}`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-lg border border-rule shadow-xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-3 text-red-600">
              <AlertTriangle size={22} />
              <h3 className="font-display font-bold text-lg text-ink">Hapus Media?</h3>
            </div>
            <p className="text-sm text-ink-soft mb-2">
              File <strong className="text-ink">&ldquo;{deleteConfirm.filename}&rdquo;</strong> akan dihapus dari database dan storage secara permanen.
            </p>
            {deleteConfirm.storagePath && (
              <p className="text-xs text-ink-muted mb-5 font-mono">Path: {deleteConfirm.storagePath}</p>
            )}
            <div className="flex gap-2 justify-end">
              <button onClick={() => setDeleteConfirm(null)} disabled={isDeleting} className="px-4 py-2 border border-rule text-ink-soft rounded text-sm font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors disabled:opacity-50">
                Batal
              </button>
              <button onClick={handleDelete} disabled={isDeleting} className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded text-sm font-mono uppercase tracking-widest transition-colors flex items-center gap-2 disabled:opacity-50">
                {isDeleting && <Loader2 size={12} className="animate-spin" />}
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Media Library</h1>
          <p className="text-sm font-sans text-ink-soft mt-1">
            {loading ? 'Memuat...' : `${media.length} file tersimpan`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchMedia} disabled={loading} title="Refresh" className="p-2 border border-rule rounded hover:bg-paper-warm transition-colors text-ink-muted disabled:opacity-40">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-4 py-2 bg-ink hover:bg-ink-soft text-white rounded font-mono text-sm tracking-wide uppercase transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />}
            {isUploading ? (uploadProgress || 'Uploading...') : 'Upload'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
            onChange={handleFileChange}
          />
        </div>
      </div>

      {/* Toolbar: filter + search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex gap-2">
          {(['all', 'image', 'document'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded transition-colors ${filter === f ? 'bg-ink text-white' : 'bg-paper-warm text-ink-soft hover:bg-paper-dark'}`}>
              {f === 'all' ? 'Semua' : f === 'image' ? 'Gambar' : 'Dokumen'}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari file..."
            className="w-full pl-9 pr-3 py-1.5 border border-rule rounded text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* States */}
      {loading ? (
        <div className="bg-white rounded-lg border border-rule shadow-sm py-20 text-center flex flex-col items-center">
          <Loader2 className="animate-spin text-accent mb-4" size={32} />
          <p className="text-ink-muted font-mono text-xs uppercase tracking-widest">Memuat media...</p>
        </div>
      ) : error ? (
        <div className="bg-white rounded-lg border border-rule shadow-sm py-20 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={24} className="text-red-500" />
          </div>
          <h3 className="text-lg font-display font-bold text-ink mb-2">Gagal memuat data</h3>
          <p className="text-ink-muted text-sm mb-4">{error}</p>
          <button onClick={fetchMedia} className="flex items-center gap-2 px-4 py-2 bg-ink text-white rounded text-sm hover:bg-ink-soft transition-colors">
            <RefreshCw size={14} /> Coba Lagi
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-lg border border-rule shadow-sm py-16 text-center">
          <ImageIcon size={40} className="mx-auto text-ink-muted mb-3" />
          <p className="text-ink-muted font-sans text-sm">
            {search ? `Tidak ada file dengan kata kunci "${search}".` : 'Belum ada media.'}
          </p>
          {!search && <p className="text-ink-muted font-sans text-xs mt-1">Klik &ldquo;Upload&rdquo; untuk menambah file.</p>}
        </div>
      ) : (
        <>
          <p className="text-xs text-ink-muted font-mono mb-3 uppercase tracking-widest">{filtered.length} file ditemukan</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filtered.map(item => (
              <div key={item.id} className="bg-white rounded-lg border border-rule shadow-sm overflow-hidden group hover:shadow-md transition-shadow flex flex-col">
                {/* Preview */}
                <div className="aspect-square bg-paper-dark flex items-center justify-center relative overflow-hidden">
                  {item.type === 'image' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.url} alt={item.altText || item.filename} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <FileText size={32} className="text-ink-muted" />
                  )}
                  {/* Overlay actions */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 flex items-center justify-center gap-2 transition-all opacity-0 group-hover:opacity-100">
                    <button
                      onClick={() => handleCopyUrl(item.url)}
                      className="bg-white text-ink p-2 rounded-full hover:bg-paper-warm transition-colors shadow-lg"
                      title="Salin URL"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(item)}
                      className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors shadow-lg"
                      title="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                {/* Info */}
                <div className="p-2.5 border-t border-rule bg-white flex-1">
                  <p className="text-[10px] font-sans text-ink font-bold line-clamp-1 mb-1" title={item.filename}>
                    {item.filename}
                  </p>
                  <div className="flex justify-between items-center text-[9px] text-ink-muted font-mono uppercase tracking-tighter">
                    <span>{formatSize(item.fileSize)}</span>
                    <span>{new Date(item.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
