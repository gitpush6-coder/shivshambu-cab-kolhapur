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

export function validateServiceInput(data) {
  const title = String(data?.title ?? '').trim();
  const shortDescription = String(data?.shortDescription ?? '').trim();
  const imageUrl = String(data?.imageUrl ?? '').trim();
  const isActive = Boolean(data?.isActive);
  const sortOrderNum = Number(data?.sortOrder);

  if (title.length < 2 || title.length > 120) {
    throw new Error('Service title must be between 2 and 120 characters.');
  }
  if (shortDescription.length < 2 || shortDescription.length > 500) {
    throw new Error('Short description must be between 2 and 500 characters.');
  }
  if (imageUrl && !/^https:\/\/\S+/i.test(imageUrl)) {
    throw new Error('Image URL must be a valid external HTTPS URL.');
  }
  if (!Number.isFinite(sortOrderNum) || sortOrderNum < 0) {
    throw new Error('Sort order must be a valid non-negative number.');
  }

  return {
    title,
    shortDescription,
    imageUrl,
    isActive,
    sortOrder: sortOrderNum,
  };
}

export async function getAllServices() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  try {
    const snap = await getDocs(collection(db, 'services'));
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return items.sort((a, b) => {
      const diff = Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0);
      if (diff !== 0) return diff;
      return String(a.title || '').localeCompare(String(b.title || ''));
    });
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while loading services. Verify your admin role.');
    }
    throw new Error(err?.message || 'Unable to load services from Firestore.');
  }
}

export async function createService(data) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  const validated = validateServiceInput(data);
  try {
    const ref = await addDoc(collection(db, 'services'), {
      ...validated,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id, ...validated };
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while creating service.');
    }
    throw new Error(err?.message || 'Unable to create service.');
  }
}

export async function updateService(serviceId, data) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!serviceId) {
    throw new Error('Service ID is required.');
  }

  const validated = validateServiceInput(data);
  try {
    await updateDoc(doc(db, 'services', serviceId), {
      ...validated,
      updatedAt: serverTimestamp(),
    });
    return { id: serviceId, ...validated };
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while updating service.');
    }
    throw new Error(err?.message || 'Unable to update service.');
  }
}

export async function toggleServiceStatus(serviceId, nextIsActive) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!serviceId) {
    throw new Error('Service ID is required.');
  }

  const isActive = Boolean(nextIsActive);
  try {
    await updateDoc(doc(db, 'services', serviceId), {
      isActive,
      updatedAt: serverTimestamp(),
    });
    return isActive;
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while updating service status.');
    }
    throw new Error(err?.message || 'Unable to update service status.');
  }
}

export async function deleteService(serviceId) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!serviceId) {
    throw new Error('Service ID is required.');
  }

  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while deleting service.');
    }
    throw new Error(err?.message || 'Unable to delete service.');
  }
}
