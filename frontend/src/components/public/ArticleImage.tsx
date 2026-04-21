import React from 'react';
import { PLACEHOLDER_IMAGE, type FeaturedImage } from '@/lib/admin-data';

interface ArticleImageProps {
  image?: FeaturedImage | null;
  alt?: string;
  className?: string;
  aspectRatio?: string;
  priority?: boolean;
}

export default function ArticleImage({
  image,
  alt = '',
  className = '',
  aspectRatio = 'aspect-video',
  priority = false,
}: ArticleImageProps) {
  const src = image?.url || PLACEHOLDER_IMAGE;
  const imgAlt = image?.alt || alt || 'Article image';

  return (
    <div className={`relative overflow-hidden bg-paper-dark ${aspectRatio} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={imgAlt}
        loading={priority ? 'eager' : 'lazy'}
        className="w-full h-full object-cover"
      />
      {/* Subtle gradient overlay for depth */}
      {!image && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            className="w-10 h-10 text-ink-muted/30"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
