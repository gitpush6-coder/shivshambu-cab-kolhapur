import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  createService,
  deleteService,
  getAllServices,
  toggleServiceStatus,
  updateService,
} from '../../services/adminServicesService';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SmartImage from '../../components/common/SmartImage';

function formatTimestamp(value) {
  if (!value) return '—';
  let dateObj = null;
  if (typeof value.toDate === 'function') dateObj = value.toDate();
  else if (typeof value.seconds === 'number') dateObj = new Date(value.seconds * 1000);
  else if (value instanceof Date) dateObj = value;
  if (!dateObj || Number.isNaN(dateObj.getTime())) return '—';
  return dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getNextSortOrder(items) {
  if (!items.length) return 1;
  const maxOrder = items.reduce((max, item) => Math.max(max, Number(item.sortOrder ?? 0)), 0);
  return maxOrder + 1;
}

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionBanner, setActionBanner] = useState({ type: '', message: '' });

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [form, setForm] = useState({
    title: '',
    shortDescription: '',
    imageUrl: '',
    isActive: true,
    sortOrder: '1',
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Toggle status tracking
  const [togglingId, setTogglingId] = useState('');

  // Delete Confirmation Modal
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllServices();
      setServices(data);
    } catch (err) {
      setError(err?.message || 'Unable to load services.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const counts = useMemo(() => {
    const active = services.filter((s) => s.isActive === true).length;
    return {
      total: services.length,
      active,
      inactive: services.length - active,
    };
  }, [services]);

  const openAddModal = () => {
    setEditingService(null);
    setForm({
      title: '',
      shortDescription: '',
      imageUrl: '',
      isActive: true,
      sortOrder: String(getNextSortOrder(services)),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setForm({
      title: String(service.title || ''),
      shortDescription: String(service.shortDescription || ''),
      imageUrl: String(service.imageUrl || ''),
      isActive: service.isActive === true,
      sortOrder: String(service.sortOrder ?? 0),
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingService(null);
    setFormError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setFormError('');
    setActionBanner({ type: '', message: '' });

    const title = form.title.trim();
    const shortDescription = form.shortDescription.trim();
    const imageUrl = form.imageUrl.trim();
    const sortOrderNum = Number(form.sortOrder);

    if (title.length < 2 || title.length > 120) {
      setFormError('Title must be between 2 and 120 characters.');
      return;
    }
    if (shortDescription.length < 2 || shortDescription.length > 500) {
      setFormError('Short description must be between 2 and 500 characters.');
      return;
    }
    if (imageUrl && !/^https:\/\/\S+/i.test(imageUrl)) {
      setFormError('Image URL must start with https://');
      return;
    }
    if (!Number.isFinite(sortOrderNum) || sortOrderNum < 0) {
      setFormError('Sort order must be a non-negative number.');
      return;
    }

    setSaving(true);
    try {
      if (editingService) {
        await updateService(editingService.id, {
          title,
          shortDescription,
          imageUrl,
          isActive: form.isActive,
          sortOrder: sortOrderNum,
        });
        setActionBanner({ type: 'success', message: `Updated "${title}".` });
      } else {
        await createService({
          title,
          shortDescription,
          imageUrl,
          isActive: form.isActive,
          sortOrder: sortOrderNum,
        });
        setActionBanner({ type: 'success', message: `Added "${title}".` });
      }
      setModalOpen(false);
      setEditingService(null);
      await loadServices();
    } catch (err) {
      setFormError(err?.message || 'Unable to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (service) => {
    if (togglingId) return;
    setTogglingId(service.id);
    setActionBanner({ type: '', message: '' });
    const nextActive = !(service.isActive === true);
    try {
      await toggleServiceStatus(service.id, nextActive);
      setServices((prev) =>
        prev.map((s) =>
          s.id === service.id ? { ...s, isActive: nextActive, updatedAt: new Date() } : s
        )
      );
      setActionBanner({
        type: 'success',
        message: `"${service.title}" marked as ${nextActive ? 'Active' : 'Inactive'}.`,
      });
    } catch (err) {
      setActionBanner({
        type: 'error',
        message: err?.message || 'Unable to update service status.',
      });
    } finally {
      setTogglingId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!serviceToDelete || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteService(serviceToDelete.id);
      setServices((prev) => prev.filter((s) => s.id !== serviceToDelete.id));
      setActionBanner({
        type: 'success',
        message: `Deleted "${serviceToDelete.title}".`,
      });
      setServiceToDelete(null);
    } catch (err) {
      setDeleteError(err?.message || 'Unable to delete service.');
    } finally {
      setDeleting(false);
    }
  };

  const previewValidHttps = /^https:\/\/\S+/i.test(form.imageUrl.trim());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B0764] sm:text-3xl">
            Services Manager
          </h1>
          <p className="mt-1 text-sm text-[#716B78]">
            Create, edit, reorder, and activate travel services displayed on the public website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadServices}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </Button>
          <Button type="button" size="sm" onClick={openAddModal}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Service
          </Button>
        </div>
      </div>

      {/* Counts Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-[#F4ECFA] px-3.5 py-1 font-display text-xs font-semibold text-[#3B0764]">
          Total: {counts.total}
        </span>
        <span className="rounded-full bg-emerald-50 px-3.5 py-1 font-display text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
          Active: {counts.active}
        </span>
        <span className="rounded-full bg-slate-100 px-3.5 py-1 font-display text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-500/20">
          Inactive: {counts.inactive}
        </span>
      </div>

      {/* Action Feedback */}
      {actionBanner.message && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
            actionBanner.type === 'success'
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {actionBanner.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{actionBanner.message}</span>
        </div>
      )}

      {/* Load Error */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={loadServices}>
            Retry
          </Button>
        </div>
      )}

      {/* Content */}
      {loading && services.length === 0 ? (
        <LoadingSpinner className="py-16" />
      ) : services.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No services added yet"
          description="Add your first service to display it on the public Services page."
          action={
            <Button type="button" onClick={openAddModal}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Service
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const active = service.isActive === true;
            return (
              <article
                key={service.id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-opacity ${
                  active ? 'border-[#E9E3EF]' : 'border-slate-200 opacity-80'
                }`}
              >
                <div className="relative">
                  <SmartImage
                    src={service.imageUrl || ''}
                    alt={service.title || 'Service image'}
                    containerClassName="aspect-[16/10] w-full"
                    fallbackIcon={Briefcase}
                    fallbackText="No image URL"
                  />
                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                      active
                        ? 'bg-emerald-50 text-emerald-800 ring-emerald-600/20'
                        : 'bg-slate-100 text-slate-700 ring-slate-500/20'
                    }`}
                  >
                    {active ? 'Active' : 'Inactive'}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-[#24033F]/85 px-2.5 py-0.5 font-display text-[11px] font-semibold text-white">
                    Order #{service.sortOrder ?? 0}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-lg font-bold text-[#3B0764]">
                    {service.title || 'Untitled Service'}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#716B78]">
                    {service.shortDescription || 'No description'}
                  </p>
                  <p className="mt-3 text-xs text-[#716B78]">
                    Updated: {formatTimestamp(service.updatedAt || service.createdAt)}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E9E3EF] pt-4">
                    <button
                      type="button"
                      onClick={() => openEditModal(service)}
                      className="cursor-pointer inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E9E3EF] bg-white px-3 py-2 text-xs font-semibold text-[#3B0764] hover:bg-[#F4ECFA] transition-colors"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={togglingId === service.id}
                      onClick={() => handleToggleStatus(service)}
                      className="cursor-pointer inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E9E3EF] bg-white px-3 py-2 text-xs font-semibold text-[#211A2B] hover:bg-[#FAF7FC] disabled:opacity-50 transition-colors"
                    >
                      {active ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-[#716B78]" aria-hidden="true" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          Activate
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setServiceToDelete(service);
                        setDeleteError('');
                      }}
                      aria-label={`Delete ${service.title || 'service'}`}
                      className="cursor-pointer inline-flex items-center justify-center rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24033F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E9E3EF] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E9E3EF] pb-4">
              <h2 id="service-modal-title" className="font-display text-xl font-bold text-[#3B0764]">
                {editingService ? 'Edit Service' : 'Add Service'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-lg p-1.5 text-[#716B78] hover:bg-[#FAF7FC] hover:text-[#3B0764]"
                aria-label="Close service form"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="service-title"
                  className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                >
                  Service Title *
                </label>
                <input
                  id="service-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Outstation Cab Service"
                  className="mt-1.5 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="service-desc"
                  className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                >
                  Short Description *
                </label>
                <textarea
                  id="service-desc"
                  rows={3}
                  value={form.shortDescription}
                  onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
                  placeholder="Concise description displayed on the public Services page..."
                  className="mt-1.5 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="service-image-url"
                  className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                >
                  External HTTPS Image URL (Optional)
                </label>
                <input
                  id="service-image-url"
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="https://example.com/service-photo.jpg"
                  className="mt-1.5 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
                />
                {previewValidHttps && (
                  <div className="mt-2 overflow-hidden rounded-xl border border-[#E9E3EF]">
                    <SmartImage
                      src={form.imageUrl.trim()}
                      alt="Service preview"
                      containerClassName="aspect-[16/9] w-full"
                      fallbackIcon={Briefcase}
                      fallbackText="Preview unavailable"
                    />
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="service-sort-order"
                    className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                  >
                    Sort Order *
                  </label>
                  <input
                    id="service-sort-order"
                    type="number"
                    min="0"
                    value={form.sortOrder}
                    onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#211A2B]">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                      className="h-4 w-4 rounded border-[#E9E3EF] accent-[#3B0764]"
                    />
                    <span>Active (visible on public website)</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E9E3EF] pt-4">
                <Button type="button" variant="outline" onClick={closeModal} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : editingService ? 'Save Changes' : 'Add Service'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {serviceToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24033F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-service-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E9E3EF] bg-white p-6 shadow-2xl">
            <h2 id="delete-service-title" className="font-display text-lg font-bold text-[#3B0764]">
              Delete Service?
            </h2>
            <p className="mt-2 text-sm text-[#716B78]">
              Are you sure you want to permanently delete{' '}
              <strong className="text-[#211A2B]">{serviceToDelete.title}</strong>? This action
              cannot be undone.
            </p>

            {deleteError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <span>{deleteError}</span>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (!deleting) setServiceToDelete(null);
                }}
                disabled={deleting}
              >
                Cancel
              </Button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50 transition-colors"
              >
                {deleting ? 'Deleting...' : 'Delete Service'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
