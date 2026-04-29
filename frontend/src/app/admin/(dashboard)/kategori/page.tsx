'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Check, Loader2, AlertTriangle } from 'lucide-react';
import { fetchApi } from '@/lib/api';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
  articleCount?: number;
  createdAt: string;
}

export default function KategoriPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDesc, setFormDesc] = useState('');

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchApi<Category[]>('/categories');
      setCategories(data);
    } catch (err: any) {
      console.error('Failed to fetch categories:', err);
      setError(err.message || 'Gagal memuat kategori');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const slugify = (text: string) =>
    text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const resetForm = () => {
    setFormName('');
    setFormSlug('');
    setFormDesc('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (cat: Category) => {
    setFormName(cat.name);
    setFormSlug(cat.slug);
    setFormDesc(cat.description || '');
    setEditingId(cat.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) return;

    setIsSaving(true);
    try {
      const payload = {
        name: formName,
        slug: formSlug || slugify(formName),
        description: formDesc,
      };

      if (editingId) {
        await fetchApi(`/categories/${editingId}`, {
          method: 'PUT',
          data: payload,
        });
        showToast('Kategori berhasil diperbarui');
      } else {
        await fetchApi('/categories', {
          method: 'POST',
          data: payload,
        });
        showToast('Kategori berhasil ditambahkan');
      }
      
      resetForm();
      fetchCategories(); // Refresh list
    } catch (error: any) {
      console.error('Failed to save category:', error);
      showToast(error.message || 'Gagal menyimpan kategori', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetchApi(`/categories/${id}`, { method: 'DELETE' });
      showToast('Kategori berhasil dihapus');
      setDeleteConfirm(null);
      fetchCategories(); // Refresh list
    } catch (error: any) {
      console.error('Failed to delete category:', error);
      showToast(error.message || 'Gagal menghapus kategori', 'error');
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
          <h1 className="text-3xl font-display font-bold text-ink">Kategori</h1>
          <p className="text-sm font-sans text-ink-soft mt-1">Kelola kategori artikel untuk organisasi konten.</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="px-4 py-2 bg-ink hover:bg-ink-soft text-white rounded font-mono text-sm tracking-wide uppercase transition-colors flex items-center gap-2"
        >
          <Plus size={16} /> Tambah Kategori
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 ${
          toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-600 text-white'
        }`}>
          {toast.type === 'success' ? <Check size={16} /> : <X size={16} />}
          {toast.message}
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white rounded-lg border border-rule shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-lg text-ink">
              {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h3>
            <button onClick={resetForm} className="text-ink-muted hover:text-ink transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">
                Nama Kategori <span className="text-accent">*</span>
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => { setFormName(e.target.value); if (!editingId) setFormSlug(slugify(e.target.value)); }}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                placeholder="Contoh: Teknologi"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Slug</label>
              <input
                type="text"
                value={formSlug}
                onChange={(e) => setFormSlug(e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                placeholder="teknologi"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Deskripsi</label>
            <textarea
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              rows={2}
              className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent resize-none"
              placeholder="Deskripsi singkat tentang kategori ini..."
            />
          </div>
          <div className="mt-4 flex gap-2 justify-end">
            <button onClick={resetForm} className="px-4 py-2 border border-rule text-ink-soft hover:text-ink rounded text-sm font-mono uppercase tracking-widest transition-colors">
              Batal
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || !formName.trim()}
              className="px-4 py-2 bg-ink text-white hover:bg-ink-soft rounded text-sm font-mono uppercase tracking-widest transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isSaving && <Loader2 size={12} className="animate-spin" />}
              {editingId ? 'Simpan Perubahan' : 'Tambah Kategori'}
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-40 bg-black/30 flex items-center justify-center" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-lg border border-rule shadow-xl p-6 max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-bold text-lg text-ink mb-2">Hapus Kategori?</h3>
            <p className="text-sm text-ink-soft mb-6">
              Kategori &quot;{categories.find((c) => c.id === deleteConfirm)?.name}&quot; akan dihapus secara permanen. Tindakan ini tidak bisa dibatalkan.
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

      {/* Table */}
      <div className="bg-white rounded-lg border border-rule shadow-sm overflow-hidden min-h-[200px] flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-accent mb-4" size={32} />
            <p className="text-ink-muted font-mono text-xs uppercase tracking-widest">Memuat data...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={24} className="text-red-500" />
            </div>
            <h3 className="text-lg font-display font-bold text-ink mb-2">Gagal memuat data</h3>
            <p className="text-ink-muted text-sm mb-4">{error}</p>
            <button
              onClick={fetchCategories}
              className="px-4 py-2 bg-ink text-white rounded text-sm hover:bg-ink-soft transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-ink-muted font-sans text-sm">Belum ada kategori.</p>
            <p className="text-ink-muted font-sans text-xs mt-1">Klik &quot;Tambah Kategori&quot; untuk memulai.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-rule">
            <thead className="bg-paper-warm/50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Nama</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Slug</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Deskripsi</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Artikel</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-rule">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-paper-warm/20 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-semibold text-ink">{cat.name}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-ink-soft font-mono">{cat.slug}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-ink-soft line-clamp-1 max-w-xs">{cat.description || '—'}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-ink-soft">{cat.articleCount || 0}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-3 text-ink-muted">
                      <button onClick={() => handleEdit(cat)} className="hover:text-accent transition-colors" title="Edit">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => setDeleteConfirm(cat.id)} className="hover:text-red-600 transition-colors" title="Hapus">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
