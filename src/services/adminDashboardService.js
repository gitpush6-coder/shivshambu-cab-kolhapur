import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';

function getTimestampMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  if (value instanceof Date) return value.getTime();
  return 0;
}

function sortByCreatedAtDesc(items) {
  return [...items].sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
}

export async function fetchAdminDashboardData() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  try {
    const [bookingsSnap, enquiriesSnap, activeServicesSnap, activeVehiclesSnap] = await Promise.all([
      getDocs(collection(db, 'bookings')),
      getDocs(collection(db, 'enquiries')),
      getDocs(query(collection(db, 'services'), where('isActive', '==', true))),
      getDocs(query(collection(db, 'vehicles'), where('isActive', '==', true))),
    ]);

    const bookings = sortByCreatedAtDesc(
      bookingsSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
    );
    const enquiries = sortByCreatedAtDesc(
      enquiriesSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
    );

    const pendingBookings = bookings.filter(
      (b) => String(b.status || '').toLowerCase() === 'pending'
    ).length;

    const newEnquiries = enquiries.filter(
      (e) => String(e.status || '').toLowerCase() === 'new'
    ).length;

    return {
      stats: {
        totalBookings: bookings.length,
        pendingBookings,
        totalEnquiries: enquiries.length,
        newEnquiries,
        activeServices: activeServicesSnap.size,
        activeVehicles: activeVehiclesSnap.size,
      },
      recentBookings: bookings.slice(0, 5),
      recentEnquiries: enquiries.slice(0, 5),
    };
  } catch (err) {
    const code = err?.code || '';
    if (code === 'permission-denied') {
      throw new Error('Permission denied while loading dashboard data. Verify your admin role.');
    }
    throw new Error(err?.message || 'Unable to load dashboard data from Firestore.');
  }
}
