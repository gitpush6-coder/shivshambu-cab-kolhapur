import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';

export function validateVehicleInput(data) {
  const name = String(data?.name ?? '').trim();
  const category = String(data?.category ?? '').trim();
  const seatingCapacity = String(data?.seatingCapacity ?? '').trim();
  const fuelType = String(data?.fuelType ?? '').trim();
  const luggageCapacity = String(data?.luggageCapacity ?? '').trim();
  const notes = String(data?.notes ?? '').trim();
  const imageUrl = String(data?.imageUrl ?? '').trim();
  const isActive = Boolean(data?.isActive);
  const sortOrderNum = Number(data?.sortOrder);

  if (name.length < 2 || name.length > 120) {
    throw new Error('Vehicle name must be between 2 and 120 characters.');
  }
  if (category.length > 100) {
    throw new Error('Category must be 100 characters or fewer.');
  }
  if (seatingCapacity.length > 80) {
    throw new Error('Seating capacity must be 80 characters or fewer.');
  }
  if (fuelType.length > 60) {
    throw new Error('Fuel type must be 60 characters or fewer.');
  }
  if (luggageCapacity.length > 80) {
    throw new Error('Luggage capacity must be 80 characters or fewer.');
  }
  if (notes.length > 1000) {
    throw new Error('Notes must be 1000 characters or fewer.');
  }
  if (imageUrl && !/^https:\/\/\S+/i.test(imageUrl)) {
    throw new Error('Image URL must be a valid external HTTPS URL.');
  }
  if (!Number.isFinite(sortOrderNum) || sortOrderNum < 0) {
    throw new Error('Sort order must be a valid non-negative number.');
  }

  return {
    name,
    category,
    seatingCapacity,
    fuelType,
    luggageCapacity,
    notes,
    imageUrl,
    isActive,
    sortOrder: sortOrderNum,
  };
}

export async function getAllVehicles() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  try {
    const snap = await getDocs(collection(db, 'vehicles'));
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return items.sort((a, b) => {
      const diff = Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0);
      if (diff !== 0) return diff;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while loading vehicles. Verify your admin role.');
    }
    throw new Error(err?.message || 'Unable to load vehicles from Firestore.');
  }
}

export async function createVehicle(data) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  const validated = validateVehicleInput(data);
  try {
    // Do not set acAvailable by default; leave unspecified unless explicitly present in existing records
    const ref = await addDoc(collection(db, 'vehicles'), {
      ...validated,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id, ...validated };
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while creating vehicle.');
    }
    throw new Error(err?.message || 'Unable to create vehicle.');
  }
}

export async function updateVehicle(vehicleId, data) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!vehicleId) {
    throw new Error('Vehicle ID is required.');
  }

  const validated = validateVehicleInput(data);
  try {
    // Omit acAvailable from updateDoc so any existing value in Firestore is preserved untouched
    await updateDoc(doc(db, 'vehicles', vehicleId), {
      ...validated,
      updatedAt: serverTimestamp(),
    });
    return { id: vehicleId, ...validated };
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while updating vehicle.');
    }
    throw new Error(err?.message || 'Unable to update vehicle.');
  }
}

export async function toggleVehicleStatus(vehicleId, nextIsActive) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!vehicleId) {
    throw new Error('Vehicle ID is required.');
  }

  const isActive = Boolean(nextIsActive);
  try {
    await updateDoc(doc(db, 'vehicles', vehicleId), {
      isActive,
      updatedAt: serverTimestamp(),
    });
    return isActive;
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while updating vehicle status.');
    }
    throw new Error(err?.message || 'Unable to update vehicle status.');
  }
}

export async function deleteVehicle(vehicleId) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!vehicleId) {
    throw new Error('Vehicle ID is required.');
  }

  try {
    await deleteDoc(doc(db, 'vehicles', vehicleId));
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while deleting vehicle.');
    }
    throw new Error(err?.message || 'Unable to delete vehicle.');
  }
}
