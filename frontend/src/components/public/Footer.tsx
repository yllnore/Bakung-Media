import React from 'react';
import Link from 'next/link';
import { AtSign, Globe, X as XIcon } from 'lucide-react';

export default function Footer() {
  const categories = ['Nasional', 'Daerah', 'Ekonomi', 'Teknologi', 'Lifestyle', 'Opini'];
  const info = ['Tentang Kami', 'Kontak', 'Kebijakan Privasi', 'Disclaimer', 'Pedoman Media Siber'];

  return (
    <footer className="bg-sidebar-bg text-sidebar-text py-12 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Logo & Desc */}
          <div className="md:col-span-2">
            <Link href="/" className="font-display font-black text-3xl tracking-tighter text-white mb-4 block">
              Bakung<span className="text-sidebar-accent">Media.</span>
            </Link>
            <p className="text-sidebar-muted font-serif text-sm max-w-sm mb-6 leading-relaxed">
              Portal berita digital & CMS internal redaksi. Menghadirkan jurnalisme yang jernih, terbuka, dan elegan setiap hari.
            </p>
            <div className="flex space-x-4">
              <Link href="#" className="w-8 h-8 rounded-full bg-sidebar-hover flex items-center justify-center text-sidebar-muted hover:text-white hover:bg-sidebar-accent transition-colors cursor-pointer" aria-label="X / Twitter">
                <XIcon size={16} />
              </Link>
              <Link href="#" className="w-8 h-8 rounded-full bg-sidebar-hover flex items-center justify-center text-sidebar-muted hover:text-white hover:bg-sidebar-accent transition-colors cursor-pointer" aria-label="Facebook">
                <Globe size={16} />
              </Link>
              <Link href="#" className="w-8 h-8 rounded-full bg-sidebar-hover flex items-center justify-center text-sidebar-muted hover:text-white hover:bg-sidebar-accent transition-colors cursor-pointer" aria-label="Instagram">
                <AtSign size={16} />
              </Link>
            </div>
          </div>

          {/* Nav Categories */}
          <div>
            <h4 className="font-mono text-xs tracking-widest uppercase text-sidebar-accent mb-4">Kategori</h4>
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li key={cat}>
                  <Link href={`/${cat.toLowerCase()}`} className="text-sm text-sidebar-muted hover:text-white transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info Links */}
          <div>
            <h4 className="font-mono text-xs tracking-widest uppercase text-sidebar-accent mb-4">Informasi</h4>
            <ul className="space-y-2">
              {info.map((item) => (
                <li key={item}>
                  <Link href={`/${item.toLowerCase().replace(/\s+/g, '-')}`} className="text-sm text-sidebar-muted hover:text-white transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-sidebar-hover flex flex-col md:flex-row justify-between items-center text-xs text-sidebar-muted font-mono">
          <p>© {new Date().getFullYear()} Bakung Media. All rights reserved.</p>
          <p className="mt-4 md:mt-0">Made with ❤️ in Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
