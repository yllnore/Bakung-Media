'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { fetchApi } from '@/lib/api';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(searchParams.get('error') || '');

  useEffect(() => {
    const accessToken = searchParams.get('accessToken') || localStorage.getItem('access_token');
    const refreshToken = searchParams.get('refreshToken');
    
    if (accessToken) {
      if (searchParams.get('accessToken')) {
        localStorage.setItem('access_token', accessToken);
      }
      if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
      
      // Verifikasi token yang ada sebelum auto-redirect
      fetchApi('/auth/me', { token: accessToken })
        .then(() => {
          router.push(searchParams.get('redirect') || '/admin/dashboard');
        })
        .catch(() => {
          // Token invalid
          localStorage.removeItem('access_token');
        });
    }
  }, [searchParams, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const redirectUrl = searchParams.get('redirect') || '/admin/dashboard';

    try {
      const res = await fetchApi('/auth/login', {
        method: 'POST',
        data: { email, password },
      });
      localStorage.setItem('access_token', res.accessToken || res.access_token);
      router.push(redirectUrl);
    } catch (err: any) {
      console.warn("API Login Gagal:", err);
      setError(err.message || 'Kredensial tidak valid');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-paper)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-serif">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <h2 className="font-display font-black text-4xl text-[var(--color-ink)] tracking-tighter">
            Bakung<span className="text-[var(--color-accent)]">Media.</span>
          </h2>
          <p className="mt-2 text-sm font-mono tracking-widest uppercase text-gray-500">Workspace Login</p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-[var(--color-sidebar)]">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 text-red-700 p-3 rounded text-sm text-center">
                {error}
              </div>
            )}
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[var(--color-ink)]">
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[var(--color-accent)] focus:border-[var(--color-accent)] sm:text-sm font-sans"
                  placeholder="redaksi@bakungmedia.id"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[var(--color-ink)]">
                Password
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[var(--color-accent)] focus:border-[var(--color-accent)] sm:text-sm font-sans"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-[var(--color-accent)] focus:ring-[var(--color-accent)] border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-600">
                  Ingat saya
                </label>
              </div>
              <div className="text-sm">
                <a href="#" className="font-medium text-[var(--color-accent)] hover:text-orange-700 transition-colors">
                  Lupa password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-mono tracking-wider uppercase text-white bg-[var(--color-ink)] hover:bg-[#202020] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--color-ink)] transition-colors disabled:opacity-50"
              >
                {loading ? 'Memproses...' : 'Masuk ke Workspace'}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}

export default function AdminLogin() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-mono text-ink-muted uppercase tracking-widest">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
