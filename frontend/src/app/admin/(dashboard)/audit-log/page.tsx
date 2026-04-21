'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { fetchApi } from '@/lib/api';
import { formatAction, timeAgo } from '@/lib/admin-data';
import { 
  History, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  User as UserIcon,
  Activity,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function AuditLogPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(20);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchApi(`/audit-logs?page=${page}&limit=${limit}`);
      setLogs(res.data || []);
      setTotalPages(res.totalPages || Math.ceil((res.total || 1) / limit));
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch audit logs:', err);
      setError('Gagal memuat catatan audit.');
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Handle pagination
  const handlePrevPage = () => setPage((prev) => Math.max(prev - 1, 1));
  const handleNextPage = () => setPage((prev) => Math.min(prev + 1, totalPages));

  return (
    <div className="py-2 animate-in fade-in duration-500">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-ink flex items-center gap-3">
          <History className="text-accent" /> Audit Log
        </h1>
        <p className="text-sm font-sans text-ink-soft mt-1">
          Catatan riwayat seluruh aktivitas yang terjadi di sistem manajemen Bakung Media.
        </p>
      </div>

      {/* Filters Overlay (Mock UI) */}
      <div className="bg-white p-4 rounded-lg border border-rule shadow-sm mb-6 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-3 bg-paper-warm/30 px-3 py-1.5 rounded border border-rule/50 w-full sm:w-64">
          <Search size={16} className="text-ink-muted" />
          <input 
            type="text" 
            placeholder="Cari aktivitas atau user..." 
            className="bg-transparent border-none focus:outline-none text-sm w-full font-sans"
          />
        </div>
        
        <div className="flex items-center gap-4">
           <button className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono uppercase tracking-widest text-ink-muted hover:text-ink transition-colors border border-rule rounded bg-white">
             <Filter size={14} /> Filter
           </button>
           <button 
             onClick={fetchLogs} 
             className="text-xs font-mono uppercase tracking-widest text-accent hover:underline font-bold"
           >
             Refresh data
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-lg border border-rule shadow-sm overflow-hidden min-h-[60vh] flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-20">
            <Loader2 className="animate-spin text-accent" size={32} />
            <p className="text-ink-muted font-mono tracking-widest uppercase text-[10px]">Sinkronisasi Catatan...</p>
          </div>
        ) : error ? (
           <div className="flex-1 flex flex-col items-center justify-center space-y-4 py-20">
             <AlertCircle className="text-red-500" size={32} />
             <p className="text-ink-soft text-sm">{error}</p>
             <button onClick={fetchLogs} className="text-accent underline text-xs">Coba Lagi</button>
           </div>
        ) : logs.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-20 text-center">
            <Activity size={40} className="text-ink-muted/20" />
            <p className="text-ink-muted text-sm font-serif italic text-gray-400">Belum ada aktivitas tercatat.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-paper-warm/30 border-b border-rule">
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold">Waktu</th>
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold">Pengguna</th>
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold">Aksi</th>
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold">Entitas</th>
                    <th className="px-6 py-4 text-[10px] font-mono uppercase tracking-[0.2em] text-ink-muted font-bold text-right">Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule/50 font-sans">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-paper-warm/10 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm text-ink font-medium">
                            {new Date(log.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                          </span>
                          <span className="text-[10px] font-mono text-ink-muted uppercase tracking-tighter">
                            {new Date(log.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-paper-dark flex items-center justify-center overflow-hidden border border-rule/50">
                            {log.user?.avatarUrl ? (
                              <img src={log.user.avatarUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <UserIcon size={14} className="text-ink-muted" />
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-ink leading-tight">{log.user?.displayName || 'Sistem'}</span>
                            <span className="text-[10px] font-mono text-ink-muted uppercase tracking-tighter">{log.user?.role || 'SYSTEM'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className={`inline-flex items-center w-fit px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider
                            ${log.action === 'CREATE' ? 'bg-green-100 text-green-700' : 
                              log.action === 'UPDATE' ? 'bg-blue-100 text-blue-700' : 
                              log.action === 'DELETE' ? 'bg-red-100 text-red-700' : 
                              'bg-gray-100 text-gray-700'}`}
                          >
                            {log.action}
                          </span>
                          <p className="text-[11px] text-ink-soft italic">{formatAction(log.action)}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono font-bold text-ink-muted px-2 py-1 bg-paper-dark rounded border border-rule/50 uppercase tracking-tighter">
                          {log.entityType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <code className="text-[10px] font-mono text-ink-muted bg-paper-warm/30 px-1.5 py-0.5 rounded border border-rule/30 group-hover:bg-accent/5 group-hover:text-accent transition-colors">
                          {log.entityId ? (log.entityId.includes('-') ? `ID-${log.entityId.split('-')[0]}...` : log.entityId) : '-'}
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
                Halaman <span className="text-ink font-bold">{page}</span> dari <span className="text-ink font-bold">{totalPages}</span>
              </p>
              <div className="flex gap-2">
                <button 
                  onClick={handlePrevPage}
                  disabled={page === 1}
                  className="p-1.5 rounded border border-rule bg-white hover:bg-paper-warm transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-ink"
                >
                  <ChevronLeft size={18} />
                </button>
                <button 
                   onClick={handleNextPage}
                   disabled={page === totalPages || totalPages === 0}
                   className="p-1.5 rounded border border-rule bg-white hover:bg-paper-warm transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-ink"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      
      {/* Footer hint */}
      <p className="text-[9px] font-mono text-ink-muted/40 text-center mt-6 uppercase tracking-[0.4em]">
        Bakung Media Security Compliance &bull; Internal Use Only &bull; Audit Trail v1.0
      </p>
    </div>
  );
}
