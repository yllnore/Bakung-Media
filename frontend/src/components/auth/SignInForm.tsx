'use client';

import { useState } from 'react';
import Link from 'next/link';
import FormInput from './FormInput';

type FormStatus = 'idle' | 'loading' | 'error';

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

export default function SignInForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errors, setErrors] = useState<FormErrors>({});

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      setStatus('error');
      return;
    }

    setStatus('loading');

    // Simulate API call
    setTimeout(() => {
      // Simulate success (in real app, this would check credentials)
      console.log('Sign in:', { email, password, rememberMe });
      setStatus('idle');
      // Redirect would happen here
    }, 1500);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Email */}
      <FormInput
        id="email"
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={setEmail}
        error={errors.email}
        required
      />

      {/* Password */}
      <FormInput
        id="password"
        label="Password"
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={setPassword}
        error={errors.password}
        required
      />

      {/* Remember Me & Forgot Password */}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 border-[var(--color-rule)] text-[var(--color-accent)] focus:ring-[var(--color-accent)] rounded-none"
          />
          <span className="text-[13px] text-[var(--color-ink-soft)]">Remember me</span>
        </label>
        <Link
          href="/forgot-password"
          className="text-[13px] text-[var(--color-accent)] hover:text-[var(--color-accent-light)] transition-colors"
        >
          Forgot password?
        </Link>
      </div>

      {/* General Error */}
      {errors.general && (
        <div className="p-3 bg-[var(--color-accent-pale)] border border-[var(--color-accent)]/20 text-[var(--color-accent)] text-sm">
          {errors.general}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full py-3 bg-[var(--color-accent)] hover:bg-[var(--color-accent-light)] text-white font-medium tracking-wide transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {status === 'loading' ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Signing in...
          </span>
        ) : (
          'Sign In'
        )}
      </button>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[var(--color-rule)]" />
        </div>
        <div className="relative flex justify-center text-[12px] text-[var(--color-ink-muted)]">
          <span className="bg-white px-4">or</span>
        </div>
      </div>

      {/* Social Login */}
      <button
        type="button"
        onClick={() => {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
          window.location.href = `${apiUrl}/auth/google`;
        }}
        className="w-full py-3 border border-[var(--color-rule)] text-[var(--color-ink)] font-medium hover:bg-[var(--color-paper-warm)] transition-colors flex items-center justify-center gap-3 cursor-pointer relative z-10"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Continue with Google
      </button>

      {/* Sign Up Link */}
      <div className="text-center pt-2">
        <p className="text-[13px] text-[var(--color-ink-soft)]">
          Don&apos;t have an account?{' '}
          <Link
            href="/sign-up"
            className="text-[var(--color-accent)] hover:text-[var(--color-accent-light)] font-medium transition-colors"
          >
            Sign up
          </Link>
        </p>
      </div>
    </form>
  );
}
