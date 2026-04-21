'use client';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[var(--color-paper)] flex flex-col">
      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="w-full max-w-[520px]">
          {/* Hero Text */}
          <div className="text-center mb-8 sm:mb-10">
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[var(--color-ink)] tracking-tight mb-3">
              {title}
            </h1>
            <p className="text-[var(--color-ink-soft)] text-sm sm:text-base leading-relaxed max-w-[400px] mx-auto">
              {subtitle}
            </p>
          </div>

          {/* Auth Card */}
          <div className="bg-white p-6 sm:p-8 lg:p-10 border border-[var(--color-rule)]">
            {children}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[var(--color-rule)] py-6 px-4 sm:px-8">
        <div className="max-w-[520px] mx-auto text-center">
          <p className="text-[12px] text-[var(--color-ink-muted)]">
            &copy; {new Date().getFullYear()} Bakung Media. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
