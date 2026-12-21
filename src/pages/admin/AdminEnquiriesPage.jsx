import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ENQUIRY_STATUS_OPTIONS,
  deleteEnquiry,
  getAllEnquiries,
  updateEnquiryStatusAndNotes,
} from '../../services/enquiriesService';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';

const STATUS_LABELS = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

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

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Detail & Edit Modal
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [editStatus, setEditStatus] = useState('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState({ type: '', message: '' });

  // Delete Confirmation Modal
  const [enquiryToDelete, setEnquiryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllEnquiries();
      setEnquiries(data);
    } catch (err) {
      setError(err?.message || 'Unable to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      const matchesStatus =
        statusFilter === 'all' || String(item.status || '').toLowerCase() === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const haystack = [item.name, item.mobileNumber, item.email, item.subject]
        .map((v) => String(v || '').toLowerCase())
        .join(' ');
      return haystack.includes(q);
    });
  }, [enquiries, searchQuery, statusFilter]);

  const hasActiveFilters = Boolean(searchQuery.trim()) || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
  };

  const openDetailModal = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setEditStatus(String(enquiry.status || 'new').toLowerCase());
    setEditNotes(String(enquiry.adminNotes || ''));
    setSaveFeedback({ type: '', message: '' });
  };

  const closeDetailModal = () => {
    if (saving) return;
    setSelectedEnquiry(null);
    setSaveFeedback({ type: '', message: '' });
  };

  const handleSaveEnquiry = async (e) => {
    e.preventDefault();
    if (!selectedEnquiry || saving) return;

    setSaving(true);
    setSaveFeedback({ type: '', message: '' });
    try {
      const updated = await updateEnquiryStatusAndNotes(selectedEnquiry.id, {
        status: editStatus,
        adminNotes: editNotes,
      });

      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === selectedEnquiry.id
            ? {
                ...item,
                status: updated.status,
                adminNotes: updated.adminNotes,
                updatedAt: new Date(),
              }
            : item
        )
      );
      setSelectedEnquiry((prev) =>
        prev
          ? {
              ...prev,
              status: updated.status,
              adminNotes: updated.adminNotes,
              updatedAt: new Date(),
            }
          : null
      );
      setSaveFeedback({ type: 'success', message: 'Enquiry status and notes saved.' });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        message: err?.message || 'Failed to update enquiry.',
      });
    } finally {
      setSaving(false);
    }
  };

  const openDeleteModal = (enquiry) => {
    setEnquiryToDelete(enquiry);
    setDeleteError('');
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setEnquiryToDelete(null);
    setDeleteError('');
  };

  const handleConfirmDelete = async () => {
    if (!enquiryToDelete || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteEnquiry(enquiryToDelete.id);
      setEnquiries((prev) => prev.filter((item) => item.id !== enquiryToDelete.id));
      if (selectedEnquiry?.id === enquiryToDelete.id) {
        setSelectedEnquiry(null);
      }
      setEnquiryToDelete(null);
    } catch (err) {
      setDeleteError(err?.message || 'Unable to delete enquiry.');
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
            Enquiries Manager
          </h1>
          <p className="mt-1 text-sm text-[#716B78]">
            Review customer messages submitted from the Contact page and track responses.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-[#F4ECFA] px-3 py-1 font-display text-xs font-semibold text-[#3B0764]">
            {filteredEnquiries.length} / {enquiries.length} shown
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadEnquiries}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#E9E3EF] bg-white p-4 shadow-xs sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#716B78]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, mobile, email, or subject..."
            aria-label="Search enquiries"
            className="w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] py-2.5 pl-10 pr-3.5 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by enquiry status"
            className="w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm font-medium text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
          >
            <option value="all">All Statuses</option>
            {ENQUIRY_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            className="w-full py-2.5"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </Button>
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
          <Button type="button" size="sm" variant="outline" onClick={loadEnquiries}>
            Retry
          </Button>
        </div>
      )}

      {/* Loading / Empty / List */}
      {loading && enquiries.length === 0 ? (
        <LoadingSpinner className="py-16" />
      ) : filteredEnquiries.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={enquiries.length === 0 ? 'No enquiries yet' : 'No matching enquiries'}
          description={
            enquiries.length === 0
              ? 'Customer enquiries submitted on /contact will appear here.'
              : 'Try adjusting your search query or resetting the status filter.'
          }
          action={
            hasActiveFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={resetFilters}>
                Reset Filters
              </Button>
            ) : null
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
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Subject</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Submitted</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E3EF]">
                  {filteredEnquiries.map((enquiry) => (
                    <tr key={enquiry.id} className="hover:bg-[#FAF7FC]/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#211A2B]">{enquiry.name || '—'}</p>
                        <p className="text-xs text-[#716B78]">{enquiry.mobileNumber || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#716B78] break-all">
                        {enquiry.email || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="max-w-xs truncate font-medium text-[#3B0764]">
                          {enquiry.subject || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <StatusBadge status={enquiry.status || 'new'} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#716B78]">
                        {formatTimestamp(enquiry.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openDetailModal(enquiry)}
                            className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-[#E9E3EF] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#3B0764] hover:bg-[#F4ECFA] transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal(enquiry)}
                            aria-label={`Delete enquiry from ${enquiry.name || 'customer'}`}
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
            {filteredEnquiries.map((enquiry) => (
              <article
                key={enquiry.id}
                className="rounded-2xl border border-[#E9E3EF] bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-base font-bold text-[#211A2B]">
                      {enquiry.name || '—'}
                    </h2>
                    <p className="text-xs text-[#716B78]">{enquiry.mobileNumber || '—'}</p>
                  </div>
                  <StatusBadge status={enquiry.status || 'new'} className="shrink-0" />
                </div>

                <div className="mt-3 space-y-1 border-t border-[#E9E3EF] pt-3 text-xs">
                  <p className="font-medium text-[#3B0764]">{enquiry.subject || '—'}</p>
                  {enquiry.email && <p className="truncate text-[#716B78]">{enquiry.email}</p>}
                  <p className="text-[#716B78]">Submitted: {formatTimestamp(enquiry.createdAt)}</p>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openDetailModal(enquiry)}
                    className="flex-1"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Manage Enquiry
                  </Button>
                  <button
                    type="button"
                    onClick={() => openDeleteModal(enquiry)}
                    aria-label={`Delete enquiry from ${enquiry.name || 'customer'}`}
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
      {selectedEnquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24033F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E9E3EF] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E9E3EF] pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2
                    id="enquiry-modal-title"
                    className="font-display text-xl font-bold text-[#3B0764]"
                  >
                    {selectedEnquiry.name || 'Enquiry Details'}
                  </h2>
                  <StatusBadge status={selectedEnquiry.status || 'new'} />
                </div>
                <p className="mt-1 text-xs text-[#716B78]">
                  Submitted {formatTimestamp(selectedEnquiry.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDetailModal}
                className="cursor-pointer rounded-lg p-1.5 text-[#716B78] hover:bg-[#FAF7FC] hover:text-[#3B0764]"
                aria-label="Close enquiry details"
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
                  {selectedEnquiry.mobileNumber ? (
                    <a
                      href={`tel:${String(selectedEnquiry.mobileNumber).replace(/[^\d+]/g, '')}`}
                      className="inline-flex items-center gap-1.5 hover:text-[#F59E0B]"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {selectedEnquiry.mobileNumber}
                    </a>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>

              <div>
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Email Address
                </dt>
                <dd className="mt-1 font-medium text-[#3B0764] break-all">
                  {isValidEmail(selectedEnquiry.email) ? (
                    <a
                      href={`mailto:${selectedEnquiry.email.trim()}`}
                      className="inline-flex items-center gap-1.5 hover:text-[#F59E0B]"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {selectedEnquiry.email.trim()}
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Subject
                </dt>
                <dd className="mt-1 font-semibold text-[#211A2B]">
                  {selectedEnquiry.subject || '—'}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="font-display text-[11px] uppercase tracking-wider text-[#716B78]">
                  Message
                </dt>
                <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#211A2B]">
                  {selectedEnquiry.message || '—'}
                </dd>
              </div>
            </dl>

            <form onSubmit={handleSaveEnquiry} className="mt-5 space-y-4">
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
                  htmlFor="enquiry-status-select"
                  className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                >
                  Enquiry Status
                </label>
                <select
                  id="enquiry-status-select"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm font-medium text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
                >
                  {ENQUIRY_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="enquiry-admin-notes"
                  className="block font-display text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
                >
                  Admin Notes (Internal)
                </label>
                <textarea
                  id="enquiry-admin-notes"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Add internal follow-up notes or response summary..."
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
      {enquiryToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24033F]/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-enquiry-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E9E3EF] bg-white p-6 shadow-2xl">
            <h2 id="delete-enquiry-title" className="font-display text-lg font-bold text-[#3B0764]">
              Delete Enquiry?
            </h2>
            <p className="mt-2 text-sm text-[#716B78]">
              Are you sure you want to permanently delete the enquiry from{' '}
              <strong className="text-[#211A2B]">{enquiryToDelete.name || 'this sender'}</strong> (
              {enquiryToDelete.subject || 'No subject'})? This action cannot be undone.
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
                {deleting ? 'Deleting...' : 'Delete Enquiry'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
