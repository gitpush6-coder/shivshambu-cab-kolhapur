import { useState } from 'react';
import { ImageOff } from 'lucide-react';

/**
 * External image component with loading skeleton and graceful fallback.
 * Prevents broken image icons when external URLs are missing or fail to load.
 */
export default function SmartImage({
  src = '',
  alt = '',
  className = '',
  containerClassName = '',
  fallbackIcon: FallbackIcon = ImageOff,
  fallbackText = 'Image unavailable',
  priority = false,
}) {
  const [loadedSrc, setLoadedSrc] = useState('');
  const [errorSrc, setErrorSrc] = useState('');

  const status = !src || errorSrc === src ? 'error' : loadedSrc === src ? 'loaded' : 'loading';

  if (status === 'error') {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#FAF7FC] text-[#292929] ${containerClassName} ${className}`}
        role="img"
        aria-label={alt || fallbackText}
      >
        <FallbackIcon className="mb-1.5 h-8 w-8 text-[#3B0764]/50" />
        <span className="text-sm font-normal">{fallbackText}</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#FAF7FC] ${containerClassName}`}>
      {status === 'loading' && (
        <div className="absolute inset-0 animate-pulse bg-[#E9E3EF]" aria-hidden="true" />
      )}
      <img
        key={src}
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setLoadedSrc(src)}
        onError={() => setErrorSrc(src)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          status === 'loaded' ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
}
