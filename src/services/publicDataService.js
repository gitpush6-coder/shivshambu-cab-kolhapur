import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';

function sortByOrder(items) {
  return [...items].sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0));
}

export async function getCompanySettings() {
  if (!isFirebaseConfigured || !db) return null;
  const snap = await getDoc(doc(db, 'companySettings', 'main'));
  return snap.exists() ? snap.data() : null;
}

export async function getWebsiteContent() {
  if (!isFirebaseConfigured || !db) return null;
  const snap = await getDoc(doc(db, 'websiteContent', 'home'));
  return snap.exists() ? snap.data() : null;
}

export async function getActiveServices() {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(collection(db, 'services'), where('isActive', '==', true));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return sortByOrder(items);
}

export async function getActiveVehicles() {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(collection(db, 'vehicles'), where('isActive', '==', true));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return sortByOrder(items);
}

export async function fetchPublicSiteData() {
  if (!isFirebaseConfigured || !db) {
    return {
      companySettings: null,
      websiteContent: null,
      services: [],
      vehicles: [],
    };
  }

  const [companySettings, websiteContent, services, vehicles] = await Promise.all([
    getCompanySettings(),
    getWebsiteContent(),
    getActiveServices(),
    getActiveVehicles(),
  ]);

  return {
    companySettings,
    websiteContent,
    services,
    vehicles,
  };
}
