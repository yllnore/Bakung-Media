'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Menu, Search, X } from 'lucide-react';
import OverlayMenu, { type MenuItem, defaultSocialItems } from './OverlayMenu';
import SearchOverlay from './SearchOverlay';

gsap.registerPlugin(ScrollTrigger);

const topCategories = [
  { name: 'BERANDA', slug: '/' },
  { name: 'NASIONAL', slug: '/nasional' },
  { name: 'DAERAH', slug: '/daerah' },
  { name: 'EKONOMI', slug: '/ekonomi' },
  { name: 'TEKNOLOGI', slug: '/teknologi' },
  { name: 'OPINI', slug: '/opini' },
  { name: 'FEATURE', slug: '/feature' },
];

const overlayMainMenu: MenuItem[] = [
  { label: 'Beranda', href: '/' },
  { label: 'Nasional', href: '/nasional' },
  { label: 'Daerah', href: '/daerah' },
  { label: 'Ekonomi', href: '/ekonomi' },
  { label: 'Teknologi', href: '/teknologi' },
  { label: 'Opini', href: '/opini' },
  { label: 'Feature', href: '/feature' },
];

const overlayCategoryMenu: MenuItem[] = [
  { label: 'Nasional', href: '/nasional' },
  { label: 'Daerah', href: '/daerah' },
  { label: 'Ekonomi', href: '/ekonomi' },
  { label: 'Teknologi', href: '/teknologi' },
  { label: 'Lifestyle', href: '/lifestyle' },
  { label: 'Opini', href: '/opini' },
  { label: 'Feature', href: '/feature' },
];

const overlayCompanyMenu: MenuItem[] = [
  { label: 'Tentang Kami', href: '/tentang-kami' },
  { label: 'Kontak', href: '/kontak' },
];

const overlayUtilityMenu: MenuItem[] = [
  { label: 'Sign In', href: '/sign-in' },
  { label: 'Newsletter', href: '/newsletter' },
  { label: 'CMS / Admin Panel', href: '/admin/dashboard' },
];

export default function Header() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const topRowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const navContainerRef = useRef<HTMLElement>(null);
  const isScrolled = useRef(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const collapseHeader = useCallback(() => {
    gsap.to(topRowRef.current, {
      height: 60,
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(logoRef.current, {
      scale: 0.65,
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(navContainerRef.current, {
      height: 0,
      opacity: 0,
      y: -15,
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(document.documentElement, {
      '--header-offset': '64px',
      duration: 0.4,
      ease: 'power2.out',
    });
  }, []);

  const expandHeader = useCallback(() => {
    gsap.to(topRowRef.current, {
      height: 100,
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(logoRef.current, {
      scale: 1,
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(navContainerRef.current, {
      height: 48,
      opacity: 1,
      y: 0,
      duration: 0.4,
      ease: 'power2.out',
    });
    gsap.to(document.documentElement, {
      '--header-offset': '148px',
      duration: 0.4,
      ease: 'power2.out',
    });
  }, []);

  useEffect(() => {
    gsap.set(document.documentElement, { '--header-offset': '148px' });

    const trigger = ScrollTrigger.create({
      start: 24,
      onEnter: () => {
        isScrolled.current = true;
        collapseHeader();
      },
      onLeaveBack: () => {
        isScrolled.current = false;
        expandHeader();
      },
    });

    if (window.scrollY > 24) {
      isScrolled.current = true;
      collapseHeader();
    } else {
      isScrolled.current = false;
      expandHeader();
    }

    return () => trigger.kill();
  }, [collapseHeader, expandHeader]);

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      // Restore header offset based on scroll state
      gsap.to(document.documentElement, {
        '--header-offset': isScrolled.current ? '64px' : '148px',
        duration: 0.4,
        ease: 'power2.out',
      });
      return;
    }

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${Math.max(scrollbarWidth, 0)}px`;

    // Update header offset to exclude secondary nav when menu is open
    gsap.to(document.documentElement, {
      '--header-offset': isScrolled.current ? '60px' : '100px',
      duration: 0.3,
      ease: 'power2.out',
    });

    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      // Restore header offset when cleanup runs
      gsap.to(document.documentElement, {
        '--header-offset': isScrolled.current ? '64px' : '148px',
        duration: 0.3,
        ease: 'power2.out',
      });
    };
  }, [isMenuOpen]);

  return (
    <>
      <OverlayMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        mainMenuItems={overlayMainMenu}
        categoryMenuItems={overlayCategoryMenu}
        companyMenuItems={overlayCompanyMenu}
        utilityItems={overlayUtilityMenu}
        socialItems={defaultSocialItems}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />

      <div className="h-[var(--header-offset,148px)] transition-[height] duration-300" />

      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-[100] bg-[#111111] text-white border-b border-[#333] tracking-wide"
      >
        <div
          ref={topRowRef}
          className="flex items-center justify-between px-4 lg:px-8 border-b border-[#333] overflow-hidden relative z-10 bg-[#111111] gap-3"
          style={{ height: 100 }}
        >
          <div className="flex-1 flex justify-start min-w-0">
            <button
              type="button"
              aria-label={isMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              onClick={() => { setIsMenuOpen((prev) => !prev); setIsSearchOpen(false); }}
              className="inline-flex items-center justify-center h-10 w-10 text-white hover:text-gray-300 transition-colors"
            >
              {isMenuOpen ? <X size={26} strokeWidth={1.5} /> : <Menu size={26} strokeWidth={1.5} />}
            </button>
          </div>

          <div className="flex-1 flex justify-center min-w-0">
            <Link
              href="/"
              ref={logoRef}
              className="font-display font-black text-[2rem] sm:text-4xl whitespace-nowrap transform origin-center tracking-tighter"
            >
              Bakung<span className="text-[#ff3b30]">Media.</span>
            </Link>
          </div>

          <div className="flex-1 flex justify-end items-center gap-4 lg:gap-5 text-[10px] font-mono font-bold tracking-[0.15em] uppercase min-w-0">
            {!isMenuOpen && (
              <>
                <Link href="/newsletter" className="hidden lg:inline hover:text-gray-400 transition-colors">
                  Newsletter
                </Link>
                <Link href="/sign-in" className="hidden lg:inline hover:text-gray-400 transition-colors">
                  Sign In
                </Link>
                <button type="button" aria-label="Cari artikel" onClick={() => { setIsSearchOpen((prev) => !prev); setIsMenuOpen(false); }} className="hover:text-gray-400 transition-colors">
                  <Search size={22} strokeWidth={1.5} />
                </button>
              </>
            )}
          </div>
        </div>

        {!isMenuOpen && (
          <nav
            ref={navContainerRef}
            className="flex justify-start md:justify-center overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] origin-top relative -z-10 bg-[#111111]"
            style={{ height: 48, opacity: 1, transform: 'translateY(0px)' }}
          >
            <ul className="flex items-center px-4 lg:px-8 h-12 space-x-6 sm:space-x-10 text-[11px] font-mono font-bold tracking-[0.2em] uppercase">
              {topCategories.map((cat) => {
                const isActive = pathname === cat.slug;
                return (
                  <li key={cat.slug} className="flex-shrink-0 relative h-full flex items-center">
                    <Link
                      href={cat.slug}
                      className={`hover:text-white transition-colors h-full flex items-center border-b-2 mt-[2px] ${
                        isActive
                          ? 'border-white text-white'
                          : 'border-transparent text-gray-400'
                      }`}
                    >
                      {cat.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
