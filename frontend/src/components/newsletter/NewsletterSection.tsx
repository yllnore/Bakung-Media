'use client';

import NewsletterForm from './NewsletterForm';

export default function NewsletterSection() {
  return (
    <section className="bg-[var(--color-paper-warm)] py-16 sm:py-20 lg:py-24">
      <div className="max-w-[720px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.25em] text-[var(--color-ink-muted)] mb-3 block">
            Newsletter
          </span>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[var(--color-ink)] tracking-tight mb-3">
            Tetap Terinformasi
          </h2>
          <p className="text-[var(--color-ink-soft)] text-sm sm:text-base leading-relaxed max-w-[480px] mx-auto">
            Dapatkan update terbaru dari Bakung Media langsung ke inbox Anda.
          </p>
        </div>

        {/* Form */}
        <div className="bg-white p-6 sm:p-8 border border-[var(--color-rule)]">
          <NewsletterForm variant="compact" />
        </div>
      </div>
    </section>
  );
}
