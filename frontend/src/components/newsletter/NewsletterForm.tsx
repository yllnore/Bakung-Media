'use client';

import { useState } from 'react';

const topicOptions = [
  { id: 'nasional', label: 'Nasional' },
  { id: 'daerah', label: 'Daerah' },
  { id: 'ekonomi', label: 'Ekonomi' },
  { id: 'teknologi', label: 'Teknologi' },
  { id: 'lifestyle', label: 'Lifestyle' },
  { id: 'opini', label: 'Opini' },
];

type FormStatus = 'idle' | 'loading' | 'success' | 'error';

interface NewsletterFormProps {
  variant?: 'default' | 'compact';
}

export default function NewsletterForm({ variant = 'default' }: NewsletterFormProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const isCompact = variant === 'compact';

  const toggleTopic = (topicId: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicId)
        ? prev.filter((t) => t !== topicId)
        : [...prev, topicId]
    );
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setStatus('error');
      setErrorMessage('Alamat email wajib diisi.');
      return;
    }

    if (!validateEmail(email)) {
      setStatus('error');
      setErrorMessage('Alamat email tidak valid.');
      return;
    }

    setStatus('loading');

    // Simulate API call
    setTimeout(() => {
      setStatus('success');
      setEmail('');
      setName('');
      setSelectedTopics([]);
    }, 1500);
  };

  if (status === 'success') {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[var(--color-accent-pale)] flex items-center justify-center">
          <svg
            className="w-8 h-8 text-[var(--color-accent)]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h3 className="font-display text-2xl font-semibold text-[var(--color-ink)] mb-3">
          Berhasil!
        </h3>
        <p className="text-[var(--color-ink-soft)] leading-relaxed">
          Terima kasih telah berlangganan. Kami akan mengirimkan update terbaru ke{' '}
          <span className="text-[var(--color-ink)] font-medium">{email}</span>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Email Field */}
      <div>
        <label
          htmlFor="email"
          className="block text-[11px] font-mono uppercase tracking-[0.15em] text-[var(--color-ink-muted)] mb-2"
        >
          Alamat Email <span className="text-[var(--color-accent)]">*</span>
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
          className="w-full px-4 py-3 bg-transparent border border-[var(--color-rule)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
        />
      </div>

      {/* Name Field (Optional) */}
      <div>
        <label
          htmlFor="name"
          className="block text-[11px] font-mono uppercase tracking-[0.15em] text-[var(--color-ink-muted)] mb-2"
        >
          Nama <span className="text-[var(--color-ink-soft)]">(opsional)</span>
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama Anda"
          className="w-full px-4 py-3 bg-transparent border border-[var(--color-rule)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
        />
      </div>

      {/* Topic Preferences (Optional) - Only show in default variant */}
      {!isCompact && (
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-[0.15em] text-[var(--color-ink-muted)] mb-3">
            Pilihan Topik <span className="text-[var(--color-ink-soft)]">(opsional)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {topicOptions.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => toggleTopic(topic.id)}
                className={`px-3 py-1.5 text-[12px] transition-all duration-200 ${
                  selectedTopics.includes(topic.id)
                    ? 'bg-[var(--color-accent)] text-white'
                    : 'bg-[var(--color-tag-bg)] text-[var(--color-tag-text)] hover:bg-[var(--color-paper-dark)]'
                }`}
              >
                {topic.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Error Message */}
      {status === 'error' && (
        <div className="flex items-center gap-2 text-[var(--color-accent)] text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {errorMessage}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full sm:w-auto px-8 py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-light)] text-white font-medium tracking-wide transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {status === 'loading' ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Mengirim...
          </span>
        ) : (
          'Berlangganan'
        )}
      </button>

      {/* Trust Text */}
      <p className="text-[12px] text-[var(--color-ink-muted)] leading-relaxed">
        Kami tidak mengirim spam. Anda bisa berhenti berlangganan kapan saja.
      </p>
    </form>
  );
}
