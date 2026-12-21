import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Image as ImageIcon,
  Mail,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
} from 'lucide-react';
import {
  SETTINGS_DEFAULTS,
  getCompanySettingsAdmin,
  saveCompanySettings,
  validateCompanySettings,
} from '../../services/adminSettingsService';
import BrandLogo from '../../components/common/BrandLogo';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

function formatTimestamp(value) {
  if (!value) return '';
  let dateObj = null;
  if (typeof value.toDate === 'function') dateObj = value.toDate();
  else if (typeof value.seconds === 'number') dateObj = new Date(value.seconds * 1000);
  else if (value instanceof Date) dateObj = value;
  if (!dateObj || Number.isNaN(dateObj.getTime())) return '';
  return dateObj.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminSettingsPage() {
  const [loadedSettings, setLoadedSettings] = useState(() => ({ ...SETTINGS_DEFAULTS }));
  const [form, setForm] = useState(() => ({ ...SETTINGS_DEFAULTS }));
  const [docExists, setDocExists] = useState(true);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [banner, setBanner] = useState({ type: '', message: '' });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const result = await getCompanySettingsAdmin();
      setDocExists(result.exists);
      setLoadedSettings(result.settings);
      setForm(result.settings);
      setUpdatedAt(result.updatedAt);
      setFieldErrors({});
    } catch (err) {
      setLoadError(err?.message || 'Unable to load company settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (banner.message) {
      setBanner({ type: '', message: '' });
    }
  };

  const handleReset = () => {
    if (saving) return;
    setForm({ ...loadedSettings });
    setFieldErrors({});
    setBanner({ type: '', message: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setBanner({ type: '', message: '' });

    const { valid, errors } = validateCompanySettings(form);
    if (!valid) {
      setFieldErrors(errors);
      setBanner({
        type: 'error',
        message: 'Please correct the highlighted fields before saving.',
      });
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const saved = await saveCompanySettings(form);
      setLoadedSettings(saved);
      setForm(saved);
      setDocExists(true);
      setUpdatedAt(new Date());
      setBanner({
        type: 'success',
        message: 'Company settings saved to Firestore.',
      });
    } catch (err) {
      setBanner({
        type: 'error',
        message: err?.message || 'Unable to save company settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (field) =>
    `mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#211A2B] focus:outline-none focus:ring-2 transition-colors ${
      fieldErrors[field]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
        : 'border-[#E9E3EF] focus:border-[#3B0764] focus:ring-[#3B0764]/15'
    }`;

  const trimmedLogoUrl = form.logoUrl.trim();
  const isValidLogoPreview = /^https:\/\/\S+/i.test(trimmedLogoUrl);
  const formattedUpdatedAt = formatTimestamp(updatedAt);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B0764] sm:text-3xl">
            Company Settings
          </h1>
          <p className="mt-1 text-sm text-[#716B78]">
            Manage business identity, owner contacts, operating hours, and external brand logo URL.
          </p>
          {formattedUpdatedAt && (
            <p className="mt-1 text-xs font-medium text-[#716B78]">
              Last updated: {formattedUpdatedAt}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadSettings}
            disabled={loading || saving}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            disabled={loading || saving}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>

      {/* Info Note when doc not yet created */}
      {!loading && !loadError && !docExists && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Firestore document <code className="font-display text-xs">companySettings/main</code> has not
          been saved yet. Fields below are prefilled from verified baseline constants; click{' '}
          <strong>Save Settings</strong> to persist them.
        </div>
      )}

      {/* Feedback Banner */}
      {banner.message && (
        <div
          role={banner.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            banner.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            )}
            <span>{banner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner({ type: '', message: '' })}
            className="text-xs font-semibold underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Load Error */}
      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={loadSettings}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <LoadingSpinner className="py-16" />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Section 1: Business Identity */}
          <section className="rounded-2xl border border-[#E9E3EF] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-[#E9E3EF] pb-3.5">
              <Building2 className="h-5 w-5 text-[#3B0764]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#3B0764]">Business Identity</h2>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="settings-name" className="block text-xs font-semibold text-[#3B0764]">
                  Business Name *
                </label>
                <input
                  id="settings-name"
                  type="text"
                  maxLength={120}
                  value={form.name}
                  onChange={handleChange('name')}
                  className={inputClass('name')}
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.name}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="settings-tagline" className="block text-xs font-semibold text-[#3B0764]">
                  Tagline *
                </label>
                <input
                  id="settings-tagline"
                  type="text"
                  maxLength={160}
                  value={form.tagline}
                  onChange={handleChange('tagline')}
                  className={inputClass('tagline')}
                />
                {fieldErrors.tagline && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.tagline}</p>
                )}
              </div>

              <div>
                <label htmlFor="settings-category" className="block text-xs font-semibold text-[#3B0764]">
                  Business Category *
                </label>
                <input
                  id="settings-category"
                  type="text"
                  maxLength={160}
                  value={form.category}
                  onChange={handleChange('category')}
                  className={inputClass('category')}
                />
                {fieldErrors.category && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.category}</p>
                )}
              </div>

              <div>
                <label htmlFor="settings-type" className="block text-xs font-semibold text-[#3B0764]">
                  Business Type *
                </label>
                <input
                  id="settings-type"
                  type="text"
                  maxLength={160}
                  value={form.businessType}
                  onChange={handleChange('businessType')}
                  className={inputClass('businessType')}
                />
                {fieldErrors.businessType && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.businessType}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="settings-location" className="block text-xs font-semibold text-[#3B0764]">
                  Location *
                </label>
                <input
                  id="settings-location"
                  type="text"
                  maxLength={160}
                  value={form.location}
                  onChange={handleChange('location')}
                  className={inputClass('location')}
                />
                {fieldErrors.location && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.location}</p>
                )}
              </div>

              <div>
                <label htmlFor="settings-hours" className="block text-xs font-semibold text-[#3B0764]">
                  Operating Hours *
                </label>
                <input
                  id="settings-hours"
                  type="text"
                  maxLength={160}
                  value={form.operatingHours}
                  onChange={handleChange('operatingHours')}
                  className={inputClass('operatingHours')}
                />
                {fieldErrors.operatingHours && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.operatingHours}</p>
                )}
              </div>

              <div>
                <label htmlFor="settings-coverage" className="block text-xs font-semibold text-[#3B0764]">
                  Service Coverage *
                </label>
                <input
                  id="settings-coverage"
                  type="text"
                  maxLength={160}
                  value={form.serviceCoverage}
                  onChange={handleChange('serviceCoverage')}
                  className={inputClass('serviceCoverage')}
                />
                {fieldErrors.serviceCoverage && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.serviceCoverage}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section 2: Owners & Phone Numbers */}
          <section className="rounded-2xl border border-[#E9E3EF] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-[#E9E3EF] pb-3.5">
              <Phone className="h-5 w-5 text-[#3B0764]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#3B0764]">
                Owners &amp; Phone Numbers
              </h2>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="settings-primary-owner" className="block text-xs font-semibold text-[#3B0764]">
                  Primary Owner *
                </label>
                <input
                  id="settings-primary-owner"
                  type="text"
                  maxLength={120}
                  value={form.primaryOwner}
                  onChange={handleChange('primaryOwner')}
                  className={inputClass('primaryOwner')}
                />
                {fieldErrors.primaryOwner && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.primaryOwner}</p>
                )}
              </div>

              <div>
                <label htmlFor="settings-primary-phone" className="block text-xs font-semibold text-[#3B0764]">
                  Primary Phone *
                </label>
                <input
                  id="settings-primary-phone"
                  type="tel"
                  maxLength={20}
                  value={form.primaryPhone}
                  onChange={handleChange('primaryPhone')}
                  className={inputClass('primaryPhone')}
                />
                {fieldErrors.primaryPhone && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.primaryPhone}</p>
                )}
              </div>

              <div>
                <label htmlFor="settings-secondary-owner" className="block text-xs font-semibold text-[#3B0764]">
                  Secondary Owner *
                </label>
                <input
                  id="settings-secondary-owner"
                  type="text"
                  maxLength={120}
                  value={form.secondaryOwner}
                  onChange={handleChange('secondaryOwner')}
                  className={inputClass('secondaryOwner')}
                />
                {fieldErrors.secondaryOwner && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.secondaryOwner}</p>
                )}
              </div>

              <div>
                <label htmlFor="settings-secondary-phone" className="block text-xs font-semibold text-[#3B0764]">
                  Secondary Phone *
                </label>
                <input
                  id="settings-secondary-phone"
                  type="tel"
                  maxLength={20}
                  value={form.secondaryPhone}
                  onChange={handleChange('secondaryPhone')}
                  className={inputClass('secondaryPhone')}
                />
                {fieldErrors.secondaryPhone && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.secondaryPhone}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section 3: Email & WhatsApp */}
          <section className="rounded-2xl border border-[#E9E3EF] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-[#E9E3EF] pb-3.5">
              <Mail className="h-5 w-5 text-[#3B0764]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#3B0764]">
                Email &amp; WhatsApp
              </h2>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="settings-email" className="block text-xs font-semibold text-[#3B0764]">
                  Primary Email *
                </label>
                <input
                  id="settings-email"
                  type="email"
                  maxLength={160}
                  value={form.email}
                  onChange={handleChange('email')}
                  className={inputClass('email')}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="settings-secondary-email" className="block text-xs font-semibold text-[#3B0764]">
                  Secondary Email *
                </label>
                <input
                  id="settings-secondary-email"
                  type="email"
                  maxLength={160}
                  value={form.secondaryEmail}
                  onChange={handleChange('secondaryEmail')}
                  className={inputClass('secondaryEmail')}
                />
                {fieldErrors.secondaryEmail && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.secondaryEmail}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="settings-whatsapp" className="block text-xs font-semibold text-[#3B0764]">
                  WhatsApp Number (optional)
                </label>
                <input
                  id="settings-whatsapp"
                  type="text"
                  maxLength={20}
                  value={form.whatsappNumber}
                  onChange={handleChange('whatsappNumber')}
                  placeholder="Optional: 10–15 digits (e.g., 917743999739)"
                  className={inputClass('whatsappNumber')}
                />
                {fieldErrors.whatsappNumber && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.whatsappNumber}</p>
                )}
                <p className="mt-1 text-[11px] text-[#716B78]">
                  Leave blank if WhatsApp quick-action should stay hidden on mobile.
                </p>
              </div>
            </div>
          </section>

          {/* Section 4: Brand Logo */}
          <section className="rounded-2xl border border-[#E9E3EF] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-[#E9E3EF] pb-3.5">
              <ImageIcon className="h-5 w-5 text-[#3B0764]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#3B0764]">Brand Logo</h2>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="settings-logo-url" className="block text-xs font-semibold text-[#3B0764]">
                  External Logo Image URL (HTTPS, optional)
                </label>
                <input
                  id="settings-logo-url"
                  type="url"
                  value={form.logoUrl}
                  onChange={handleChange('logoUrl')}
                  placeholder="https://... (leave empty to use official local logo)"
                  className={inputClass('logoUrl')}
                />
                {fieldErrors.logoUrl && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.logoUrl}</p>
                )}
              </div>

              <div className="rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#716B78]">
                  {isValidLogoPreview
                    ? 'External Logo Preview'
                    : trimmedLogoUrl
                      ? 'Fallback Logo Preview (enter valid https:// URL)'
                      : 'Official Local Logo Fallback Preview'}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="rounded-xl border border-[#E9E3EF] bg-white px-4 py-2.5">
                    <BrandLogo
                      key={`light-${isValidLogoPreview ? trimmedLogoUrl : 'local'}`}
                      logoUrl={isValidLogoPreview ? trimmedLogoUrl : ''}
                      businessName={form.name || SETTINGS_DEFAULTS.name}
                      surface="light"
                    />
                  </div>
                  <div className="rounded-xl bg-[#24033F] px-4 py-2.5">
                    <BrandLogo
                      key={`dark-${isValidLogoPreview ? trimmedLogoUrl : 'local'}`}
                      logoUrl={isValidLogoPreview ? trimmedLogoUrl : ''}
                      businessName={form.name || SETTINGS_DEFAULTS.name}
                      surface="dark"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Footer Submit Bar */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E9E3EF] pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              disabled={saving}
            >
              Reset Changes
            </Button>
            <Button type="submit" disabled={saving}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
