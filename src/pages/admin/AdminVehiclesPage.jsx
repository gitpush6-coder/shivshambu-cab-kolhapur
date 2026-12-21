import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Car,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Fuel,
  Luggage,
  Plus,
  RefreshCw,
  Snowflake,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  createVehicle,
  deleteVehicle,
  getAllVehicles,
  toggleVehicleStatus,
  updateVehicle,
} from '../../services/adminVehiclesService';
import { resolveVehicleImage } from '../../utils/vehicleImages';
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

function formatSeating(value) {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  if (!text) return '';
  return /^\d+$/.test(text) ? `${text} Seats` : text;
}

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionBanner, setActionBanner] = useState({ type: '', message: '' });

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: '',
    seatingCapacity: '',
    fuelType: '',
    luggageCapacity: '',
    notes: '',
    imageUrl: '',
    isActive: true,
    sortOrder: '1',
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Toggle status tracking
  const [togglingId, setTogglingId] = useState('');

  // Delete Confirmation Modal
  const [vehicleToDelete, setVehicleToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllVehicles();
      setVehicles(data);
    } catch (err) {
      setError(err?.message || 'Unable to load vehicles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const counts = useMemo(() => {
    const active = vehicles.filter((v) => v.isActive === true).length;
    return {
      total: vehicles.length,
      active,
      inactive: vehicles.length - active,
    };
  }, [vehicles]);

  const openAddModal = () => {
    setEditingVehicle(null);
    setForm({
      name: '',
      category: '',
      seatingCapacity: '',
      fuelType: '',
      luggageCapacity: '',
      notes: '',
      imageUrl: '',
      isActive: true,
      sortOrder: String(getNextSortOrder(vehicles)),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (vehicle) => {
    setEditingVehicle(vehicle);
    setForm({
      name: String(vehicle.name || ''),
      category: String(vehicle.category || ''),
      seatingCapacity: String(vehicle.seatingCapacity ?? ''),
      fuelType: String(vehicle.fuelType || ''),
      luggageCapacity: String(vehicle.luggageCapacity || ''),
      notes: String(vehicle.notes || ''),
      imageUrl: String(vehicle.imageUrl || ''),
      isActive: vehicle.isActive === true,
      sortOrder: String(vehicle.sortOrder ?? 0),
    });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingVehicle(null);
    setFormError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setFormError('');
    setActionBanner({ type: '', message: '' });

    const name = form.name.trim();
    const category = form.category.trim();
    const seatingCapacity = form.seatingCapacity.trim();
    const fuelType = form.fuelType.trim();
    const luggageCapacity = form.luggageCapacity.trim();
    const notes = form.notes.trim();
    const imageUrl = form.imageUrl.trim();
    const sortOrderNum = Number(form.sortOrder);

    if (name.length < 2 || name.length > 120) {
      setFormError('Vehicle name must be between 2 and 120 characters.');
      return;
    }
    if (category.length > 100) {
      setFormError('Category must be 100 characters or fewer.');
      return;
    }
    if (notes.length > 1000) {
      setFormError('Notes must be 1000 characters or fewer.');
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

    const payload = {
      name,
      category,
      seatingCapacity,
      fuelType,
      luggageCapacity,
      notes,
      imageUrl,
      isActive: form.isActive,
      sortOrder: sortOrderNum,
    };

    setSaving(true);
    try {
      if (editingVehicle) {
        await updateVehicle(editingVehicle.id, payload);
        setActionBanner({ type: 'success', message: `Updated "${name}".` });
      } else {
        await createVehicle(payload);
        setActionBanner({ type: 'success', message: `Added "${name}".` });
      }
      setModalOpen(false);
      setEditingVehicle(null);
      await loadVehicles();
    } catch (err) {
      setFormError(err?.message || 'Unable to save vehicle.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (vehicle) => {
    if (togglingId) return;
    setTogglingId(vehicle.id);
    setActionBanner({ type: '', message: '' });
    const nextActive = !(vehicle.isActive === true);
    try {
      await toggleVehicleStatus(vehicle.id, nextActive);
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === vehicle.id ? { ...v, isActive: nextActive, updatedAt: new Date() } : v
        )
      );
      setActionBanner({
        type: 'success',
        message: `"${vehicle.name}" marked as ${nextActive ? 'Active' : 'Inactive'}.`,
      });
    } catch (err) {
      setActionBanner({
        type: 'error',
        message: err?.message || 'Unable to update vehicle status.',
      });
    } finally {
      setTogglingId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!vehicleToDelete || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteVehicle(vehicleToDelete.id);
      setVehicles((prev) => prev.filter((v) => v.id !== vehicleToDelete.id));
      setActionBanner({
        type: 'success',
        message: `Deleted "${vehicleToDelete.name}".`,
      });
      setVehicleToDelete(null);
    } catch (err) {
      setDeleteError(err?.message || 'Unable to delete vehicle.');
    } finally {
      setDeleting(false);
    }
  };

  const previewValidHttps = /^https:\/\/\S+/i.test(form.imageUrl.trim());
  const fallbackPreviewUrl = !form.imageUrl.trim()
    ? resolveVehicleImage({ name: form.name, imageUrl: '' })
    : '';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B0764] sm:text-3xl">
            Vehicles Manager
          </h1>
          <p className="mt-1 text-sm text-[#716B78]">
            Manage fleet entries, capacities, and external HTTPS vehicle image URLs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadVehicles}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </Button>
          <Button type="button" size="sm" onClick={openAddModal}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Vehicle
          </Button>
        </div>
      </div>

      {/* Counts Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-[#F4ECFA] px-3.5 py-1 font-display text-xs font-semibold text-[#3B0764]">
          Total: {counts.total}
        </span>
        <span className="rounded-full bg-emerald-50 px-3.5 py-1 font-display text-xs font-semibold text-emerald-800">
          Active: {counts.active}
        </span>
        <span className="rounded-full bg-gray-100 px-3.5 py-1 font-display text-xs font-semibold text-gray-700">
          Inactive: {counts.inactive}
        </span>
      </div>

      {/* Feedback Banner */}
      {actionBanner.message && (
        <div
          role={actionBanner.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            actionBanner.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionBanner.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            )}
            <span>{actionBanner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionBanner({ type: '', message: '' })}
            className="text-xs font-semibold underline hover:no-underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={loadVehicles}>
            Retry
          </Button>
        </div>
      )}

      {/* Vehicles Grid / Empty / Loading */}
      {loading ? (
        <LoadingSpinner className="py-16" />
      ) : vehicles.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles in Firestore yet"
          description="Add your first vehicle entry to manage fleet details and external HTTPS images. Until active vehicles are added here, the public website displays the baseline fleet roster."
          action={
            <Button type="button" onClick={openAddModal}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Vehicle
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((vehicle) => {
            const isActive = vehicle.isActive === true;
            const isToggling = togglingId === vehicle.id;
            const seatingLabel = formatSeating(vehicle.seatingCapacity);

            return (
              <article
                key={vehicle.id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all ${
                  isActive ? 'border-[#E9E3EF]' : 'border-gray-200 opacity-85'
                }`}
              >
                <div className="relative">
                  <SmartImage
                    src={resolveVehicleImage(vehicle)}
                    alt={vehicle.name}
                    containerClassName="aspect-[16/10] w-full"
                    fallbackIcon={Car}
                    fallbackText="Vehicle photo"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-xs ${
                        isActive
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-700 text-white'
                      }`}
                    >
                      {isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="rounded-full bg-[#24033F]/85 px-2.5 py-0.5 font-display text-[11px] font-semibold text-white backdrop-blur-xs">
                      Order: {vehicle.sortOrder ?? 0}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-[#3B0764]">
                      {vehicle.name}
                    </h2>
                    {vehicle.category && (
                      <span className="shrink-0 rounded-full bg-[#FFF4D6] px-2.5 py-0.5 text-xs font-semibold text-[#F59E0B]">
                        {vehicle.category}
                      </span>
                    )}
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-2.5 text-xs text-[#716B78]">
                    {seatingLabel && (
                      <div className="col-span-2 flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[#3B0764]" aria-hidden="true" />
                        <span>{seatingLabel}</span>
                      </div>
                    )}
                    {typeof vehicle.acAvailable === 'boolean' && (
                      <div className="flex items-center gap-1.5">
                        <Snowflake className="h-3.5 w-3.5 text-[#3B0764]" aria-hidden="true" />
                        <span>{vehicle.acAvailable ? 'AC' : 'Non-AC'}</span>
                      </div>
                    )}
                    {vehicle.fuelType && (
                      <div className="flex items-center gap-1.5">
                        <Fuel className="h-3.5 w-3.5 text-[#3B0764]" aria-hidden="true" />
                        <span>{vehicle.fuelType}</span>
                      </div>
                    )}
                    {vehicle.luggageCapacity && (
                      <div className="flex items-center gap-1.5">
                        <Luggage className="h-3.5 w-3.5 text-[#3B0764]" aria-hidden="true" />
                        <span>{vehicle.luggageCapacity}</span>
                      </div>
                    )}
                  </dl>

                  {vehicle.notes && (
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#716B78]">
                      {vehicle.notes}
                    </p>
                  )}

                  <p className="mt-3 text-[11px] font-medium text-[#716B78]">
                    Updated: {formatTimestamp(vehicle.updatedAt || vehicle.createdAt)}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E9E3EF] pt-3.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(vehicle)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E9E3EF] px-3 py-1.5 text-xs font-semibold text-[#3B0764] hover:bg-[#FAF7FC] transition-colors"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleStatus(vehicle)}
                      disabled={isToggling}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E9E3EF] px-3 py-1.5 text-xs font-semibold text-[#211A2B] hover:bg-[#FAF7FC] disabled:opacity-50 transition-colors"
                    >
                      {isActive ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                          {isToggling ? 'Updating...' : 'Deactivate'}
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          {isToggling ? 'Updating...' : 'Activate'}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError('');
                        setVehicleToDelete(vehicle);
                      }}
                      className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
                      aria-label={`Delete ${vehicle.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Vehicle Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24033F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vehicle-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E9E3EF] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E9E3EF] pb-4">
              <h2 id="vehicle-modal-title" className="font-display text-xl font-bold text-[#3B0764]">
                {editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="cursor-pointer rounded-lg p-1.5 text-[#716B78] hover:bg-[#FAF7FC] hover:text-[#3B0764]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label htmlFor="vehicle-name" className="mb-1 block text-xs font-semibold text-[#3B0764]">
                  Vehicle Name *
                </label>
                <input
                  id="vehicle-name"
                  type="text"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Toyota Innova Crysta"
                  className="w-full rounded-xl border border-[#E9E3EF] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vehicle-category" className="mb-1 block text-xs font-semibold text-[#3B0764]">
                    Category (optional)
                  </label>
                  <input
                    id="vehicle-category"
                    type="text"
                    maxLength={100}
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    placeholder="e.g., Premium MPV"
                    className="w-full rounded-xl border border-[#E9E3EF] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="vehicle-seating" className="mb-1 block text-xs font-semibold text-[#3B0764]">
                    Seating Capacity (optional)
                  </label>
                  <input
                    id="vehicle-seating"
                    type="text"
                    maxLength={80}
                    value={form.seatingCapacity}
                    onChange={(e) => setForm((f) => ({ ...f, seatingCapacity: e.target.value }))}
                    placeholder="e.g., 7 or As per vehicle model"
                    className="w-full rounded-xl border border-[#E9E3EF] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vehicle-fuel" className="mb-1 block text-xs font-semibold text-[#3B0764]">
                    Fuel Type (optional)
                  </label>
                  <input
                    id="vehicle-fuel"
                    type="text"
                    maxLength={60}
                    value={form.fuelType}
                    onChange={(e) => setForm((f) => ({ ...f, fuelType: e.target.value }))}
                    placeholder="e.g., Diesel"
                    className="w-full rounded-xl border border-[#E9E3EF] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="vehicle-luggage" className="mb-1 block text-xs font-semibold text-[#3B0764]">
                    Luggage Capacity (optional)
                  </label>
                  <input
                    id="vehicle-luggage"
                    type="text"
                    maxLength={80}
                    value={form.luggageCapacity}
                    onChange={(e) => setForm((f) => ({ ...f, luggageCapacity: e.target.value }))}
                    placeholder="e.g., 4 bags"
                    className="w-full rounded-xl border border-[#E9E3EF] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="vehicle-notes" className="mb-1 block text-xs font-semibold text-[#3B0764]">
                  Notes (optional)
                </label>
                <textarea
                  id="vehicle-notes"
                  rows={3}
                  maxLength={1000}
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Optional vehicle notes..."
                  className="w-full rounded-xl border border-[#E9E3EF] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="vehicle-image" className="mb-1 block text-xs font-semibold text-[#3B0764]">
                  External Image URL (HTTPS, optional)
                </label>
                <input
                  id="vehicle-image"
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[#E9E3EF] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:outline-none"
                />
                {form.imageUrl.trim() ? (
                  <div className="mt-2.5">
                    {previewValidHttps ? (
                      <SmartImage
                        src={form.imageUrl.trim()}
                        alt="Vehicle preview"
                        containerClassName="aspect-[16/9] w-full rounded-xl border border-[#E9E3EF]"
                        fallbackIcon={Car}
                        fallbackText="Could not load preview"
                      />
                    ) : (
                      <p className="text-xs text-amber-700">
                        Enter a valid URL starting with https:// to preview.
                      </p>
                    )}
                  </div>
                ) : fallbackPreviewUrl ? (
                  <div className="mt-2.5 space-y-1.5">
                    <SmartImage
                      src={fallbackPreviewUrl}
                      alt={`${form.name || 'Vehicle'} local fallback preview`}
                      containerClassName="aspect-[16/9] w-full rounded-xl border border-[#E9E3EF]"
                      fallbackIcon={Car}
                      fallbackText="Vehicle photo"
                    />
                    <p className="text-[11px] text-[#716B78]">
                      Showing matched local fleet asset fallback. Leave blank to keep this fallback or enter an external HTTPS URL.
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vehicle-order" className="mb-1 block text-xs font-semibold text-[#3B0764]">
                    Sort Order *
                  </label>
                  <input
                    id="vehicle-order"
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={form.sortOrder}
                    onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
                    className="w-full rounded-xl border border-[#E9E3EF] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:outline-none"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#211A2B]">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                      className="h-4 w-4 rounded border-[#E9E3EF] text-[#3B0764] focus:ring-[#3B0764]"
                    />
                    Active (visible on public site)
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#E9E3EF] pt-4">
                <Button type="button" variant="outline" onClick={closeModal} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : editingVehicle ? 'Save Changes' : 'Add Vehicle'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {vehicleToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24033F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-vehicle-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E9E3EF] bg-white p-6 shadow-2xl">
            <h2 id="delete-vehicle-title" className="font-display text-lg font-bold text-[#3B0764]">
              Delete Vehicle?
            </h2>
            <p className="mt-2 text-sm text-[#716B78]">
              Are you sure you want to permanently delete{' '}
              <strong className="text-[#211A2B]">{vehicleToDelete.name}</strong>? This action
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
                  if (!deleting) setVehicleToDelete(null);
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
                {deleting ? 'Deleting...' : 'Delete Vehicle'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
