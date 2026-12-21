import { FLEET_MODELS } from './constants';

/**
 * Resolves a vehicle's display image URL.
 * Prefers a valid external HTTPS URL or local `/assets/...` path on the vehicle record,
 * falling back to the matching `FLEET_MODELS` local asset by case-insensitive vehicle name.
 */
export function resolveVehicleImage(vehicle) {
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
