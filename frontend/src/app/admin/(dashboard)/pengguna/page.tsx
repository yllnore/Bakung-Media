'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Pencil, X, Check, UserCheck, UserX,
  Loader2, AlertTriangle, RefreshCw, Info, ShieldAlert,
} from 'lucide-react';
import { useAdminAuth } from '../layout';
import {
  getUsers, updateUser, deactivateUser,
  type AdminUser, type UserRole, type UserUpdatePayload,
} from '@/lib/supabase/admin-api';

const ROLES: { value: UserRole; label: string; color: string }[] = [
  { value: 'super_admin', label: 'Super Admin', color: 'bg-red-100 text-red-800' },
  { value: 'admin',       label: 'Admin',       color: 'bg-purple-100 text-purple-800' },
  { value: 'editor',      label: 'Editor',      color: 'bg-blue-100 text-blue-800' },
  { value: 'seo_manager', label: 'SEO Manager', color: 'bg-teal-100 text-teal-800' },
  { value: 'author',      label: 'Author',      color: 'bg-gray-100 text-gray-700' },
  { value: 'moderator',   label: 'Moderator',   color: 'bg-yellow-100 text-yellow-800' },
];

const roleColor = (role: string) =>
  ROLES.find(r => r.value === role)?.color ?? 'bg-gray-100 text-gray-700';
const roleLabel = (role: string) =>
  ROLES.find(r => r.value === role)?.label ?? role;

const initials = (name: string) =>
  name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

