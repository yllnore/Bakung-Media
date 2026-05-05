import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tentang Kami - Bakung Media',
  description: 'Mengenal lebih dekat Bakung Media, portal berita digital yang menghadirkan informasi jernih, terbuka, dan elegan bagi pembaca Indonesia.',
};

export default function TentangKamiPage() {
  const nilaiRedaksi = [
    { title: 'Akurat', desc: 'Menyajikan fakta yang terverifikasi.' },
    { title: 'Terbuka', desc: 'Memberikan ruang bagi ragam perspektif.' },
    { title: 'Relevan', desc: 'Fokus pada isu yang berdampak.' },
    { title: 'Bertanggung Jawab', desc: 'Berpegang pada etika jurnalistik.' }
  ];

  const kategori = ['Nasional', 'Daerah', 'Ekonomi', 'Teknologi', 'Lifestyle', 'Opini'];

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Section */}
      <section className="pt-16 pb-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-b border-rule">
        <div className="mb-8 font-mono text-xs tracking-widest uppercase text-ink-muted">
          <Link href="/" className="hover:text-accent transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-ink font-semibold">Tentang Kami</span>
        </div>
        <h1 className="font-display font-black text-5xl md:text-6xl text-ink mb-6 tracking-tight">
          Tentang Kami
        </h1>
        <p className="text-xl md:text-2xl font-serif text-ink-soft leading-relaxed">
          Bakung Media adalah portal berita digital yang menghadirkan informasi jernih, terbuka, dan elegan bagi pembaca Indonesia.
        </p>
      </section>

      {/* Profile Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="prose prose-lg max-w-none font-serif leading-relaxed text-ink-soft">
          <p className="mb-6">
            Sebagai portal berita digital yang terus berkembang, Bakung Media hadir dengan fokus utama menyajikan informasi yang aktual, relevan, dan mudah dipahami. Kami percaya bahwa setiap pembaca berhak mendapatkan akses terhadap berita yang tidak hanya cepat, tetapi juga berbobot dan terkurasi dengan baik.
          </p>
          <p>
            Dalam operasionalnya, Bakung Media memadukan tampilan editorial yang modern dan estetik di sisi publik, dengan sistem pengelolaan konten (CMS) internal yang efisien. Kombinasi ini memungkinkan redaksi kami untuk bekerja dengan tangkas sambil tetap mempertahankan standar visual premium yang memanjakan mata pembaca.
          </p>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-t border-rule">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Visi */}
          <div>
            <h2 className="font-display font-bold text-3xl text-ink mb-6">Visi</h2>
            <p className="font-serif text-lg text-ink-soft leading-relaxed italic border-l-4 border-accent pl-4">
              “Menjadi media digital yang informatif, terpercaya, dan mudah diakses oleh masyarakat.”
            </p>
          </div>
          
          {/* Misi */}
          <div>
            <h2 className="font-display font-bold text-3xl text-ink mb-6">Misi</h2>
            <ul className="space-y-4">
              {[
                'Menyajikan berita yang jelas dan mudah dipahami.',
                'Menghadirkan informasi dari berbagai kategori.',
                'Membangun pengalaman membaca yang nyaman.',
                'Mendukung pengelolaan konten melalui CMS yang rapi.'
              ].map((item, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="text-accent font-bold mr-3 mt-1">•</span>
                  <span className="font-serif text-lg text-ink-soft leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Nilai Redaksi */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <h2 className="font-display font-bold text-3xl text-ink mb-10 text-center">Nilai Redaksi</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {nilaiRedaksi.map((nilai, idx) => (
            <div key={idx} className="bg-paper-warm border border-rule p-8 text-center hover:bg-paper-dark transition-colors">
              <h3 className="font-display font-bold text-xl text-ink mb-2">{nilai.title}</h3>
              <p className="font-serif text-ink-muted text-sm">{nilai.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Kategori Liputan */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-t border-rule text-center">
        <h2 className="font-display font-bold text-3xl text-ink mb-8">Kategori Liputan</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {kategori.map((cat, idx) => (
            <Link 
              key={idx} 
              href={`/${cat.toLowerCase()}`}
              className="px-6 py-2 border border-rule text-ink-soft font-mono text-sm tracking-widest uppercase hover:bg-ink hover:text-paper transition-colors"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto text-center">
        <div className="bg-sidebar-bg text-sidebar-text p-12 shadow-xl">
          <h2 className="font-display font-bold text-3xl mb-6 text-white tracking-tight">Ikuti perkembangan berita terbaru dari Bakung Media.</h2>
          <Link 
            href="/"
            className="inline-block bg-accent hover:bg-accent-light text-white font-mono text-sm tracking-widest uppercase px-8 py-4 transition-colors"
          >
            Baca Artikel Terbaru
          </Link>
        </div>
      </section>
    </div>
  );
}
