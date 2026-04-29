'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Plus, Upload, FolderPlus, FileText, Clock, CheckCircle, AlertCircle, Calendar, ImageIcon, Loader2 } from 'lucide-react';
import { fetchApi } from '@/lib/api';
import { formatAction, timeAgo } from '@/lib/admin-data';
import { useAdminAuth } from '../layout';

// Client-only time component to prevent hydration mismatch
function ClientTime({ date }: { date: string }) {
  const [time, setTime] = useState<string>('...');
  
  useEffect(() => {
    setTime(timeAgo(date));
  }, [date]);
  
  return <span suppressHydrationWarning>{time}</span>;
}

export default function AdminDashboard() {
  const { user } = useAdminAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'terbaru' | 'terlama' | 'expired'>('terbaru');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const summary = await fetchApi('/analytics/summary');
      setData(summary);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch dashboard data:', err);
      setError('Gagal memuat data dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-accent" size={40} />
        <p className="text-ink-muted font-mono tracking-widest uppercase text-xs">Memuat Dashboard...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <AlertCircle className="text-red-500" size={40} />
        <p className="text-ink-soft">{error || 'Data tidak tersedia'}</p>
        <button onClick={fetchData} className="text-accent underline text-sm">Coba Lagi</button>
      </div>
    );
  }

  const { articles, recentArticles, oldestArticles, expiredArticles, recentActivities } = data;

  const stats = [
    { label: 'Total Artikel', value: articles.total, trend: `+${articles.today} hari ini`, icon: FileText, color: 'text-ink' },
    { label: 'Published', value: articles.published, trend: 'Live sekarang', icon: CheckCircle, color: 'text-green-700' },
    { label: 'Menunggu Review', value: articles.pendingReview, trend: articles.pendingReview > 0 ? 'Butuh tindakan' : 'Semua aman', icon: AlertCircle, color: 'text-amber-700' },
    { label: 'Terjadwal', value: articles.scheduled, trend: 'Akan tayang', icon: Calendar, color: 'text-blue-700' },
  ];

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PUBLISHED': return 'bg-green-100 text-green-800';
      case 'PENDING_REVIEW': return 'bg-amber-100 text-amber-800';
      case 'SCHEDULED': return 'bg-blue-100 text-blue-800';
      case 'DRAFT': return 'bg-gray-200 text-gray-700';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getArticlesByTab = () => {
    switch (activeTab) {
      case 'terlama': return oldestArticles;
      case 'expired': return expiredArticles;
      default: return recentArticles;
    }
  };

  return (
    <div className="py-2 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Dashboard Overview</h1>
          <p className="text-sm font-sans text-ink-soft mt-1">Selamat datang kembali, <span className="font-bold text-ink">{user?.displayName || 'Sistem'}</span>. Berikut ringkasan redaksi hari ini.</p>
        </div>
        <Link href="/admin/artikel/baru" className="px-4 py-2 bg-accent hover:bg-accent-light text-white rounded font-mono text-sm tracking-wide uppercase transition-colors shadow-sm">
          Tulis Artikel
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white p-6 rounded-lg border border-rule shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-mono uppercase tracking-widest text-ink-muted">{stat.label}</p>
                <Icon size={18} className={stat.color} />
              </div>
              <p className="text-3xl font-display font-black text-ink mb-2">{stat.value}</p>
              <p className={`text-xs font-medium ${articles.today > 0 && stat.label === 'Total Artikel' ? 'text-accent' : 'text-ink-muted'}`}>
                {stat.trend}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <Link href="/admin/artikel/baru" className="bg-white p-4 rounded-lg border border-rule shadow-sm hover:border-accent transition-colors group flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent-pale flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors border border-accent/20">
            <Plus size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Tulis Artikel</p>
            <p className="text-xs text-ink-muted">Buat konten baru</p>
          </div>
        </Link>
        <Link href="/admin/kategori" className="bg-white p-4 rounded-lg border border-rule shadow-sm hover:border-accent transition-colors group flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors border border-orange-200">
            <FolderPlus size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Tambah Kategori</p>
            <p className="text-xs text-ink-muted">Organisasi konten</p>
          </div>
        </Link>
        <Link href="/admin/media" className="bg-white p-4 rounded-lg border border-rule shadow-sm hover:border-accent transition-colors group flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors border border-blue-200">
            <Upload size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">Upload Media</p>
            <p className="text-xs text-ink-muted">Gambar & dokumen</p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Latest Articles with Tabs */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-rule shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 border-b border-rule flex flex-col sm:flex-row justify-between items-stretch sm:items-center bg-paper-warm/30">
            <div className="flex gap-6">
              <button 
                onClick={() => setActiveTab('terbaru')}
                className={`py-4 text-sm font-display font-bold relative transition-colors ${activeTab === 'terbaru' ? 'text-accent' : 'text-ink-muted hover:text-ink'}`}
              >
                Terbaru
                {activeTab === 'terbaru' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent" />}
              </button>
              <button 
                onClick={() => setActiveTab('terlama')}
                className={`py-4 text-sm font-display font-bold relative transition-colors ${activeTab === 'terlama' ? 'text-accent' : 'text-ink-muted hover:text-ink'}`}
              >
                Terlama
                {activeTab === 'terlama' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent" />}
              </button>
              <button 
                onClick={() => setActiveTab('expired')}
                className={`py-4 text-sm font-display font-bold relative transition-colors ${activeTab === 'expired' ? 'text-accent' : 'text-ink-muted hover:text-ink'}`}
              >
                Expired
                {activeTab === 'expired' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-accent" />}
              </button>
            </div>
            <Link href="/admin/artikel" className="py-4 text-xs font-mono text-ink-muted hover:text-accent font-bold uppercase tracking-widest">
              Lihat Semua &rarr;
            </Link>
          </div>
          <div className="divide-y divide-rule flex-1">
            {(!getArticlesByTab() || getArticlesByTab().length === 0) ? (
              <div className="p-12 text-center text-ink-muted text-sm font-mono uppercase tracking-widest">
                Tidak ada artikel {activeTab}.
              </div>
            ) : (
              getArticlesByTab().map((article: any) => (
                <div key={article.id} className="p-4 sm:p-6 flex items-center justify-between hover:bg-paper-warm/20 transition-colors">
                  <div className="flex items-center space-x-4 overflow-hidden">
                    <div className="w-12 h-12 bg-paper-dark rounded shrink-0 overflow-hidden border border-rule/50">
                      {article.featuredImage ? (
                        <img src={article.featuredImage.url} alt={article.featuredImage.altText || article.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon size={18} className="text-ink-muted/50" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <Link href={`/admin/artikel/${article.id}`} className="font-sans font-semibold text-ink line-clamp-1 hover:text-accent transition-colors">
                        {article.title}
                      </Link>
                      <p className="text-xs font-mono text-ink-muted mt-1 truncate">
                        {activeTab === 'expired' ? (
                          <span className="text-red-600 font-bold">Expired: {new Date(article.expiresAt).toLocaleDateString('id-ID')}</span>
                        ) : (
                          <>Oleh {article.author?.displayName || 'Admin'} · {new Date(article.createdAt).toLocaleDateString('id-ID')}</>
                        )}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-[10px] font-mono tracking-wider uppercase rounded ml-4 shrink-0 font-bold ${activeTab === 'expired' ? 'bg-red-100 text-red-800' : getStatusBadge(article.status)}`}>
                    {activeTab === 'expired' ? 'EXPIRED' : article.status.replace('_', ' ')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-white rounded-lg border border-rule shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-rule bg-paper-warm/30">
            <h2 className="font-display font-bold text-lg">Aktivitas Terbaru</h2>
          </div>
          <div className="p-6 flex-1 overflow-y-auto custom-scrollbar max-h-[500px]">
            {(!recentActivities || recentActivities.length === 0) ? (
              <div className="flex flex-col items-center justify-center h-full py-10 text-center">
                <Clock size={32} className="text-ink-muted/30 mb-2" />
                <p className="text-ink-muted text-xs font-mono uppercase tracking-widest">Belum ada aktivitas.</p>
              </div>
            ) : (
              <div className="relative pl-6 border-l-2 border-rule space-y-6">
                {recentActivities.map((log: any, i: number) => (
                  <div className="relative" key={log.id}>
                    <div className="absolute -left-[31px] bg-white p-1 rounded-full">
                      <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-accent animate-pulse' : 'bg-ink-muted'}`} />
                    </div>
                    <p className="text-sm font-sans leading-snug">
                      <strong className="text-ink">{log.user?.displayName || 'Sistem'}</strong>{' '}
                      <span className="text-ink-soft">{formatAction(log.action)}</span>{' '}
                      <span className="text-ink font-medium">{log.entityType}</span>
                    </p>
                    <p className="text-xs text-ink-muted mt-1.5 flex items-center gap-1 font-mono uppercase tracking-tighter">
                      <Clock size={10} /> <ClientTime date={log.createdAt} />
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="p-4 bg-paper-warm/10 border-t border-rule mt-auto text-center">
             <Link href="/admin/audit-log" className="text-[10px] font-mono uppercase tracking-widest text-ink-muted hover:text-accent font-bold">
               Lihat Semua Audit Log &rarr;
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