export default function PenggunaPage() {
  const { user: currentUser } = useAdminAuth();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<AdminUser | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Filter / search
  const [searchQ, setSearchQ] = useState('');
  const [filterRole, setFilterRole] = useState<UserRole | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  // Edit form state
  const [formDisplayName, setFormDisplayName] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('author');
  const [formIsActive, setFormIsActive] = useState(true);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    const data = await getUsers();
    if (data.length === 0) {
      // Could be RLS issue — show as empty but note it
    }
    setUsers(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // Apply filters client-side
  const filtered = users.filter(u => {
    const q = searchQ.toLowerCase();
    const matchSearch = !q || u.displayName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
    const matchRole = filterRole === 'all' || u.role === filterRole;
    const matchStatus = filterStatus === 'all' || (filterStatus === 'active' ? u.isActive : !u.isActive);
    return matchSearch && matchRole && matchStatus;
  });

  const openEdit = (user: AdminUser) => {
    setEditingUser(user);
    setFormDisplayName(user.displayName);
    setFormUsername(user.username);
    setFormRole(user.role);
    setFormIsActive(user.isActive);
  };

  const handleSaveEdit = async () => {
    if (!editingUser || !formDisplayName.trim()) return;
    setIsSaving(true);

    const payload: UserUpdatePayload = {
      displayName: formDisplayName.trim(),
      username: formUsername.trim() || undefined,
      role: formRole,
      isActive: formIsActive,
    };

    const { error: err } = await updateUser(editingUser.id, payload);
    setIsSaving(false);

    if (err) { showToast(`Gagal memperbarui: ${err}`, 'error'); return; }

    // Update local state
    setUsers(prev => prev.map(u =>
      u.id === editingUser.id
        ? { ...u, ...payload, displayName: formDisplayName.trim(), username: formUsername.trim() }
        : u
    ));
    setEditingUser(null);
    showToast('Pengguna berhasil diperbarui.');
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    setIsSaving(true);
    const { error: err } = await deactivateUser(deactivateTarget.id);
    setIsSaving(false);
    setDeactivateTarget(null);
    if (err) { showToast(`Gagal menonaktifkan: ${err}`, 'error'); return; }
    setUsers(prev => prev.map(u => u.id === deactivateTarget.id ? { ...u, isActive: false } : u));
    showToast(`${deactivateTarget.displayName} berhasil dinonaktifkan.`);
  };

  const handleReactivate = async (user: AdminUser) => {
    const { error: err } = await updateUser(user.id, { isActive: true });
    if (err) { showToast(`Gagal mengaktifkan: ${err}`, 'error'); return; }
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, isActive: true } : u));
    showToast(`${user.displayName} berhasil diaktifkan.`);
  };

  const inputClass = 'w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent';

  return (
    <div className="py-2">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded shadow-lg text-sm font-sans flex items-center gap-2 ${toast.type === 'success' ? 'bg-green-800 text-white' : 'bg-red-600 text-white'}`}>
          {toast.type === 'success' ? <Check size={16} /> : <X size={16} />}
          {toast.message}
        </div>
      )}

      {/* Edit Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4" onClick={() => setEditingUser(null)}>
          <div className="bg-white rounded-lg border border-rule shadow-xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-lg text-ink">Edit Pengguna</h3>
              <button onClick={() => setEditingUser(null)} className="text-ink-muted hover:text-ink"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Email (tidak bisa diubah)</p>
                <p className="text-sm font-mono text-ink-soft bg-paper-warm px-3 py-2 rounded">{editingUser.email}</p>
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Display Name <span className="text-accent">*</span></label>
                <input type="text" value={formDisplayName} onChange={e => setFormDisplayName(e.target.value)} className={inputClass} placeholder="Nama tampilan" />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Username</label>
                <input type="text" value={formUsername} onChange={e => setFormUsername(e.target.value)} className={inputClass} placeholder="username" />
              </div>
              <div>
                <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Role</label>
                <select value={formRole} onChange={e => setFormRole(e.target.value as UserRole)} className={inputClass}>
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                {(formRole === 'super_admin' || formRole === 'admin') && (
                  <p className="text-[10px] text-amber-700 mt-1 flex items-center gap-1"><ShieldAlert size={10} /> Role ini memiliki akses penuh ke CMS.</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs font-mono text-ink-muted uppercase tracking-widest">Status Aktif</label>
                <button
                  type="button"
                  onClick={() => setFormIsActive(v => !v)}
                  disabled={editingUser.id === currentUser?.id}
                  className={`text-xs font-mono px-3 py-1.5 rounded border transition-colors disabled:cursor-not-allowed ${formIsActive ? 'border-green-400 bg-green-50 text-green-700' : 'border-rule bg-paper-warm text-ink-muted'}`}
                >
                  {formIsActive ? '● Aktif' : '○ Nonaktif'}
                </button>
                {editingUser.id === currentUser?.id && (
                  <span className="text-[10px] text-ink-muted">Tidak bisa menonaktifkan akun sendiri.</span>
                )}
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800 flex items-start gap-2">
                <Info size={14} className="shrink-0 mt-0.5" />
                <span>Password tidak bisa diubah dari sini. Untuk reset password, gunakan <strong>Supabase Dashboard → Authentication → Users</strong>.</span>
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-6 pt-4 border-t border-rule">
              <button onClick={() => setEditingUser(null)} disabled={isSaving} className="px-4 py-2 border border-rule text-ink-soft rounded text-sm font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors disabled:opacity-50">Batal</button>
              <button onClick={handleSaveEdit} disabled={isSaving || !formDisplayName.trim()} className="px-4 py-2 bg-ink text-white hover:bg-ink-soft rounded text-sm font-mono uppercase tracking-widest transition-colors disabled:opacity-50 flex items-center gap-2">
                {isSaving && <Loader2 size={12} className="animate-spin" />}
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deactivate Confirm Modal */}
      {deactivateTarget && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4" onClick={() => setDeactivateTarget(null)}>
          <div className="bg-white rounded-lg border border-rule shadow-xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-3 text-amber-600">
              <UserX size={22} />
              <h3 className="font-display font-bold text-lg text-ink">Nonaktifkan Pengguna?</h3>
            </div>
            <p className="text-sm text-ink-soft mb-5">
              <strong className="text-ink">{deactivateTarget.displayName}</strong> tidak akan bisa login setelah dinonaktifkan. Akun Auth di Supabase tetap ada dan bisa diaktifkan kembali kapan saja.
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setDeactivateTarget(null)} disabled={isSaving} className="px-4 py-2 border border-rule text-ink-soft rounded text-sm font-mono uppercase tracking-widest hover:bg-paper-warm transition-colors disabled:opacity-50">Batal</button>
              <button onClick={handleDeactivate} disabled={isSaving} className="px-4 py-2 bg-amber-600 text-white hover:bg-amber-700 rounded text-sm font-mono uppercase tracking-widest transition-colors flex items-center gap-2 disabled:opacity-50">
                {isSaving && <Loader2 size={12} className="animate-spin" />}
                Nonaktifkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Pengguna</h1>
          <p className="text-sm font-sans text-ink-soft mt-1">Kelola pengguna dan peran akses CMS.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchUsers} disabled={loading} title="Refresh" className="p-2 border border-rule rounded hover:bg-paper-warm transition-colors text-ink-muted disabled:opacity-40">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Info banner: add user via dashboard */}
      <div className="mb-5 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
        <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800">
          <strong>Membuat pengguna baru</strong> harus dilakukan melalui <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="underline font-semibold">Supabase Dashboard → Authentication → Users → Invite User</a>.
          Setelah akun dibuat di sana, profil pengguna akan muncul di tabel ini untuk dikelola role dan statusnya.
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          type="text"
          value={searchQ}
          onChange={e => setSearchQ(e.target.value)}
          placeholder="Cari nama, email, username..."
          className="border border-rule rounded px-3 py-1.5 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent flex-1 min-w-[200px] max-w-xs"
        />
        <select value={filterRole} onChange={e => setFilterRole(e.target.value as UserRole | 'all')} className="border border-rule rounded px-3 py-1.5 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent">
          <option value="all">Semua Role</option>
          {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as 'all'|'active'|'inactive')} className="border border-rule rounded px-3 py-1.5 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent">
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-rule shadow-sm overflow-hidden min-h-[300px] flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-accent mb-4" size={32} />
            <p className="text-ink-muted font-mono text-xs uppercase tracking-widest">Memuat pengguna...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={24} className="text-red-500" />
            </div>
            <h3 className="text-lg font-display font-bold text-ink mb-2">Gagal memuat data</h3>
            <p className="text-ink-muted text-sm mb-4">{error}</p>
            <button onClick={fetchUsers} className="flex items-center gap-2 px-4 py-2 bg-ink text-white rounded text-sm hover:bg-ink-soft transition-colors">
              <RefreshCw size={14} /> Coba Lagi
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <p className="text-ink-muted font-sans text-sm">
              {searchQ || filterRole !== 'all' || filterStatus !== 'all' ? 'Tidak ada pengguna yang sesuai filter.' : 'Belum ada pengguna.'}
            </p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-rule">
            <thead className="bg-paper-warm/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Pengguna</th>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Bergabung</th>
                <th className="relative px-6 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-rule">
              {filtered.map(user => {
                const isSelf = user.id === currentUser?.id;
                return (
                  <tr key={user.id} className={`hover:bg-paper-warm/20 transition-colors ${!user.isActive ? 'opacity-60' : ''}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold ${user.isActive ? 'bg-paper-dark text-ink-soft' : 'bg-gray-100 text-gray-400'}`}>
                          {initials(user.displayName)}
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-ink">{user.displayName}</span>
                          {user.username && <p className="text-[10px] text-ink-muted font-mono">@{user.username}</p>}
                          {isSelf && <span className="text-[9px] bg-accent/20 text-accent font-mono px-1 rounded ml-1">Anda</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-ink-soft font-mono">{user.email}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase rounded font-bold ${roleColor(user.role)}`}>
                        {roleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase rounded font-bold ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                        {user.isActive ? <UserCheck size={10} /> : <UserX size={10} />}
                        {user.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-xs text-ink-muted font-mono">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2 text-ink-muted">
                        <button onClick={() => openEdit(user)} className="hover:text-accent transition-colors p-1" title="Edit">
                          <Pencil size={15} />
                        </button>
                        {user.isActive ? (
                          <button
                            onClick={() => !isSelf && setDeactivateTarget(user)}
                            disabled={isSelf}
                            className="hover:text-amber-600 transition-colors p-1 disabled:opacity-30 disabled:cursor-not-allowed"
                            title={isSelf ? 'Tidak bisa menonaktifkan akun sendiri' : 'Nonaktifkan'}
                          >
                            <UserX size={15} />
                          </button>
                        ) : (
                          <button onClick={() => handleReactivate(user)} className="hover:text-green-600 transition-colors p-1" title="Aktifkan kembali">
                            <UserCheck size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Summary */}
      {!loading && users.length > 0 && (
        <p className="text-xs text-ink-muted font-mono mt-3 uppercase tracking-widest">
          Total: {users.length} pengguna &middot; {users.filter(u => u.isActive).length} aktif &middot; {filtered.length} ditampilkan
        </p>
      )}
    </div>
  );
}
