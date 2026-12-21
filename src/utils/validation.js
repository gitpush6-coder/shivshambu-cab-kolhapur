/**
 * Validates and normalizes an Indian mobile number.
 * Accepts:
 *  - 10 digits starting with 6, 7, 8, or 9
 *  - Optional `+91` country code followed by those 10 digits
 *  - Harmless formatting characters: spaces, hyphens, parentheses
 * Returns the normalized 10-digit string (e.g. "9876543210"), or null if invalid.
 */
export function normalizeIndianMobile(raw) {
  if (raw === null || raw === undefined) return null;
  const compact = String(raw).trim().replace(/[\s()-]/g, '');
  if (!compact) return null;

  let candidate = compact;
  if (compact.startsWith('+91')) {
    candidate = compact.slice(3);
  } else if (compact.startsWith('+')) {
    return null;
  }

  return /^[6-9]\d{9}$/.test(candidate) ? candidate : null;
}

export function isValidIndianMobile(raw) {
  return Boolean(normalizeIndianMobile(raw));
}

/**
 * Formats a configured WhatsApp number into a safe `https://wa.me/91...` URL.
 * Accepts a valid 10-digit Indian mobile number, `+91` equivalent, or `91` + 10 digits.
 * Returns empty string if empty or invalid.
 */
export function formatWhatsAppUrl(raw) {
  if (raw === null || raw === undefined) return '';
  const compact = String(raw).trim().replace(/[\s()-]/g, '');
  if (!compact) return '';

  const normalized10 = normalizeIndianMobile(compact);
  if (normalized10) {
    return `https://wa.me/91${normalized10}`;
  }

  if (/^91[6-9]\d{9}$/.test(compact)) {
    return `https://wa.me/${compact}`;
  }

  return '';
}
