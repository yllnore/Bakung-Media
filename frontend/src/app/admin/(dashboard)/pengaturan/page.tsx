'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Check, Loader2, AlertCircle, AlertTriangle, RefreshCw, Save } from 'lucide-react';
import { getSettings, saveSettings, type SiteSettingsData } from '@/lib/supabase/admin-api';

const EMPTY_SETTINGS: SiteSettingsData = {
  siteName: '',
  tagline: '',
  brandName: '',
  contactEmail: '',
  socialInstagram: '',
  socialTwitter: '',
  socialFacebook: '',
  socialYoutube: '',
  seoTitle: '',
  seoDescription: '',
};

export default function PengaturanPage() {
  const [settings, setSettings] = useState<SiteSettingsData | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getSettings();
      setSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      console.error('fetchSettings error:', err);
      setLoadError(err.message || 'Gagal memuat pengaturan.');
      // Fallback: show empty form so user can still try to save
      setSettings({ ...EMPTY_SETTINGS });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const handleChange = (field: keyof SiteSettingsData, value: string) => {
    setSettings(prev => prev ? { ...prev, [field]: value } : null);
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    const { error } = await saveSettings(settings);
    setSaving(false);
    if (error) {
      showToast(`Gagal menyimpan: ${error}`, 'error');
    } else {
      setIsDirty(false);
      showToast('Pengaturan berhasil disimpan.');
    }
  };

  const inputClass = 'w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent';

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-accent mb-4" size={32} />
        <p className="text-ink-muted font-mono text-xs uppercase tracking-widest">Memuat pengaturan...</p>
      </div>
    );
  }

  return (
    <div className="py-2">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 ${toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-600 text-white'}`}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Pengaturan Global</h1>
          <p className="text-sm font-sans text-ink-soft mt-1">Konfigurasi identitas dan pengaturan dasar website.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchSettings} disabled={loading} title="Refresh dari database" className="p-2 border border-rule rounded hover:bg-paper-warm transition-colors text-ink-muted disabled:opacity-40">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !settings}
            className={`px-5 py-2 rounded font-mono text-sm tracking-wide uppercase transition-colors flex items-center gap-2 shadow-sm ${isDirty ? 'bg-ink hover:bg-ink-soft text-white' : 'bg-ink/70 text-white/80'} disabled:opacity-50`}
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>
      </div>

      {/* Load error banner (non-blocking) */}
      {loadError && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Peringatan: {loadError}</p>
            <p className="text-xs text-amber-700 mt-1">Pengaturan ditampilkan dalam kondisi kosong. Pastikan RLS policy untuk tabel <code className="font-mono bg-amber-100 px-1 rounded">settings</code> sudah dikonfigurasi.</p>
          </div>
        </div>
      )}

      {settings && (
        <div className="space-y-6">
          {/* Site Identity */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-6">
            <h3 className="font-display font-bold text-lg text-ink mb-4 border-b border-rule pb-2">Identitas Website</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Site Name</label>
                <input type="text" value={settings.siteName} onChange={e => handleChange('siteName', e.target.value)} className={inputClass} placeholder="Bakung Media" />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Brand Name</label>
                <input type="text" value={settings.brandName} onChange={e => handleChange('brandName', e.target.value)} className={inputClass} placeholder="BakungMedia." />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Tagline / Deskripsi Singkat</label>
                <input type="text" value={settings.tagline} onChange={e => handleChange('tagline', e.target.value)} className={inputClass} placeholder="Portal berita independen dan terpercaya" />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Email Kontak</label>
                <input type="email" value={settings.contactEmail} onChange={e => handleChange('contactEmail', e.target.value)} className={inputClass} placeholder="redaksi@bakungmedia.id" />
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-6">
            <h3 className="font-display font-bold text-lg text-ink mb-4 border-b border-rule pb-2">Social Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Instagram</label>
                <input type="url" value={settings.socialInstagram} onChange={e => handleChange('socialInstagram', e.target.value)} className={inputClass} placeholder="https://instagram.com/..." />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">X / Twitter</label>
                <input type="url" value={settings.socialTwitter} onChange={e => handleChange('socialTwitter', e.target.value)} className={inputClass} placeholder="https://x.com/..." />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Facebook</label>
                <input type="url" value={settings.socialFacebook} onChange={e => handleChange('socialFacebook', e.target.value)} className={inputClass} placeholder="https://facebook.com/..." />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">YouTube</label>
                <input type="url" value={settings.socialYoutube} onChange={e => handleChange('socialYoutube', e.target.value)} className={inputClass} placeholder="https://youtube.com/..." />
              </div>
            </div>
          </div>

          {/* SEO Default */}
          <div className="bg-white rounded-lg border border-rule shadow-sm p-6">
            <h3 className="font-display font-bold text-lg text-ink mb-4 border-b border-rule pb-2">SEO Default</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Default SEO Title</label>
                <input type="text" value={settings.seoTitle} onChange={e => handleChange('seoTitle', e.target.value)} className={inputClass} placeholder="Bakung Media" />
                <p className="text-[10px] text-ink-muted mt-1">Digunakan pada halaman yang tidak memiliki SEO title khusus.</p>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Default SEO Description</label>
                <textarea
                  value={settings.seoDescription}
                  onChange={e => handleChange('seoDescription', e.target.value)}
                  rows={3}
                  className={`${inputClass} resize-none`}
                  placeholder="Deskripsi singkat website untuk mesin pencari..."
                />
                <p className="text-[10px] text-ink-muted mt-1">Idealnya 120–160 karakter. Saat ini: {settings.seoDescription.length} karakter.</p>
              </div>
            </div>
          </div>

          {/* Save Footer */}
          <div className="flex justify-end gap-3 pt-2">
            {isDirty && (
              <p className="text-xs text-amber-700 font-mono self-center">● Ada perubahan yang belum disimpan</p>
            )}
            <button
              onClick={handleSave}
              disabled={saving || !settings}
              className="px-6 py-2 bg-ink hover:bg-ink-soft text-white rounded font-mono text-sm tracking-wide uppercase transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
