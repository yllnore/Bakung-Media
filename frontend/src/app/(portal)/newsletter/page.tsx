import NewsletterForm from '@/components/newsletter/NewsletterForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Newsletter | Bakung Media',
  description: 'Berlangganan newsletter Bakung Media untuk mendapatkan berita pilihan, opini terbaru, dan artikel unggulan langsung ke inbox Anda.',
};

const benefits = [
  {
    title: 'Ringkasan Berita Pilihan',
    description: 'Kurasi berita terpenting setiap hari, disajikan ringkas dan padat.',
  },
  {
    title: 'Artikel Unggulan',
    description: 'Akses prioritas ke artikel feature dan analisis mendalam mingguan.',
  },
  {
    title: 'Update Kategori Favorit',
    description: 'Pilih topik yang Anda minati dan dapatkan konten yang relevan.',
  },
];

export default function NewsletterPage() {
  return (
    <main className="min-h-screen bg-[var(--color-paper)]">
      {/* Hero Section */}
      <section className="bg-[var(--color-ink)] text-white py-16 sm:py-20 lg:py-24">
        <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.25em] text-[#888] mb-4 block">
            Newsletter Bakung Media
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight mb-4">
            Tetap Terhubung
          </h1>
          <p className="text-[#b0b0b0] text-base sm:text-lg leading-relaxed max-w-[560px] mx-auto">
            Dapatkan berita pilihan, opini terbaru, dan artikel unggulan langsung ke inbox Anda.
          </p>
        </div>
      </section>

      {/* Main Form Section */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="max-w-[600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white p-6 sm:p-10 lg:p-12 border border-[var(--color-rule)]">
            {/* Section Label */}
            <div className="mb-8">
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--color-ink-muted)] mb-2 block">
                Berlangganan
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-ink)]">
                Daftar Newsletter
              </h2>
            </div>

            {/* Form */}
            <NewsletterForm />
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="pb-16 sm:pb-20 lg:pb-24">
        <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border-t border-[var(--color-rule)] pt-12 sm:pt-16">
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[var(--color-ink)] mb-8 text-center">
              Apa yang Akan Anda Dapatkan?
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
              {benefits.map((benefit, index) => (
                <div key={index} className="text-center sm:text-left">
                  <div className="w-10 h-10 mx-auto sm:mx-0 mb-4 flex items-center justify-center bg-[var(--color-accent-pale)] text-[var(--color-accent)] font-display font-semibold text-lg">
                    {index + 1}
                  </div>
                  <h4 className="font-display text-base font-semibold text-[var(--color-ink)] mb-2">
                    {benefit.title}
                  </h4>
                  <p className="text-[13px] text-[var(--color-ink-soft)] leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
