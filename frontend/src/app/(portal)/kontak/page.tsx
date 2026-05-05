'use client';

import React from 'react';
import Link from 'next/link';

export default function KontakPage() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Fungsi pengiriman pesan sedang dalam tahap pengembangan.');
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Section */}
      <section className="pt-16 pb-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto border-b border-rule">
        <div className="mb-8 font-mono text-xs tracking-widest uppercase text-ink-muted">
          <Link href="/" className="hover:text-accent transition-colors">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-ink font-semibold">Kontak</span>
        </div>
        <h1 className="font-display font-black text-5xl md:text-6xl text-ink mb-6 tracking-tight">
          Kontak
        </h1>
        <p className="text-xl md:text-2xl font-serif text-ink-soft leading-relaxed">
          Hubungi redaksi Bakung Media untuk informasi, kerja sama, koreksi berita, atau pertanyaan lainnya.
        </p>
      </section>

      {/* Main Content */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          
          {/* Info Panel (Sidebar) */}
          <div className="lg:col-span-1 space-y-12">
            
            {/* Contact Information */}
            <div>
              <h2 className="font-display font-bold text-2xl text-ink mb-6 pb-2 border-b-2 border-accent inline-block">
                Informasi Kontak
              </h2>
              <ul className="space-y-6 font-serif text-ink-soft">
                <li>
                  <strong className="block text-sm font-mono tracking-widest uppercase text-ink mb-1">Email Redaksi</strong>
                  <a href="mailto:redaksi@bakungmedia.id" className="hover:text-accent transition-colors">redaksi@bakungmedia.id</a>
                </li>
                <li>
                  <strong className="block text-sm font-mono tracking-widest uppercase text-ink mb-1">Email Kerja Sama</strong>
                  <a href="mailto:kerja.sama@bakungmedia.id" className="hover:text-accent transition-colors">kerja.sama@bakungmedia.id</a>
                </li>
                <li>
                  <strong className="block text-sm font-mono tracking-widest uppercase text-ink mb-1">Telepon</strong>
                  <span>+62 812-3456-7890</span>
                </li>
                <li>
                  <strong className="block text-sm font-mono tracking-widest uppercase text-ink mb-1">Lokasi</strong>
                  <span>Samarinda, Kalimantan Timur, Indonesia</span>
                </li>
              </ul>
            </div>

            {/* Jam Operasional */}
            <div className="bg-paper-warm p-6 border border-rule">
              <h2 className="font-display font-bold text-xl text-ink mb-4">Jam Operasional</h2>
              <ul className="space-y-3 font-serif text-ink-soft text-sm">
                <li className="flex justify-between">
                  <span>Senin - Jumat</span>
                  <span className="font-mono">09.00 - 17.00 WITA</span>
                </li>
                <li className="flex justify-between border-t border-rule pt-3">
                  <span>Sabtu</span>
                  <span className="font-mono">09.00 - 14.00 WITA</span>
                </li>
                <li className="flex justify-between border-t border-rule pt-3 text-accent font-semibold">
                  <span>Minggu & Libur</span>
                  <span className="font-mono">Tutup</span>
                </li>
              </ul>
            </div>
            
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <h2 className="font-display font-bold text-3xl text-ink mb-8">Kirim Pesan</h2>
            <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 border border-rule shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-mono text-ink-soft mb-2">Nama Lengkap</label>
                  <input 
                    type="text" 
                    id="name" 
                    required 
                    className="w-full px-4 py-3 bg-paper border border-rule focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors font-serif text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-mono text-ink-soft mb-2">Alamat Email</label>
                  <input 
                    type="email" 
                    id="email" 
                    required 
                    className="w-full px-4 py-3 bg-paper border border-rule focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors font-serif text-ink"
                  />
                </div>
              </div>

              {/* Kategori Pesan / Subjek */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="category" className="block text-sm font-mono text-ink-soft mb-2">Kategori Pesan</label>
                  <div className="relative">
                    <select 
                      id="category" 
                      required
                      className="w-full px-4 py-3 bg-paper border border-rule focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors font-serif text-ink appearance-none cursor-pointer"
                    >
                      <option value="">-- Pilih Kategori --</option>
                      <option value="Koreksi Berita">Koreksi Berita</option>
                      <option value="Kerja Sama">Kerja Sama</option>
                      <option value="Iklan/Sponsor">Iklan/Sponsor</option>
                      <option value="Pertanyaan Umum">Pertanyaan Umum</option>
                    </select>
                    {/* Custom Dropdown Arrow */}
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-ink-soft">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                      </svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="subject" className="block text-sm font-mono text-ink-soft mb-2">Subjek</label>
                  <input 
                    type="text" 
                    id="subject" 
                    required 
                    className="w-full px-4 py-3 bg-paper border border-rule focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors font-serif text-ink"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-mono text-ink-soft mb-2">Pesan Anda</label>
                <textarea 
                  id="message" 
                  rows={6} 
                  required 
                  className="w-full px-4 py-3 bg-paper border border-rule focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition-colors font-serif text-ink resize-y"
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="w-full md:w-auto px-8 py-4 bg-ink hover:bg-sidebar-hover text-white font-mono text-sm tracking-widest uppercase transition-colors"
              >
                Kirim Pesan
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* CTA Penutup */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="bg-paper-warm p-8 border-l-4 border-accent">
          <p className="font-serif text-lg text-ink-soft leading-relaxed italic">
            “Untuk pertanyaan seputar artikel, sertakan judul atau tautan berita agar tim redaksi dapat menindaklanjuti dengan cepat.”
          </p>
        </div>
      </section>
    </div>
  );
}
