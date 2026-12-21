import React, { useState } from 'react';
import { SceneIllustration } from './Illustrations';

interface EditorialImageProps {
  src?: string;
  alt: string;
  fallbackScene?: string;
  fallbackLabel?: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Resilient editorial media container that falls back to a styled
 * custom SVG scene if an image asset is missing or fails to load.
 */
export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  fallbackScene = 'study',
  fallbackLabel,
  className = '',
  imgClassName = '',
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center gap-2 bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <SceneIllustration scene={fallbackScene} className="w-16 h-16" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-[var(--ink-secondary)] px-3 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[var(--surface-subtle)] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
