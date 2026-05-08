'use client';

import React, { useState, useEffect } from 'react';
import { X, Search, Image as ImageIcon, Loader2, Check, RefreshCw } from 'lucide-react';
import { getMediaList, type MediaListItem } from '@/lib/supabase/admin-api';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (media: MediaListItem) => void;
  selectedId?: string | null;
}

export default function MediaPickerModal({ isOpen, onClose, onSelect, selectedId }: MediaPickerModalProps) {
  const [media, setMedia] = useState<MediaListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchMedia = async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await getMediaList(100);
      setMedia(items);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat media');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMedia();
    }
  }, [isOpen]);

  const filtered = media.filter(m => 
    m.type === 'image' && 
    (m.filename.toLowerCase().includes(search.toLowerCase()) || 
     m.altText.toLowerCase().includes(search.toLowerCase()))
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-lg border border-rule shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 py-4 border-b border-rule flex justify-between items-center bg-paper-warm/30">
          <div className="flex items-center gap-2">
            <ImageIcon size={20} className="text-accent" />
            <h3 className="font-display font-bold text-lg text-ink">Media Library</h3>
          </div>
          <button onClick={onClose} className="text-ink-muted hover:text-ink transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-4 border-b border-rule flex gap-4 bg-white sticky top-0 z-10">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Cari gambar..."
              className="w-full pl-10 pr-4 py-2 border border-rule rounded text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
          <button onClick={fetchMedia} disabled={loading} className="p-2 border border-rule rounded hover:bg-paper-warm transition-colors text-ink-muted disabled:opacity-50">
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-paper-warm/10">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center py-20">
              <Loader2 size={40} className="animate-spin text-accent mb-4" />
              <p className="text-ink-muted font-mono text-xs uppercase tracking-widest">Memuat media...</p>
            </div>
          ) : error ? (
            <div className="h-full flex flex-col items-center justify-center py-20 text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button onClick={fetchMedia} className="bg-ink text-white px-6 py-2 rounded text-sm font-mono uppercase tracking-widest">Coba Lagi</button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center py-20 text-center text-ink-muted">
              <ImageIcon size={48} className="mb-4 opacity-20" />
              <p className="text-sm">Media library kosong atau tidak ada hasil pencarian.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filtered.map(item => (
                <div 
                  key={item.id} 
                  onClick={() => onSelect(item)}
                  className={`relative aspect-square rounded-lg border-2 overflow-hidden cursor-pointer transition-all group ${selectedId === item.id ? 'border-accent shadow-md ring-2 ring-accent/20' : 'border-transparent hover:border-rule shadow-sm hover:shadow-md'}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.url} alt={item.altText} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  {selectedId === item.id && (
                    <div className="absolute inset-0 bg-accent/20 flex items-center justify-center">
                      <div className="bg-accent text-white p-1 rounded-full shadow-lg">
                        <Check size={20} />
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-0 inset-x-0 bg-black/60 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-[9px] text-white truncate font-mono">{item.filename}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-rule bg-white flex justify-end">
          <button onClick={onClose} className="px-6 py-2 border border-rule text-ink rounded text-xs font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors">
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
