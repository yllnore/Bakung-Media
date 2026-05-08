'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Check, Loader2, AlertTriangle, RefreshCw, ToggleLeft, ToggleRight } from 'lucide-react';
import {
  getCategoriesAdmin, createCategory, updateCategory, deleteCategory, isCategorySlugTaken, generateSlug,
  type CategoryItem,
} from '@/lib/supabase/admin-api';

export default function KategoriPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formSortOrder, setFormSortOrder] = useState(0);
  const [formIsActive, setFormIsActive] = useState(true);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { categories: data, error: err } = await getCategoriesAdmin();
    if (err) {
      setError(err);
      showToast(err, 'error');
    } else {
      setCategories(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const resetForm = () => {
    setFormName(''); setFormSlug(''); setFormDesc('');
    setFormSortOrder(0); setFormIsActive(true);
    setFormErrors({}); setEditingId(null); setShowForm(false);
  };

  const handleEdit = (cat: CategoryItem) => {
    setFormName(cat.name);
    setFormSlug(cat.slug);
    setFormDesc(cat.description || '');
    setFormSortOrder(cat.sortOrder ?? 0);
    setFormIsActive(cat.isActive);
    setFormErrors({});
    setEditingId(cat.id);
    setShowForm(true);
    // Scroll to form
    setTimeout(() => document.getElementById('kategori-form')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const validate = async (): Promise<boolean> => {
    const errors: Record<string, string> = {};
    if (!formName.trim()) errors.name = 'Nama kategori wajib diisi.';
    const slug = formSlug || generateSlug(formName);
    if (!slug) errors.slug = 'Slug tidak valid.';
    else {
      const taken = await isCategorySlugTaken(slug, editingId || undefined);
      if (taken) errors.slug = `Slug "${slug}" sudah dipakai kategori lain.`;
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (isSaving) return;
    const valid = await validate();
    if (!valid) return;

    setIsSaving(true);
    const slug = formSlug || generateSlug(formName);

    if (editingId) {
      const { error: err } = await updateCategory(editingId, {
        name: formName.trim(),
        slug,
        description: formDesc.trim() || undefined,
        sortOrder: formSortOrder,
        isActive: formIsActive,
      });
      setIsSaving(false);
      if (err) { showToast(err, 'error'); return; }
      showToast('Kategori berhasil diperbarui.');
    } else {
      const result = await createCategory({
        name: formName.trim(),
        slug,
        description: formDesc.trim() || undefined,
        sortOrder: formSortOrder,
        isActive: formIsActive,
      });
      setIsSaving(false);
      if ('error' in result) { showToast(result.error, 'error'); return; }
      showToast('Kategori berhasil ditambahkan.');
    }

    resetForm();
    fetchCategories();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);
    const { error: err } = await deleteCategory(deleteTarget.id);
    setIsDeleting(false);

    if (err) {
      // Show error inside modal (don't close)
      setDeleteError(err);
      return;
    }

    showToast('Kategori berhasil dihapus.');
    setDeleteTarget(null);
    setCategories(prev => prev.filter(c => c.id !== deleteTarget.id));
  };

  return (
    <div className="py-2">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 ${toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-600 text-white'}`}>
          {toast.type === 'success' ? <Check size={16} /> : <X size={16} />}
          {toast.message}
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4" onClick={() => { setDeleteTarget(null); setDeleteError(null); }}>
          <div className="bg-white rounded-lg border border-rule shadow-xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-3 text-red-600">
              <AlertTriangle size={22} />
              <h3 className="font-display font-bold text-lg text-ink">Hapus Kategori?</h3>
            </div>
            <p className="text-sm text-ink-soft mb-2">
              Kategori <strong className="text-ink">&ldquo;{deleteTarget.name}&rdquo;</strong> akan dihapus.
              {deleteTarget.articleCount > 0 && (
                <span className="block mt-1 text-amber-700 font-semibold">
                  ⚠ Kategori ini digunakan oleh {deleteTarget.articleCount} artikel.
                </span>
              )}
            </p>
            {deleteError && (
              <div className="mt-2 mb-4 p-3 bg-red-50 border border-red-200 rounded text-xs text-red-700 font-sans">
                {deleteError}
              </div>
            )}
            <div className="flex gap-2 justify-end mt-4">
              <button onClick={() => { setDeleteTarget(null); setDeleteError(null); }} disabled={isDeleting} className="px-4 py-2 border border-rule text-ink-soft rounded text-sm font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors disabled:opacity-50">
                Batal
              </button>
              <button onClick={handleDelete} disabled={isDeleting || deleteTarget.articleCount > 0} className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded text-sm font-mono uppercase tracking-widest transition-colors flex items-center gap-2">
                {isDeleting && <Loader2 size={12} className="animate-spin" />}
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Kategori</h1>
          <p className="text-sm font-sans text-ink-soft mt-1">Kelola kategori artikel untuk organisasi konten.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchCategories} disabled={loading} title="Refresh" className="p-2 border border-rule rounded hover:bg-paper-warm transition-colors text-ink-muted disabled:opacity-40">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => { resetForm(); setShowForm(true); setTimeout(() => document.getElementById('kategori-form')?.scrollIntoView({ behavior: 'smooth' }), 50); }}
            className="px-4 py-2 bg-ink hover:bg-ink-soft text-white rounded font-mono text-sm tracking-wide uppercase transition-colors flex items-center gap-2"
          >
            <Plus size={16} /> Tambah Kategori
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div id="kategori-form" className="bg-white rounded-lg border border-rule shadow-sm p-6 mb-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold text-lg text-ink">{editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h3>
            <button onClick={resetForm} className="text-ink-muted hover:text-ink transition-colors"><X size={20} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">
                Nama Kategori <span className="text-accent">*</span>
              </label>
              <input
                type="text"
                value={formName}
                onChange={e => { setFormName(e.target.value); if (!editingId) setFormSlug(generateSlug(e.target.value)); }}
                className={`w-full border rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent ${formErrors.name ? 'border-red-400' : 'border-rule'}`}
                placeholder="Contoh: Teknologi"
              />
              {formErrors.name && <p className="text-xs text-red-600 mt-1">{formErrors.name}</p>}
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Slug</label>
              <input
                type="text"
                value={formSlug}
                onChange={e => setFormSlug(e.target.value)}
                className={`w-full border rounded p-2 text-sm font-sans font-mono focus:outline-none focus:ring-1 focus:ring-accent ${formErrors.slug ? 'border-red-400' : 'border-rule'}`}
                placeholder="teknologi"
              />
              {formErrors.slug && <p className="text-xs text-red-600 mt-1">{formErrors.slug}</p>}
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Deskripsi</label>
            <textarea
              value={formDesc}
              onChange={e => setFormDesc(e.target.value)}
              rows={2}
              className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent resize-none"
              placeholder="Deskripsi singkat tentang kategori ini..."
            />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Urutan (Sort Order)</label>
              <input
                type="number"
                value={formSortOrder}
                onChange={e => setFormSortOrder(parseInt(e.target.value) || 0)}
                min={0}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div className="flex flex-col justify-end">
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-2">Status</label>
              <button
                type="button"
                onClick={() => setFormIsActive(v => !v)}
                className={`flex items-center gap-2 text-sm font-mono px-3 py-2 rounded border transition-colors ${formIsActive ? 'border-green-400 bg-green-50 text-green-700' : 'border-rule bg-paper-warm text-ink-muted'}`}
              >
                {formIsActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                {formIsActive ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>
          </div>
          <div className="mt-5 flex gap-2 justify-end border-t border-rule pt-4">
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
            <button onClick={fetchCategories} className="flex items-center gap-2 px-4 py-2 bg-ink text-white rounded text-sm hover:bg-ink-soft transition-colors">
              <RefreshCw size={14} /> Coba Lagi
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-ink-muted font-sans text-sm">Belum ada kategori.</p>
            <p className="text-ink-muted font-sans text-xs mt-1">Klik &ldquo;Tambah Kategori&rdquo; untuk memulai.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-rule">
            <thead className="bg-paper-warm/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Nama</th>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Slug</th>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Deskripsi</th>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Artikel</th>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Status</th>
                <th className="relative px-6 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-rule">
              {categories.map(cat => (
                <tr key={cat.id} className="hover:bg-paper-warm/20 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <span className="text-sm font-semibold text-ink">{cat.name}</span>
                      {cat.sortOrder > 0 && <span className="ml-2 text-[10px] text-ink-muted font-mono">#{cat.sortOrder}</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-ink-soft font-mono">{cat.slug}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-ink-soft line-clamp-1 max-w-xs">{cat.description || '—'}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-mono font-bold ${cat.articleCount > 0 ? 'text-ink' : 'text-ink-muted'}`}>
                      {cat.articleCount}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider rounded font-bold ${cat.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                      {cat.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-3 text-ink-muted">
                      <button onClick={() => handleEdit(cat)} className="hover:text-accent transition-colors" title="Edit">
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => { setDeleteTarget(cat); setDeleteError(null); }}
                        className={`transition-colors ${cat.articleCount > 0 ? 'text-ink-muted/40 cursor-not-allowed' : 'hover:text-red-600'}`}
                        title={cat.articleCount > 0 ? `Tidak bisa dihapus (${cat.articleCount} artikel)` : 'Hapus'}
                      >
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

      {/* Summary */}
      {!loading && categories.length > 0 && (
        <p className="text-xs text-ink-muted font-mono mt-3 uppercase tracking-widest">
          Total: {categories.length} kategori &middot; {categories.filter(c => c.isActive).length} aktif
        </p>
      )}
    </div>
  );
}
