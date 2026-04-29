'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Check, UserCheck, UserX, Loader2, Key, AlertTriangle } from 'lucide-react';
import { fetchApi } from '@/lib/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Writer';
  status: 'active' | 'inactive';
  createdAt: string;
}

export default function PenggunaPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<'Admin' | 'Editor' | 'Writer'>('Writer');

  const mapRoleToFrontend = (role: string): 'Admin' | 'Editor' | 'Writer' => {
    switch (role.toLowerCase()) {
      case 'super_admin':
      case 'admin': return 'Admin';
      case 'editor': return 'Editor';
      case 'author': return 'Writer';
      default: return 'Writer';
    }
  };

  const mapRoleToBackend = (role: string) => {
    switch (role) {
      case 'Admin': return 'admin';
      case 'Editor': return 'editor';
      case 'Writer': return 'author';
      default: return 'author';
    }
  };

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetchApi('/users');
      const mapped: User[] = response.map((u: any) => ({
        id: u.id,
        name: u.displayName,
        email: u.email,
        role: mapRoleToFrontend(u.role),
        status: u.isActive ? 'active' : 'inactive',
        createdAt: u.createdAt,
      }));
      setUsers(mapped);
    } catch (err: any) {
      console.error('Failed to fetch users:', err);
      setError(err.message || 'Gagal memuat daftar pengguna');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const resetForm = () => {
    setFormName('');
    setFormEmail('');
    setFormPassword('');
    setFormRole('Writer');
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (user: User) => {
    setFormName(user.name);
    setFormEmail(user.email);
    setFormPassword(''); // Don't show password on edit
    setFormRole(user.role);
    setEditingId(user.id);
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formName.trim() || !formEmail.trim()) return;
    if (!editingId && !formPassword.trim()) return;

    try {
      setIsSaving(true);
      if (editingId) {
        await fetchApi(`/users/${editingId}`, {
          method: 'PUT',
          data: {
            displayName: formName,
            email: formEmail,
            role: mapRoleToBackend(formRole),
          }
        });
        showToast('Pengguna berhasil diperbarui');
      } else {
        await fetchApi('/users', {
          method: 'POST',
          data: {
            displayName: formName,
            email: formEmail,
            password: formPassword,
            role: mapRoleToBackend(formRole),
            username: formEmail.split('@')[0], // Simple username generation
          }
        });
        showToast('Pengguna berhasil ditambahkan');
      }
      resetForm();
      fetchUsers();
    } catch (error: any) {
      console.error('Save error:', error);
      showToast(error.message || 'Gagal menyimpan data', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetchApi(`/users/${id}`, { method: 'DELETE' });
      showToast('Pengguna berhasil dihapus');
      setDeleteConfirm(null);
      fetchUsers();
    } catch (error: any) {
      console.error('Delete error:', error);
      showToast(error.message || 'Gagal menghapus pengguna', 'error');
    }
  };

  const toggleStatus = async (user: User) => {
    try {
      const newStatus = user.status === 'active' ? false : true;
      await fetchApi(`/users/${user.id}`, {
        method: 'PUT',
        data: { isActive: newStatus }
      });
      fetchUsers();
      showToast(`Status ${user.name} berhasil diubah`);
    } catch (error: any) {
      console.error('Toggle status error:', error);
      showToast(error.message || 'Gagal mengubah status', 'error');
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'Admin': return 'bg-purple-100 text-purple-800';
      case 'Editor': return 'bg-blue-100 text-blue-800';
      case 'Writer': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="py-2">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-ink">Pengguna</h1>
          <p className="text-sm font-sans text-ink-soft mt-1">Kelola pengguna dan peran akses CMS.</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="px-4 py-2 bg-ink hover:bg-ink-soft text-white rounded font-mono text-sm tracking-wide uppercase transition-colors flex items-center gap-2"
        >
          <Plus size={16} /> Tambah Pengguna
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
              {editingId ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
            </h3>
            <button onClick={resetForm} className="text-ink-muted hover:text-ink transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">
                Nama <span className="text-accent">*</span>
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                placeholder="Nama lengkap"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">
                Email <span className="text-accent">*</span>
              </label>
              <input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                placeholder="email@bakungmedia.id"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">
                {editingId ? 'Password (Kosongkan jika tidak diubah)' : 'Password'} <span className="text-accent">*</span>
              </label>
              <input
                type="password"
                value={formPassword}
                onChange={(e) => setFormPassword(e.target.value)}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-ink-muted uppercase tracking-widest mb-1">Role</label>
              <select
                value={formRole}
                onChange={(e) => setFormRole(e.target.value as 'Admin' | 'Editor' | 'Writer')}
                className="w-full border border-rule rounded p-2 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
              >
                <option value="Admin">Admin</option>
                <option value="Editor">Editor</option>
                <option value="Writer">Writer / Redaktur</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex gap-2 justify-end">
            <button onClick={resetForm} className="px-4 py-2 border border-rule text-ink-soft hover:text-ink rounded text-sm font-mono uppercase tracking-widest transition-colors" disabled={isSaving}>
              Batal
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || !formName.trim() || !formEmail.trim() || (!editingId && !formPassword.trim())}
              className="px-4 py-2 bg-ink text-white hover:bg-ink-soft rounded text-sm font-mono uppercase tracking-widest transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isSaving && <Loader2 size={12} className="animate-spin" />}
              {editingId ? 'Simpan Perubahan' : 'Tambah Pengguna'}
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-40 bg-black/30 flex items-center justify-center" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-lg border border-rule shadow-xl p-6 max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-bold text-lg text-ink mb-2">Hapus Pengguna?</h3>
            <p className="text-sm text-ink-soft mb-6">
              Pengguna &quot;{users.find((u) => u.id === deleteConfirm)?.name}&quot; akan dihapus secara permanen.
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
            <button
              onClick={fetchUsers}
              className="px-4 py-2 bg-ink text-white rounded text-sm hover:bg-ink-soft transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16">
            <p className="text-ink-muted font-sans text-sm">Belum ada pengguna.</p>
            <p className="text-ink-muted font-sans text-xs mt-1">Klik &quot;Tambah Pengguna&quot; untuk memulai.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-rule">
            <thead className="bg-paper-warm/50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Nama</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Email</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Role</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-mono text-ink-muted uppercase tracking-wider">Status</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-rule">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-paper-warm/20 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-paper-dark flex items-center justify-center text-xs font-mono text-ink-soft">
                        {user.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <span className="text-sm font-semibold text-ink">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-ink-soft font-mono">{user.email}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-[10px] font-mono tracking-wider uppercase rounded ${getRoleBadge(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => toggleStatus(user)}
                      className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono tracking-wider uppercase rounded transition-colors ${
                        user.status === 'active'
                          ? 'bg-green-100 text-green-800 hover:bg-green-200'
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                      }`}
                    >
                      {user.status === 'active' ? <UserCheck size={12} /> : <UserX size={12} />}
                      {user.status === 'active' ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-3 text-ink-muted">
                      <button onClick={() => handleEdit(user)} className="hover:text-accent transition-colors" title="Edit">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => setDeleteConfirm(user.id)} className="hover:text-red-600 transition-colors" title="Hapus">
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

