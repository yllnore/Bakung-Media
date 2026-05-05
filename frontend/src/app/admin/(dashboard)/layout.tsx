'use client';

import React, { useEffect, useState, createContext, useContext } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { adminSignOut, getAdminSession, type AdminProfile } from '@/lib/supabase/admin-auth';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

interface AdminAuthContextType {
  user: AdminProfile | null;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType>({
  user: null,
  logout: async () => {},
});

export const useAdminAuth = () => useContext(AdminAuthContext);

// Re-export AdminUser type under the same name so existing imports don't break
export type { AdminProfile as AdminUser };

const sidebarItems = [
  {
    section: 'Konten',
    items: [
      { label: 'Dashboard', href: '/admin/dashboard' },
      { label: 'Artikel', href: '/admin/artikel' },
      { label: 'Kategori', href: '/admin/kategori' },
      { label: 'Media Library', href: '/admin/media' },
    ],
  },
  {
    section: 'Administrasi',
    items: [
      { label: 'Pengguna', href: '/admin/pengguna' },
      { label: 'Audit Log', href: '/admin/audit-log' },
      { label: 'Pengaturan Global', href: '/admin/pengaturan' },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      try {
        const profile = await getAdminSession();
        if (!isMounted) return;

        if (!profile) {
          router.push(`/admin/login?redirect=${encodeURIComponent(pathname)}`);
          return;
        }

        setUser(profile);
      } catch (err) {
        console.error('Session validation failed:', err);
        if (isMounted) {
          router.push(
            `/admin/login?error=${encodeURIComponent('Sesi Anda telah berakhir. Silakan login kembali.')}`
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    verifySession();

    // Listen for Supabase auth state changes (token refresh, sign-out from another tab, etc.)
    let unsubscribe = () => {};
    if (isSupabaseConfigured) {
      const { data: listener } = supabase.auth.onAuthStateChange(async (event: string) => {
        if (event === 'SIGNED_OUT') {
          setUser(null);
          router.push('/admin/login');
        } else if (event === 'TOKEN_REFRESHED') {
          // Re-validate profile after token refresh
          const profile = await getAdminSession();
          if (isMounted) setUser(profile);
        }
      });
      unsubscribe = () => listener.subscription.unsubscribe();
    }

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [pathname, router]);

  const logout = async () => {
    await adminSignOut();
    setUser(null);
    router.push('/admin/login');
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-sidebar-bg flex flex-col items-center justify-center font-mono text-sidebar-muted uppercase tracking-widest gap-4">
        <div className="animate-spin w-8 h-8 border-2 border-sidebar-accent border-t-transparent rounded-full" />
        Verifying Session...
      </div>
    );
  }

  const isActive = (href: string) => {
    if (href === '/admin/dashboard')
      return pathname === '/admin/dashboard' || pathname === '/admin' || pathname === '/admin/';
    return pathname.startsWith(href);
  };

  const breadcrumb = () => {
    const match = sidebarItems.flatMap((s) => s.items).find((i) => isActive(i.href));
    return match ? match.label : 'Dashboard';
  };

  return (
    <AdminAuthContext.Provider value={{ user, logout }}>
      <div className="min-h-screen bg-sidebar-bg flex font-sans text-sidebar-text">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 border-r border-sidebar-hover h-screen sticky top-0 flex flex-col">
          <div className="p-6 border-b border-sidebar-hover flex-shrink-0">
            <Link
              href="/admin/dashboard"
              className="font-display font-black text-2xl text-white tracking-tighter block"
            >
              Bakung<span className="text-sidebar-accent">Media.</span>
              <span className="text-xs uppercase tracking-widest font-mono text-sidebar-muted block mt-1">
                Workspace
              </span>
            </Link>
          </div>

          <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
            {sidebarItems.map((section) => (
              <div key={section.section} className="mb-8">
                <div
                  className={`px-6 mb-2 text-xs font-mono uppercase tracking-widest flex items-center gap-2 ${
                    section.section === 'Konten' ? 'text-sidebar-accent' : 'text-amber-500'
                  }`}
                >
                  <span
                    className={`w-1 h-1 rounded-full ${
                      section.section === 'Konten' ? 'bg-sidebar-accent' : 'bg-amber-500'
                    }`}
                  />
                  {section.section}
                </div>
                <ul className="space-y-1">
                  {section.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center px-6 py-2 text-sm border-l-2 transition-colors ${
                          isActive(item.href)
                            ? `text-white bg-sidebar-hover ${
                                section.section === 'Konten'
                                  ? 'border-sidebar-accent'
                                  : 'border-amber-500'
                              }`
                            : 'text-sidebar-muted hover:text-white hover:bg-sidebar-hover border-transparent'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          {/* User info + logout */}
          <div className="p-6 border-t border-sidebar-hover flex-shrink-0">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 rounded-full bg-sidebar-hover flex items-center justify-center text-xs font-mono text-white uppercase flex-shrink-0">
                {user.displayName.substring(0, 2)}
              </div>
              <div className="overflow-hidden">
                <div className="text-sm text-white truncate font-medium">{user.displayName}</div>
                <div className="text-xs text-sidebar-muted font-mono truncate">
                  {user.email}
                </div>
                <div className="text-xs text-amber-400 font-mono capitalize">
                  {user.role.replace(/_/g, ' ')}
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full py-2 px-3 flex items-center justify-center gap-2 text-xs font-mono tracking-widest uppercase text-sidebar-muted hover:text-white border border-sidebar-hover hover:border-sidebar-accent rounded transition-colors"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-h-0 bg-[#f7f5f2]">
          {/* Topbar */}
          <header className="h-16 bg-white border-b border-rule flex items-center justify-between px-8 flex-shrink-0 sticky top-0 z-10 text-ink">
            <div className="font-mono text-sm tracking-widest uppercase text-ink-muted">
              <span className="text-accent">Workspace</span> / {breadcrumb()}
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="text-sm font-mono text-ink-soft hover:text-accent border border-rule px-3 py-1 rounded transition-colors"
              >
                View Site &rarr;
              </Link>
              <Link
                href="/admin/artikel/baru"
                className="text-sm font-mono text-white bg-ink hover:bg-ink-soft px-3 py-1 rounded transition-colors"
              >
                + Tulis Artikel
              </Link>
            </div>
          </header>

          {/* Dynamic Content */}
          <main className="flex-1 overflow-y-auto p-8 custom-scrollbar text-ink">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>
        </div>
      </div>
    </AdminAuthContext.Provider>
  );
}
