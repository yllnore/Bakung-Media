'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Check, Loader2, AlertCircle, AlertTriangle } from 'lucide-react';
import { fetchApi } from '@/lib/api';
import type { SiteSettings } from '@/lib/admin-data';

export default function PengaturanPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchApi('/settings');
      // Map flat object to SiteSettings interface with defaults
      setSettings({
        siteName: data.siteName || 'Bakung Media',
        tagline: data.tagline || 'Portal berita independen dan terpercaya',
        brandName: data.brandName || 'BakungMedia.',
        contactEmail: data.contactEmail || 'redaksi@bakungmedia.id',
        socialInstagram: data.socialInstagram || '',
        socialTwitter: data.socialTwitter || '',
        socialFacebook: data.socialFacebook || '',
        socialYoutube: data.socialYoutube || '',
        seoTitle: data.seoTitle || 'Bakung Media',
        seoDescription: data.seoDescription || '',
      });
    } catch (err: any) {
      console.error('Failed to fetch settings:', err);
      setError(err.message || 'Gagal memuat pengaturan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleChange = (field: keyof SiteSettings, value: string) => {
    if (!settings) return;
    setSettings((prev) => prev ? ({ ...prev, [field]: value }) : null);
  };

  const handleSave = async () => {
    if (!settings) return;
    
    setSaving(true);
    try {
      await fetchApi('/settings', {
        method: 'PUT',
        data: settings,
      });
      showToast('Pengaturan berhasil disimpan');
    } catch (error: any) {
      console.error('Save settings error:', error);
      showToast(error.message || 'Gagal menyimpan pengaturan', 'error');
    } finally {
      setSaving(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-accent mb-4" size={32} />
        <p className="text-ink-muted font-mono text-xs uppercase tracking-widest">Memuat pengaturan...</p>
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={24} className="text-red-500" />
        </div>
        <h3 className="text-lg font-display font-bold text-ink mb-2">Gagal memuat data</h3>
        <p className="text-ink-muted text-sm max-w-md mx-auto mb-4">{error || 'Data pengaturan tidak tersedia'}</p>
        <button
          onClick={fetchSettings}
          className="px-4 py-2 bg-ink text-white rounded text-sm hover:bg-ink-soft transition-colors"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="py-2">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Pengaturan Global</h1>
          <p className="text-sm font-sans text-ink-soft mt-1">Konfigurasi identitas dan pengaturan dasar website.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-ink hover:bg-ink-soft text-white rounded font-mono text-sm tracking-wide uppercase transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : 'Simpan Pengaturan'}
        </button>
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

      <div className="space-y-6">
        {/* Site Identity */}
        <div className="bg-white rounded-lg border border-rule shadow-sm p-6">
          <h3 className="font-display font-bold text-lg text-ink mb-4 border-b border-rule pb-2">Identitas Website</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Site Name</label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) => handleChange('siteName', e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Brand Name</label>
              <input
                type="text"
                value={settings.brandName}
                onChange={(e) => handleChange('brandName', e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Tagline / Deskripsi Singkat</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => handleChange('tagline', e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Email Kontak</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => handleChange('contactEmail', e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="bg-white rounded-lg border border-rule shadow-sm p-6">
          <h3 className="font-display font-bold text-lg text-ink mb-4 border-b border-rule pb-2">Social Links</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Instagram</label>
              <input
                type="url"
                value={settings.socialInstagram}
                onChange={(e) => handleChange('socialInstagram', e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                placeholder="https://instagram.com/..."
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">X / Twitter</label>
              <input
                type="url"
                value={settings.socialTwitter}
                onChange={(e) => handleChange('socialTwitter', e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                placeholder="https://x.com/..."
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Facebook</label>
              <input
                type="url"
                value={settings.socialFacebook}
                onChange={(e) => handleChange('socialFacebook', e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                placeholder="https://facebook.com/..."
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">YouTube</label>
              <input
                type="url"
                value={settings.socialYoutube}
                onChange={(e) => handleChange('socialYoutube', e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                placeholder="https://youtube.com/..."
              />
            </div>
          </div>
        </div>

        {/* SEO */}
        <div className="bg-white rounded-lg border border-rule shadow-sm p-6">
          <h3 className="font-display font-bold text-lg text-ink mb-4 border-b border-rule pb-2">SEO Default</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Default SEO Title</label>
              <input
                type="text"
                value={settings.seoTitle}
                onChange={(e) => handleChange('seoTitle', e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Default SEO Description</label>
              <textarea
                value={settings.seoDescription}
                onChange={(e) => handleChange('seoDescription', e.target.value)}
                rows={3}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent resize-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

