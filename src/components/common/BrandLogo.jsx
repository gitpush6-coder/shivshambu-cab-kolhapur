import { useState } from 'react';
import { BUSINESS_INFO } from '../../utils/constants';
import shivshambuCabLogo from '../../assets/brand/shivshambu-cab-logo.png';

const PREVIOUS_LOGO_PATH = '/assets/brand-logo-cropped.png';
const PREVIOUS_FALLBACK_PATH = '/assets/brand-logo.png';

/**
 * Official Shivshambu Cab Kolhapur logo component.
 * Uses the transparent `shivshambu-cab-logo.png` across header/admin surfaces,
 * and supports `logoVariant="footer"` to render the previous footer logo with high contrast.
 */
export default function BrandLogo({
  logoUrl = '',
  businessName = BUSINESS_INFO.name,
  logoVariant = 'default',
  size = 'md',
  className = '',
}) {
  const [useFallback, setUseFallback] = useState(false);
  const isFooterVariant = logoVariant === 'footer';

  const defaultSrc = isFooterVariant ? PREVIOUS_LOGO_PATH : shivshambuCabLogo;
  const fallbackSrc = isFooterVariant ? PREVIOUS_FALLBACK_PATH : PREVIOUS_LOGO_PATH;
  const src = !useFallback && logoUrl ? logoUrl : !useFallback ? defaultSrc : fallbackSrc;

  const heightClass =
    size === 'header'
      ? 'h-11 sm:h-[50px]'
      : size === 'sm'
        ? 'h-9 sm:h-10'
        : size === 'lg'
          ? 'h-12 sm:h-14'
          : 'h-10 sm:h-11';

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

  if (isFooterVariant) {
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
