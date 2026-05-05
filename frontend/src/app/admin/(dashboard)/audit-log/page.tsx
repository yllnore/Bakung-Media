'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  History, Search, ChevronLeft, ChevronRight,
  Clock, User as UserIcon, Activity, Loader2,
  AlertCircle, RefreshCw, X,
} from 'lucide-react';
import { getAuditLogs, type AuditLogItem } from '@/lib/supabase/admin-api';

const ACTION_COLORS: Record<string, string> = {
  CREATE: 'bg-green-100 text-green-700',
  UPDATE: 'bg-blue-100 text-blue-700',
  DELETE: 'bg-red-100 text-red-700',
  LOGIN:  'bg-purple-100 text-purple-700',
  LOGOUT: 'bg-gray-100 text-gray-600',
  PUBLISH:'bg-amber-100 text-amber-700',
  ARCHIVE:'bg-orange-100 text-orange-700',
};

const actionColor = (action: string) =>
  ACTION_COLORS[action?.toUpperCase()] ?? 'bg-gray-100 text-gray-700';

function formatAction(action: string): string {
  const map: Record<string, string> = {
    CREATE: 'Membuat baru', UPDATE: 'Memperbarui',
    DELETE: 'Menghapus', LOGIN: 'Masuk sistem',
    LOGOUT: 'Keluar sistem', PUBLISH: 'Mempublikasikan',
    ARCHIVE: 'Mengarsipkan',
  };
  return map[action?.toUpperCase()] ?? action;
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}d yang lalu`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m yang lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}j yang lalu`;
  const d = Math.floor(h / 24);
  return `${d} hari yang lalu`;
}

