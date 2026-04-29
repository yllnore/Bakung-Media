'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, Trash2, X, Check, Image as ImageIcon, FileText, Loader2, AlertCircle, AlertTriangle } from 'lucide-react';
import { fetchApi } from '@/lib/api';

interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  type: 'image' | 'document';
}

export default function MediaLibraryPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [filter, setFilter] = useState<'all' | 'image' | 'document'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchApi<{ data: any[] }>('/media?limit=100');
      
      const mappedMedia: MediaItem[] = response.data.map(m => ({
        id: m.id,
        filename: m.filename,
        originalName: m.originalName,
        url: m.url,
        mimeType: m.mimeType,
        size: m.size,
        uploadedAt: m.createdAt,
        type: m.mimeType.startsWith('image/') ? 'image' : 'document'
      }));
      
      setMedia(mappedMedia);
    } catch (err: any) {
      console.error('Failed to fetch media:', err);
      setError(err.message || 'Gagal memuat media');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const filtered = filter === 'all' ? media : media.filter((m) => m.type === filter);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await fetchApi('/media/upload', {
        method: 'POST',
        data: formData,
      });
      showToast('File berhasil diunggah');
      fetchMedia(); // Refresh list
    } catch (error: any) {
      console.error('Upload error:', error);
      showToast(error.message || 'Gagal mengunggah file', 'error');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetchApi(`/media/${id}`, { method: 'DELETE' });
      showToast('Media berhasil dihapus');
      setDeleteConfirm(null);
      fetchMedia(); // Refresh list
    } catch (error: any) {
      console.error('Delete error:', error);
      showToast(error.message || 'Gagal menghapus media', 'error');
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="py-2">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Media Library</h1>
          <p className="text-sm font-sans text-ink-soft mt-1">Kelola file gambar dan dokumen untuk konten.</p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="px-4 py-2 bg-ink hover:bg-ink-soft text-white rounded font-mono text-sm tracking-wide uppercase transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          {isUploading ? (
            <Loader2 className="animate-spin" size={16} />
          ) : (
            <Upload size={16} />
          )}
          {isUploading ? 'Sedang Upload...' : 'Upload'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/jpeg,image/png,image/webp,image/gif,.pdf,.doc,.docx"
          onChange={handleFileChange}
        />
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 ${
          toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-600 text-white'
        }`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {(['all', 'image', 'document'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded transition-colors ${
              filter === f
                ? 'bg-ink text-white'
                : 'bg-paper-warm text-ink-soft hover:bg-paper-dark'
            }`}
          >
            {f === 'all' ? 'Semua' : f === 'image' ? 'Gambar' : 'Dokumen'}
          </button>
        ))}
      </div>

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-40 bg-black/30 flex items-center justify-center" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-lg border border-rule shadow-xl p-6 max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-bold text-lg text-ink mb-2">Hapus Media?</h3>
            <p className="text-sm text-ink-soft mb-6">
              File &quot;{media.find((m) => m.id === deleteConfirm)?.filename}&quot; akan dihapus secara permanen.
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 border border-rule text-ink-soft rounded text-sm font-mono uppercase tracking-widest transition-colors">
                Batal
              </button>
              <button onClick={() => handleDelete(deleteConfirm)} className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded text-sm font-mono uppercase tracking-widest transition-colors">
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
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
          <button
            onClick={fetchMedia}
            className="px-4 py-2 bg-ink text-white rounded text-sm hover:bg-ink-soft transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-lg border border-rule shadow-sm py-16 text-center">
          <ImageIcon size={40} className="mx-auto text-ink-muted mb-3" />
          <p className="text-ink-muted font-sans text-sm">Belum ada media.</p>
          <p className="text-ink-muted font-sans text-xs mt-1">Klik &quot;Upload&quot; untuk menambah file.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-lg border border-rule shadow-sm overflow-hidden group hover:shadow-md transition-shadow flex flex-col"
            >
              {/* Preview */}
              <div className="aspect-square bg-paper-dark flex items-center justify-center relative overflow-hidden">
                {item.type === 'image' ? (
                  <img
                    src={item.url}
                    alt={item.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <FileText size={32} className="text-ink-muted" />
                )}
                {/* Delete overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100">
                  <button
                    onClick={() => setDeleteConfirm(item.id)}
                    className="bg-red-600 text-white p-2.5 rounded-full hover:bg-red-700 transition-colors shadow-lg"
                    title="Hapus"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              {/* Info */}
              <div className="p-3 border-t border-rule bg-white">
                <p className="text-[10px] font-sans text-ink font-bold line-clamp-1 mb-1" title={item.originalName || item.filename}>
                  {item.originalName || item.filename}
                </p>
                <div className="flex justify-between items-center text-[9px] text-ink-muted font-mono uppercase tracking-tighter">
                  <span>{formatSize(item.size)}</span>
                  <span>{new Date(item.uploadedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

