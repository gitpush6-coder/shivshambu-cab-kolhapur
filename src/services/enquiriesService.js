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
import { normalizeIndianMobile } from '../utils/validation';

export const ENQUIRY_STATUS_OPTIONS = ['new', 'in_progress', 'resolved'];

function getTimestampMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  if (value instanceof Date) return value.getTime();
  return 0;
}

export async function createEnquiry(formData) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Online enquiry service is currently unavailable. Please call or email us directly.');
  }

  const normalizedMobile = normalizeIndianMobile(formData.mobileNumber);
  if (!normalizedMobile) {
    throw new Error('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
  }

  const payload = {
    name: String(formData.name ?? '').trim(),
    mobileNumber: normalizedMobile,
    email: String(formData.email ?? '').trim(),
    subject: String(formData.subject ?? '').trim(),
    message: String(formData.message ?? '').trim(),
    status: 'new',
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'enquiries'), payload);
    return { id: docRef.id, status: 'new' };
  } catch (err) {
    const code = err?.code || '';
    if (code === 'permission-denied') {
      throw new Error('Unable to submit enquiry. Please verify all required fields and try again.');
    }
    if (code === 'unavailable' || code === 'network-request-failed') {
      throw new Error('Network error while submitting your enquiry. Please check your connection or call us directly.');
    }
    throw new Error('Unable to submit your enquiry right now. Please try again or contact us by phone.');
  }
}

export async function getAllEnquiries() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  try {
    const snap = await getDocs(collection(db, 'enquiries'));
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return items.sort(
      (a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt)
    );
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while loading enquiries. Verify your admin role.');
    }
    throw new Error(err?.message || 'Unable to load enquiries from Firestore.');
  }
}

export async function updateEnquiryStatusAndNotes(enquiryId, { status, adminNotes = '' }) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!enquiryId) {
    throw new Error('Enquiry ID is required.');
  }
  const normalizedStatus = String(status || '').toLowerCase();
  if (!ENQUIRY_STATUS_OPTIONS.includes(normalizedStatus)) {
    throw new Error('Invalid enquiry status selected.');
  }

  const trimmedNotes = String(adminNotes ?? '').trim().slice(0, 2000);

  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status: normalizedStatus,
      adminNotes: trimmedNotes,
      updatedAt: serverTimestamp(),
    });
    return { status: normalizedStatus, adminNotes: trimmedNotes };
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while updating enquiry.');
    }
    throw new Error(err?.message || 'Unable to update enquiry. Please try again.');
  }
}

export async function deleteEnquiry(enquiryId) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!enquiryId) {
    throw new Error('Enquiry ID is required.');
  }

  try {
    await deleteDoc(doc(db, 'enquiries', enquiryId));
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while deleting enquiry.');
    }
    throw new Error(err?.message || 'Unable to delete enquiry. Please try again.');
  }
}
