'use client';

import React, { useLayoutEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const sidebarItems = [
  { section: 'Konten', items: [
    { label: 'Dashboard', href: '/admin/dashboard' },
    { label: 'Artikel', href: '/admin/artikel' },
    { label: 'Kategori', href: '/admin/kategori' },
    { label: 'Media Library', href: '/admin/media' },
  ]},
  { section: 'Administrasi', items: [
    { label: 'Pengguna', href: '/admin/pengguna' },
    { label: 'Audit Log', href: '/admin/audit-log' },
    { label: 'Pengaturan Global', href: '/admin/pengaturan' },
  ]},
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useLayoutEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      const redirectUrl = `/admin/login?redirect=${encodeURIComponent(pathname)}`;
      router.push(redirectUrl);
    } else {
      setAuthorized(true);
    }
  }, [pathname, router]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-sidebar-bg flex items-center justify-center font-mono text-sidebar-muted uppercase tracking-widest">
        Verifying Session...
      </div>
    );
  }

  const isActive = (href: string) => {
    if (href === '/admin/dashboard') return pathname === '/admin/dashboard' || pathname === '/admin' || pathname === '/admin/';
    return pathname.startsWith(href);
  };

  const breadcrumb = () => {
    const match = sidebarItems.flatMap(s => s.items).find(i => isActive(i.href));
    return match ? match.label : 'Dashboard';
  };

  return (
    <div className="min-h-screen bg-sidebar-bg flex font-sans text-sidebar-text">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-sidebar-hover h-screen sticky top-0 flex flex-col">
        <div className="p-6 border-b border-sidebar-hover flex-shrink-0">
          <Link href="/admin/dashboard" className="font-display font-black text-2xl text-white tracking-tighter block">
            Bakung<span className="text-sidebar-accent">Media.</span>
            <span className="text-xs uppercase tracking-widest font-mono text-sidebar-muted block mt-1">Workspace</span>
          </Link>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          {sidebarItems.map((section) => (
            <div key={section.section} className="mb-8">
              <div className={`px-6 mb-2 text-xs font-mono uppercase tracking-widest flex items-center gap-2 ${
                section.section === 'Konten' ? 'text-sidebar-accent' : 'text-amber-500'
              }`}>
                <span className={`w-1 h-1 rounded-full ${
                  section.section === 'Konten' ? 'bg-sidebar-accent' : 'bg-amber-500'
                }`}></span>
                {section.section}
              </div>
              <ul className="space-y-1">
                {section.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center px-6 py-2 text-sm border-l-2 transition-colors ${
                        isActive(item.href)
                          ? `text-white bg-sidebar-hover ${section.section === 'Konten' ? 'border-sidebar-accent' : 'border-amber-500'}`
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

        <div className="p-6 border-t border-sidebar-hover flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-sidebar-hover flex items-center justify-center text-xs font-mono text-white">EA</div>
            <div className="overflow-hidden">
              <div className="text-sm text-white truncate">Editor Admin</div>
              <div className="text-xs text-sidebar-muted font-mono truncate">Role: Admin</div>
            </div>
          </div>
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
            <Link href="/" className="text-sm font-mono text-ink-soft hover:text-accent border border-rule px-3 py-1 rounded transition-colors">
              View Site &rarr;
            </Link>
            <Link href="/admin/artikel/baru" className="text-sm font-mono text-white bg-ink hover:bg-ink-soft px-3 py-1 rounded transition-colors">
              + Tulis Artikel
            </Link>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto p-8 custom-scrollbar text-ink">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
