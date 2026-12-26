import { FLEET_MODELS } from './constants';

const VALID_DATA_URL_REGEX = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/i;

/**
 * Resolves a vehicle's display image URL.
 * Priority:
 * 1. Valid compressed Base64 `imageDataUrl` uploaded in Admin
 * 2. Valid external HTTPS URL or local `/assets/...` path in `imageUrl`
 * 3. Matching `FLEET_MODELS` local asset by case-insensitive vehicle name
 */
export function resolveVehicleImage(vehicle) {
  if (typeof vehicle?.imageDataUrl === 'string') {
    const dataUrl = vehicle.imageDataUrl.trim();
    if (VALID_DATA_URL_REGEX.test(dataUrl)) {
      return dataUrl;
    }
  }
  if (typeof vehicle?.imageUrl === 'string') {
    const trimmed = vehicle.imageUrl.trim();
    if (/^https:\/\/\S+/i.test(trimmed) || trimmed.startsWith('/')) {
      return trimmed;
    }
  }
  const match = FLEET_MODELS.find(
    (m) => m.name.toLowerCase() === String(vehicle?.name || '').trim().toLowerCase()
  );
  return match?.imageUrl || '';
}
