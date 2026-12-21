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

export const BOOKING_STATUS_OPTIONS = [
  'pending',
  'contacted',
  'confirmed',
  'completed',
  'cancelled',
];

export const TRIP_TYPE_LABELS = {
  one_way: 'One Way',
  round_trip: 'Round Trip',
  local: 'Local Travel',
  airport: 'Airport Transfer',
  custom: 'Custom / Tour',
};

function getTimestampMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  if (value instanceof Date) return value.getTime();
  return 0;
}

export async function createBooking(formData) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Online booking service is currently unavailable. Please call our travel desk directly.');
  }

  const normalizedMobile = normalizeIndianMobile(formData.mobileNumber);
  if (!normalizedMobile) {
    throw new Error('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
  }

  const passengersInt = Number.parseInt(String(formData.passengers ?? ''), 10);
  const tripType = String(formData.tripType ?? '').trim();
  if (tripType.length < 2 || tripType.length > 120) {
    throw new Error('Please select a valid trip type.');
  }

  const payload = {
    customerName: String(formData.customerName ?? '').trim(),
    mobileNumber: normalizedMobile,
    pickupLocation: String(formData.pickupLocation ?? '').trim(),
    destination: String(formData.destination ?? '').trim(),
    travelDate: String(formData.travelDate ?? '').trim(),
    travelTime: String(formData.travelTime ?? '').trim(),
    tripType,
    passengers: passengersInt,
    additionalRequirements: String(formData.additionalRequirements ?? '').trim(),
    status: 'pending',
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'bookings'), payload);
    return { id: docRef.id, status: 'pending' };
  } catch (err) {
    const code = err?.code || '';
    if (code === 'permission-denied') {
      throw new Error('Unable to submit booking request. Please verify all required fields and try again.');
    }
    if (code === 'unavailable' || code === 'network-request-failed') {
      throw new Error('Network error while submitting your request. Please check your connection or call us directly.');
    }
    throw new Error('Unable to submit your booking request right now. Please try again or call our travel desk.');
  }
}

export async function getAllBookings() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  try {
    const snap = await getDocs(collection(db, 'bookings'));
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return items.sort(
      (a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt)
    );
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while loading bookings. Verify your admin role.');
    }
    throw new Error(err?.message || 'Unable to load bookings from Firestore.');
  }
}

export async function updateBookingStatusAndNotes(bookingId, { status, adminNotes = '' }) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!bookingId) {
    throw new Error('Booking ID is required.');
  }
  const normalizedStatus = String(status || '').toLowerCase();
  if (!BOOKING_STATUS_OPTIONS.includes(normalizedStatus)) {
    throw new Error('Invalid booking status selected.');
  }

  const trimmedNotes = String(adminNotes ?? '').trim().slice(0, 2000);

  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: normalizedStatus,
      adminNotes: trimmedNotes,
      updatedAt: serverTimestamp(),
    });
    return { status: normalizedStatus, adminNotes: trimmedNotes };
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while updating booking.');
    }
    throw new Error(err?.message || 'Unable to update booking. Please try again.');
  }
}

export async function deleteBooking(bookingId) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  if (!bookingId) {
    throw new Error('Booking ID is required.');
  }

  try {
    await deleteDoc(doc(db, 'bookings', bookingId));
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while deleting booking.');
    }
    throw new Error(err?.message || 'Unable to delete booking. Please try again.');
  }
}