const LIMIT = 20;

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQ, setSearchQ] = useState('');
  const [filterAction, setFilterAction] = useState('all');

  const fetchLogs = useCallback(async (p = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAuditLogs(p, LIMIT);
      setLogs(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err: any) {
      setError('Gagal memuat catatan audit.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { fetchLogs(page); }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  // Client-side filter on loaded page
  const filtered = logs.filter(l => {
    const q = searchQ.toLowerCase();
    const matchSearch = !q ||
      l.action.toLowerCase().includes(q) ||
      l.entityType.toLowerCase().includes(q) ||
      l.userDisplayName.toLowerCase().includes(q) ||
      (l.entityId ?? '').toLowerCase().includes(q);
    const matchAction = filterAction === 'all' || l.action.toUpperCase() === filterAction;
    return matchSearch && matchAction;
  });

  const handlePrev = () => setPage(p => Math.max(p - 1, 1));
  const handleNext = () => setPage(p => Math.min(p + 1, totalPages));

  const uniqueActions = Array.from(new Set(logs.map(l => l.action.toUpperCase())));

  return (
    <div className="py-2 animate-in fade-in duration-500">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink flex items-center gap-3">
            <History className="text-accent" /> Audit Log
          </h1>
          <p className="text-sm font-sans text-ink-soft mt-1">
            Catatan riwayat seluruh aktivitas sistem &middot;{' '}
            {loading ? '…' : <span className="font-bold">{total}</span>} entri
          </p>
        </div>
        <button
          onClick={() => fetchLogs(page)}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono uppercase tracking-widest text-ink-muted hover:text-ink transition-colors border border-rule rounded bg-white disabled:opacity-40"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Filter bar */}
      <div className="bg-white p-4 rounded-lg border border-rule shadow-sm mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="text"
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            placeholder="Cari aksi, entitas, user..."
            className="w-full pl-9 pr-8 py-1.5 border border-rule rounded text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent"
          />
          {searchQ && (
            <button onClick={() => setSearchQ('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink">
              <X size={13} />
            </button>
          )}
        </div>
        <select
          value={filterAction}
          onChange={e => setFilterAction(e.target.value)}
          className="border border-rule rounded px-3 py-1.5 text-xs font-mono uppercase focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="all">Semua Aksi</option>
          {uniqueActions.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        {(searchQ || filterAction !== 'all') && (
          <button onClick={() => { setSearchQ(''); setFilterAction('all'); }} className="text-xs font-mono text-accent underline uppercase tracking-widest">
            Reset
          </button>
        )}
      </div>

      {/* Table container */}
      <div className="bg-white rounded-lg border border-rule shadow-sm overflow-hidden min-h-[60vh] flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-20">
            <Loader2 className="animate-spin text-accent" size={32} />
            <p className="text-ink-muted font-mono tracking-widest uppercase text-[10px]">Memuat catatan...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-20">
            <AlertCircle className="text-red-500" size={32} />
            <p className="text-ink-soft text-sm">{error}</p>
            <button onClick={() => fetchLogs(1)} className="text-accent underline text-xs">Coba Lagi</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-20 text-center">
            <Activity size={40} className="text-ink-muted/20" />
            <p className="text-ink-muted text-sm font-serif italic">
              {searchQ || filterAction !== 'all' ? 'Tidak ada log yang sesuai filter.' : 'Belum ada aktivitas tercatat.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-paper-warm/30 border-b border-rule">
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold whitespace-nowrap">Waktu</th>
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold whitespace-nowrap">Pengguna</th>
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold whitespace-nowrap">Aksi</th>
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold whitespace-nowrap">Entitas</th>
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold text-right whitespace-nowrap">ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule/50 font-sans">
                  {filtered.map(log => (
                    <tr key={log.id} className="hover:bg-paper-warm/10 transition-colors group">
                      {/* Waktu */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm text-ink font-medium">
                            {new Date(log.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                          </span>
                          <span className="text-[10px] font-mono text-ink-muted uppercase tracking-tighter">
                            {new Date(log.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                          </span>
                          <span className="text-[9px] text-ink-muted/60 font-mono mt-0.5">{timeAgo(log.createdAt)}</span>
                        </div>
                      </td>
                      {/* User */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-paper-dark flex items-center justify-center border border-rule/50">
                            <UserIcon size={14} className="text-ink-muted" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-ink leading-tight">{log.userDisplayName}</span>
                            <span className="text-[10px] font-mono text-ink-muted uppercase tracking-tighter">{log.userRole}</span>
                          </div>
                        </div>
                      </td>
                      {/* Aksi */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className={`inline-flex items-center w-fit px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${actionColor(log.action)}`}>
                            {log.action}
                          </span>
                          <p className="text-[11px] text-ink-soft italic">{formatAction(log.action)}</p>
                        </div>
                      </td>
                      {/* Entitas */}
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono font-bold text-ink-muted px-2 py-1 bg-paper-dark rounded border border-rule/50 uppercase tracking-tighter">
                          {log.entityType || '—'}
                        </span>
                      </td>
                      {/* Entity ID */}
                      <td className="px-6 py-4 text-right">
                        <code className="text-[10px] font-mono text-ink-muted bg-paper-warm/30 px-1.5 py-0.5 rounded border border-rule/30 group-hover:bg-accent/5 group-hover:text-accent transition-colors">
                          {log.entityId
                            ? (log.entityId.includes('-') ? `${log.entityId.split('-')[0]}…` : log.entityId)
                            : '—'}
                        </code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-rule bg-paper-warm/20 flex items-center justify-between mt-auto">
              <p className="text-[10px] font-mono text-ink-muted uppercase tracking-widest">
                Hal. <span className="text-ink font-bold">{page}</span> / <span className="text-ink font-bold">{totalPages}</span>
                {' '}&middot; <span className="text-ink font-bold">{total}</span> total entri
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handlePrev}
                  disabled={page === 1}
                  className="p-1.5 rounded border border-rule bg-white hover:bg-paper-warm transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-ink"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={handleNext}
                  disabled={page >= totalPages}
                  className="p-1.5 rounded border border-rule bg-white hover:bg-paper-warm transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-ink"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <p className="text-[9px] font-mono text-ink-muted/40 text-center mt-6 uppercase tracking-[0.4em]">
        Bakung Media Security Compliance &bull; Internal Use Only &bull; Audit Trail v2.0
      </p>
    </div>
  );
}
