import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Eye,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  BOOKING_STATUS_OPTIONS,
  TRIP_TYPE_LABELS,
  deleteBooking,
  getAllBookings,
  updateBookingStatusAndNotes,
} from '../../services/bookingsService';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';

function formatTimestamp(value) {
  if (!value) return '—';
  let dateObj = null;
  if (typeof value.toDate === 'function') dateObj = value.toDate();
  else if (typeof value.seconds === 'number') dateObj = new Date(value.seconds * 1000);
  else if (value instanceof Date) dateObj = value;
  if (!dateObj || Number.isNaN(dateObj.getTime())) return '—';
  return dateObj.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Detail & Edit Modal state
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [editStatus, setEditStatus] = useState('pending');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState({ type: '', message: '' });

  // Delete Confirmation Modal state
  const [bookingToDelete, setBookingToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllBookings();
      setBookings(data);
    } catch (err) {
      setError(err?.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus =
        statusFilter === 'all' || String(b.status || '').toLowerCase() === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const haystack = [
        b.customerName,
        b.mobileNumber,
        b.pickupLocation,
        b.destination,
      ]
        .map((v) => String(v || '').toLowerCase())
        .join(' ');
      return haystack.includes(q);
    });
  }, [bookings, searchQuery, statusFilter]);

  const openDetailModal = (booking) => {
    setSelectedBooking(booking);
    setEditStatus(String(booking.status || 'pending').toLowerCase());
    setEditNotes(String(booking.adminNotes || ''));
    setSaveFeedback({ type: '', message: '' });
  };

  const closeDetailModal = () => {
    if (saving) return;
    setSelectedBooking(null);
    setSaveFeedback({ type: '', message: '' });
  };

  const handleSaveBooking = async (e) => {
    e.preventDefault();
    if (!selectedBooking || saving) return;

    setSaving(true);
    setSaveFeedback({ type: '', message: '' });
    try {
      const updated = await updateBookingStatusAndNotes(selectedBooking.id, {
        status: editStatus,
        adminNotes: editNotes,
      });

      setBookings((prev) =>
        prev.map((b) =>
          b.id === selectedBooking.id
            ? { ...b, status: updated.status, adminNotes: updated.adminNotes, updatedAt: new Date() }
            : b
        )
      );
      setSelectedBooking((prev) =>
        prev
          ? {
              ...prev,
              status: updated.status,
              adminNotes: updated.adminNotes,
              updatedAt: new Date(),
            }
          : null
      );
      setSaveFeedback({ type: 'success', message: 'Booking status and notes saved.' });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        message: err?.message || 'Failed to update booking.',
      });
    } finally {
      setSaving(false);
    }
  };

  const openDeleteModal = (booking) => {
    setBookingToDelete(booking);
    setDeleteError('');
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setBookingToDelete(null);
    setDeleteError('');
  };

  const handleConfirmDelete = async () => {
    if (!bookingToDelete || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteBooking(bookingToDelete.id);
      setBookings((prev) => prev.filter((b) => b.id !== bookingToDelete.id));
      if (selectedBooking?.id === bookingToDelete.id) {
        setSelectedBooking(null);
      }
      setBookingToDelete(null);
    } catch (err) {
      setDeleteError(err?.message || 'Unable to delete booking.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B0764] sm:text-3xl">
            Bookings Manager
          </h1>
          <p className="mt-1 text-sm text-[#716B78]">
            Review customer cab requests, coordinate routes, and update booking statuses.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-[#F4ECFA] px-3 py-1 font-display text-xs font-semibold text-[#3B0764]">
            {filteredBookings.length} / {bookings.length} shown
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadBookings}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="grid gap-3 rounded-2xl border border-[#E9E3EF] bg-white p-4 shadow-xs sm:grid-cols-12">
        <div className="relative sm:col-span-8">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#716B78]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, mobile, pickup, or destination..."
            aria-label="Search bookings"
            className="w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] py-2.5 pl-10 pr-3.5 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by booking status"
            className="w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm font-medium text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
          >
            <option value="all">All Statuses</option>
            {BOOKING_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={loadBookings}>
            Retry
          </Button>
        </div>
      )}

      {/* Loading / Empty / List */}
      {loading && bookings.length === 0 ? (
        <LoadingSpinner className="py-16" />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={bookings.length === 0 ? 'No bookings yet' : 'No matching bookings'}
          description={
            bookings.length === 0
              ? 'Customer trip requests submitted on /book will appear here.'
              : 'Try adjusting your search query or status filter.'
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#E9E3EF] bg-white shadow-xs lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E9E3EF] bg-[#FAF7FC] font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  <tr>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Route</th>
                    <th className="px-4 py-3.5">Schedule</th>
                    <th className="px-4 py-3.5">Trip</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Submitted</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E3EF]">
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-[#FAF7FC]/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#211A2B]">
                          {booking.customerName || '—'}
                        </p>
                        <p className="text-xs text-[#716B78]">{booking.mobileNumber || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#3B0764]">
                          {booking.pickupLocation || '—'}
                        </p>
                        <p className="text-xs text-[#716B78]">
                          &rarr; {booking.destination || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#211A2B]">
                        <p className="font-medium">{booking.travelDate || '—'}</p>
                        <p className="text-[#716B78]">{booking.travelTime || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#211A2B]">
                        <p>{TRIP_TYPE_LABELS[booking.tripType] || booking.tripType || '—'}</p>
                        <p className="text-[#716B78]">{booking.passengers ?? '—'} pax</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={booking.status || 'pending'} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#716B78]">
                        {formatTimestamp(booking.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openDetailModal(booking)}
                            className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-[#E9E3EF] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#3B0764] hover:bg-[#F4ECFA] transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal(booking)}
                            aria-label={`Delete booking for ${booking.customerName || 'customer'}`}
                            className="cursor-pointer inline-flex items-center rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Cards */}
          <div className="grid gap-4 lg:hidden">
            {filteredBookings.map((booking) => (
              <article
                key={booking.id}
                className="rounded-2xl border border-[#E9E3EF] bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-bold text-[#211A2B]">
                      {booking.customerName || '—'}
                    </h2>
                    <p className="text-xs text-[#716B78]">{booking.mobileNumber || '—'}</p>
                  </div>
                  <StatusBadge status={booking.status || 'pending'} className="shrink-0" />
                </div>

                <div className="mt-3 space-y-1.5 border-t border-[#E9E3EF] pt-3 text-xs">
                  <p className="font-medium text-[#3B0764]">
                    {booking.pickupLocation || '—'} &rarr; {booking.destination || '—'}
                  </p>
                  <p className="text-[#716B78]">
                    {booking.travelDate || '—'} at {booking.travelTime || '—'} &middot;{' '}
                    {TRIP_TYPE_LABELS[booking.tripType] || booking.tripType || '—'} &middot;{' '}
                    {booking.passengers ?? '—'} pax
                  </p>
                  <p className="text-[#716B78]">Submitted: {formatTimestamp(booking.createdAt)}</p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openDetailModal(booking)}
                    className="flex-1"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Manage Booking
                  </Button>
                  <button
                    type="button"
                    onClick={() => openDeleteModal(booking)}
                    aria-label={`Delete booking for ${booking.customerName || 'customer'}`}
                    className="cursor-pointer inline-flex items-center justify-center rounded-xl border border-rose-200 px-3 py-2 text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Detail & Status Management Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24033F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E9E3EF] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E9E3EF] pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 id="booking-modal-title" className="font-display text-xl font-bold text-[#3B0764]">
                    {selectedBooking.customerName || 'Booking Details'}
                  </h2>
                  <StatusBadge status={selectedBooking.status || 'pending'} />
                </div>
                <p className="mt-1 text-xs text-[#716B78]">
                  Submitted {formatTimestamp(selectedBooking.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDetailModal}
                className="cursor-pointer rounded-lg p-1.5 text-[#716B78] hover:bg-[#FAF7FC] hover:text-[#3B0764]"
                aria-label="Close booking details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-5 grid gap-4 rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Mobile Number
                </dt>
                <dd className="mt-1 font-semibold text-[#3B0764]">
                  {selectedBooking.mobileNumber ? (
                    <a
                      href={`tel:${String(selectedBooking.mobileNumber).replace(/[^\d+]/g, '')}`}
                      className="inline-flex items-center gap-1.5 hover:text-[#F59E0B]"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {selectedBooking.mobileNumber}
                    </a>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>

              <div>
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Trip Type &amp; Passengers
                </dt>
                <dd className="mt-1 font-medium text-[#211A2B]">
                  {TRIP_TYPE_LABELS[selectedBooking.tripType] || selectedBooking.tripType || '—'}{' '}
                  &middot; {selectedBooking.passengers ?? '—'} passengers
                </dd>
              </div>

              <div>
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Pickup Location
                </dt>
                <dd className="mt-1 font-medium text-[#211A2B]">
                  {selectedBooking.pickupLocation || '—'}
                </dd>
              </div>

              <div>
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Destination
                </dt>
                <dd className="mt-1 font-medium text-[#211A2B]">
                  {selectedBooking.destination || '—'}
                </dd>
              </div>

              <div>
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Travel Date &amp; Time
                </dt>
                <dd className="mt-1 font-medium text-[#211A2B]">
                  {selectedBooking.travelDate || '—'} at {selectedBooking.travelTime || '—'}
                </dd>
              </div>

              <div>
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Last Updated
                </dt>
                <dd className="mt-1 text-xs text-[#716B78]">
                  {formatTimestamp(selectedBooking.updatedAt)}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Additional Requirements
                </dt>
                <dd className="mt-1 text-sm text-[#211A2B]">
                  {selectedBooking.additionalRequirements || 'None provided'}
                </dd>
              </div>
            </dl>

            <form onSubmit={handleSaveBooking} className="mt-5 space-y-4">
              {saveFeedback.message && (
                <div
                  role="alert"
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                    saveFeedback.type === 'success'
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                >
                  {saveFeedback.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{saveFeedback.message}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="booking-status-select"
                  className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                >
                  Booking Status
                </label>
                <select
                  id="booking-status-select"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm font-medium text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
                >
                  {BOOKING_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st.charAt(0).toUpperCase() + st.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="booking-admin-notes"
                  className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                >
                  Admin Notes (Internal)
                </label>
                <textarea
                  id="booking-admin-notes"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Add internal coordination notes, driver assignment, or call summary..."
                  className="mt-1.5 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E9E3EF] pt-4">
                <Button type="button" variant="outline" onClick={closeDetailModal} disabled={saving}>
                  Close
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {bookingToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24033F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-booking-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E9E3EF] bg-white p-6 shadow-2xl">
            <h2 id="delete-booking-title" className="font-display text-lg font-bold text-[#3B0764]">
              Delete Booking Request?
            </h2>
            <p className="mt-2 text-sm text-[#716B78]">
              Are you sure you want to permanently delete the booking for{' '}
              <strong className="text-[#211A2B]">
                {bookingToDelete.customerName || 'this customer'}
              </strong>{' '}
              ({bookingToDelete.pickupLocation || '—'} &rarr; {bookingToDelete.destination || '—'})?
              This action cannot be undone.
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
              <Button type="button" variant="outline" onClick={closeDeleteModal} disabled={deleting}>
                Cancel
              </Button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50 transition-colors"
              >
                {deleting ? 'Deleting...' : 'Delete Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
