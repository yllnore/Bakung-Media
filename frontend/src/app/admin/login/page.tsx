'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { adminSignIn, getAdminSession } from '@/lib/supabase/admin-auth';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true); // start true while checking existing session
  const [error, setError] = useState(searchParams.get('error') || '');

  // Auto-redirect if already have a valid session
  useEffect(() => {
    const checkExisting = async () => {
      try {
        const profile = await getAdminSession();
        if (profile) {
          router.replace(searchParams.get('redirect') || '/admin/dashboard');
          return;
        }
      } catch {
        // no-op — just show login form
      }
      setLoading(false);
    };
    checkExisting();
  }, [searchParams, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const redirectUrl = searchParams.get('redirect') || '/admin/dashboard';

    const { user, error: authError } = await adminSignIn(email, password);

    if (authError || !user) {
      setError(authError || 'Login gagal. Silakan coba lagi.');
      setLoading(false);
      return;
    }

    router.replace(redirectUrl);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center font-mono text-gray-400 uppercase tracking-widest">
        Memverifikasi sesi...
      </div>
    );
  }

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
              <div className="bg-red-50 text-red-700 p-3 rounded text-sm text-center border border-red-200">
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
                  autoComplete="email"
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
                  autoComplete="current-password"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[var(--color-accent)] focus:border-[var(--color-accent)] sm:text-sm font-sans"
                  placeholder="••••••••"
                />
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
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center font-mono text-gray-400 uppercase tracking-widest">
          Loading...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
