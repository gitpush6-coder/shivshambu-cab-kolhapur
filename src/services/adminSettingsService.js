import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { BUSINESS_INFO } from '../utils/constants';
import { formatWhatsAppUrl } from '../utils/validation';

export const SETTINGS_DEFAULTS = {
  name: BUSINESS_INFO.name,
  tagline: BUSINESS_INFO.tagline,
  category: BUSINESS_INFO.category,
  businessType: BUSINESS_INFO.businessType,
  location: BUSINESS_INFO.location,
  operatingHours: BUSINESS_INFO.operatingHours,
  serviceCoverage: BUSINESS_INFO.serviceCoverage,
  primaryOwner: BUSINESS_INFO.primaryOwner,
  primaryPhone: BUSINESS_INFO.primaryPhone,
  secondaryOwner: BUSINESS_INFO.secondaryOwner,
  secondaryPhone: BUSINESS_INFO.secondaryPhone,
  email: BUSINESS_INFO.email,
  secondaryEmail: BUSINESS_INFO.secondaryEmail,
  whatsappNumber: BUSINESS_INFO.whatsappNumber || '',
  logoUrl: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function pickString(remote, key, fallback) {
  if (remote && typeof remote[key] === 'string') {
    const trimmed = remote[key].trim();
    if (trimmed) return trimmed;
  }
  return fallback;
}

export function validateCompanySettings(data) {
  const errors = {};
  const validated = {
    name: String(data?.name ?? '').trim(),
    tagline: String(data?.tagline ?? '').trim(),
    category: String(data?.category ?? '').trim(),
    businessType: String(data?.businessType ?? '').trim(),
    location: String(data?.location ?? '').trim(),
    operatingHours: String(data?.operatingHours ?? '').trim(),
    serviceCoverage: String(data?.serviceCoverage ?? '').trim(),
    primaryOwner: String(data?.primaryOwner ?? '').trim(),
    primaryPhone: String(data?.primaryPhone ?? '').trim(),
    secondaryOwner: String(data?.secondaryOwner ?? '').trim(),
    secondaryPhone: String(data?.secondaryPhone ?? '').trim(),
    email: String(data?.email ?? '').trim(),
    secondaryEmail: String(data?.secondaryEmail ?? '').trim(),
    whatsappNumber: String(data?.whatsappNumber ?? '').trim(),
    logoUrl: String(data?.logoUrl ?? '').trim(),
  };

  const requiredTextRules = [
    ['name', 'Business name', 2, 120],
    ['tagline', 'Tagline', 2, 160],
    ['category', 'Business category', 2, 160],
    ['businessType', 'Business type', 2, 160],
    ['location', 'Location', 2, 160],
    ['operatingHours', 'Operating hours', 2, 160],
    ['serviceCoverage', 'Service coverage', 2, 160],
    ['primaryOwner', 'Primary owner name', 2, 120],
    ['secondaryOwner', 'Secondary owner name', 2, 120],
  ];

  for (const [key, label, min, max] of requiredTextRules) {
    const len = validated[key].length;
    if (len < min || len > max) {
      errors[key] = `${label} must be between ${min} and ${max} characters.`;
    }
  }

  for (const [key, label] of [
    ['primaryPhone', 'Primary phone number'],
    ['secondaryPhone', 'Secondary phone number'],
  ]) {
    const val = validated[key];
    const digits = val.replace(/\D/g, '');
    if (val.length < 10 || val.length > 20 || digits.length < 10) {
      errors[key] = `${label} must be 10–20 characters and include at least 10 digits.`;
    }
  }

  for (const [key, label] of [
    ['email', 'Primary email'],
    ['secondaryEmail', 'Secondary email'],
  ]) {
    const val = validated[key];
    if (!val || val.length > 160 || !EMAIL_REGEX.test(val)) {
      errors[key] = `${label} must be a valid email address (max 160 characters).`;
    }
  }

  if (validated.whatsappNumber && !formatWhatsAppUrl(validated.whatsappNumber)) {
    errors.whatsappNumber =
      'WhatsApp number must be a valid 10-digit Indian mobile number (or +91 equivalent).';
  }

  if (validated.logoUrl && !/^https:\/\/\S+/i.test(validated.logoUrl)) {
    errors.logoUrl = 'Logo URL must be a valid external HTTPS URL starting with https://';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    validated,
  };
}

export async function getCompanySettingsAdmin() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  try {
    const snap = await getDoc(doc(db, 'companySettings', 'main'));
    if (!snap.exists()) {
      return {
        exists: false,
        settings: { ...SETTINGS_DEFAULTS },
        updatedAt: null,
      };
    }

    const remote = snap.data() || {};
    return {
      exists: true,
      settings: {
        name: pickString(remote, 'name', SETTINGS_DEFAULTS.name),
        tagline: pickString(remote, 'tagline', SETTINGS_DEFAULTS.tagline),
        category: pickString(remote, 'category', SETTINGS_DEFAULTS.category),
        businessType: pickString(remote, 'businessType', SETTINGS_DEFAULTS.businessType),
        location: pickString(remote, 'location', SETTINGS_DEFAULTS.location),
        operatingHours: pickString(remote, 'operatingHours', SETTINGS_DEFAULTS.operatingHours),
        serviceCoverage: pickString(remote, 'serviceCoverage', SETTINGS_DEFAULTS.serviceCoverage),
        primaryOwner: pickString(remote, 'primaryOwner', SETTINGS_DEFAULTS.primaryOwner),
        primaryPhone: pickString(remote, 'primaryPhone', SETTINGS_DEFAULTS.primaryPhone),
        secondaryOwner: pickString(remote, 'secondaryOwner', SETTINGS_DEFAULTS.secondaryOwner),
        secondaryPhone: pickString(remote, 'secondaryPhone', SETTINGS_DEFAULTS.secondaryPhone),
        email: pickString(remote, 'email', SETTINGS_DEFAULTS.email),
        secondaryEmail: pickString(remote, 'secondaryEmail', SETTINGS_DEFAULTS.secondaryEmail),
        whatsappNumber:
          typeof remote.whatsappNumber === 'string' ? remote.whatsappNumber.trim() : '',
        logoUrl: typeof remote.logoUrl === 'string' ? remote.logoUrl.trim() : '',
      },
      updatedAt: remote.updatedAt || null,
    };
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while loading company settings. Verify your admin role.');
    }
    throw new Error(err?.message || 'Unable to load company settings from Firestore.');
  }
}

export async function saveCompanySettings(data) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }

  const { valid, errors, validated } = validateCompanySettings(data);
  if (!valid) {
    const firstError = Object.values(errors)[0] || 'Please fix the highlighted validation errors.';
    throw new Error(firstError);
  }

  try {
    await setDoc(
      doc(db, 'companySettings', 'main'),
      {
        ...validated,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return validated;
  } catch (err) {
    if (err?.code === 'permission-denied') {
      throw new Error('Permission denied while saving company settings.');
    }
    throw new Error(err?.message || 'Unable to save company settings.');
  }
}
