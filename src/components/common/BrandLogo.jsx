import { useState } from 'react';
import { BUSINESS_INFO } from '../../utils/constants';

const DEFAULT_LOGO_PATH = '/assets/brand-logo-cropped.png';
const FALLBACK_LOGO_PATH = '/assets/brand-logo.png';

/**
 * Official Shivshambu Cab Kolhapur logo component.
 * Preserves original aspect ratio and supports dynamic `logoUrl` override from Firestore.
 */
export default function BrandLogo({
  logoUrl = '',
  businessName = BUSINESS_INFO.name,
  surface = 'light',
  variant,
  size = 'md',
  className = '',
}) {
  const [useFallback, setUseFallback] = useState(false);
  const isDarkSurface = surface === 'dark' || variant === 'light';

  const src = !useFallback && logoUrl ? logoUrl : !useFallback ? DEFAULT_LOGO_PATH : FALLBACK_LOGO_PATH;
  const heightClass = size === 'sm' ? 'h-9 sm:h-10' : size === 'lg' ? 'h-12 sm:h-14' : 'h-10 sm:h-11';

  const imgElement = (
    <img
      src={src}
      alt={businessName}
      onError={() => {
        if (!useFallback) setUseFallback(true);
      }}
      className={`${heightClass} w-auto object-contain select-none`}
    />
  );

  if (isDarkSurface) {
    return (
      <div
        className={`inline-flex items-center rounded-2xl bg-white px-3.5 py-2 shadow-sm ${className}`}
      >
        {imgElement}
      </div>
    );
  }

  return <div className={`inline-flex items-center ${className}`}>{imgElement}</div>;
}
