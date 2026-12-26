import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isFirebaseConfigured } from '../config/firebase';
import { fetchPublicSiteData } from '../services/publicDataService';
import { BUSINESS_INFO, FLEET_MODELS } from '../utils/constants';

const SiteDataContext = createContext(null);

function isValidHttpsUrl(value) {
  return typeof value === 'string' && /^https:\/\/\S+/i.test(value.trim());
}

function mergeCompanySettings(remote) {
  if (!remote || typeof remote !== 'object') {
    return { ...BUSINESS_INFO, logoUrl: '' };
  }

  const pick = (key) => {
    const val = remote[key];
    return typeof val === 'string' && val.trim() ? val.trim() : BUSINESS_INFO[key];
  };

  const primaryPhone = pick('primaryPhone');
  const secondaryPhone = pick('secondaryPhone');
  const email = pick('email');
  const secondaryEmail = pick('secondaryEmail');
  const whatsappNumber =
    typeof remote.whatsappNumber === 'string' && remote.whatsappNumber.trim()
      ? remote.whatsappNumber.trim()
      : BUSINESS_INFO.whatsappNumber;

  return {
    ...BUSINESS_INFO,
    name: pick('name'),
    tagline: pick('tagline'),
    category: pick('category'),
    businessType: pick('businessType'),
    location: pick('location'),
    operatingHours: pick('operatingHours'),
    serviceCoverage: pick('serviceCoverage'),
    primaryOwner: pick('primaryOwner'),
    secondaryOwner: pick('secondaryOwner'),
    primaryPhone,
    primaryPhoneHref: `tel:${primaryPhone.replace(/[^\d+]/g, '')}`,
    secondaryPhone,
    secondaryPhoneHref: `tel:${secondaryPhone.replace(/[^\d+]/g, '')}`,
    email,
    emailHref: `mailto:${email}`,
    secondaryEmail,
    secondaryEmailHref: `mailto:${secondaryEmail}`,
    whatsappNumber,
    logoUrl: isValidHttpsUrl(remote.logoUrl) ? remote.logoUrl.trim() : '',
  };
}

export function SiteDataProvider({ children }) {
  const [companySettings, setCompanySettings] = useState(() => ({
    ...BUSINESS_INFO,
    logoUrl: '',
  }));
  const [websiteContent, setWebsiteContent] = useState(null);
  const [services, setServices] = useState([]);
  const [vehicles, setVehicles] = useState(() => (isFirebaseConfigured ? [] : FLEET_MODELS));
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState('');

  const loadData = useCallback(async (isCancelled = () => false) => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await fetchPublicSiteData();
      if (isCancelled()) return;

      setCompanySettings(mergeCompanySettings(data.companySettings));
      setWebsiteContent(data.websiteContent || null);
      setServices(Array.isArray(data.services) ? data.services : []);
      setVehicles(
        Array.isArray(data.vehicles) && data.vehicles.length > 0 ? data.vehicles : FLEET_MODELS
      );
    } catch (err) {
      if (isCancelled()) return;
      setVehicles((prev) => (prev.length > 0 ? prev : FLEET_MODELS));
      setError(err?.message || 'Unable to load latest site data. Showing baseline information.');
    } finally {
      if (!isCancelled()) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadData(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [loadData]);

  const refreshSiteData = useCallback(() => loadData(() => false), [loadData]);

  const value = useMemo(
    () => ({
      companySettings,
      websiteContent,
      services,
      vehicles,
      loading,
      error,
      refreshSiteData,
    }),
    [companySettings, websiteContent, services, vehicles, loading, error, refreshSiteData]
  );

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used within a SiteDataProvider');
  }
  return ctx;
}
