import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CalendarCheck,
  Car,
  Clock,
  Inbox,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { fetchAdminDashboardData } from '../../services/adminDashboardService';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';

function formatCreatedDate(value) {
  if (!value) return '—';
  let dateObj = null;
  if (typeof value.toDate === 'function') {
    dateObj = value.toDate();
  } else if (typeof value.seconds === 'number') {
    dateObj = new Date(value.seconds * 1000);
  } else if (value instanceof Date) {
    dateObj = value;
  }
  if (!dateObj || Number.isNaN(dateObj.getTime())) return '—';
  return dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchAdminDashboardData();
      setData(result);
    } catch (err) {
      setError(err?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B0764]">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-[#716B78]">
            Live summary of bookings, customer enquiries, services, and fleet.
          </p>
        </div>
        <LoadingSpinner className="py-16" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B0764]">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-[#716B78]">
            Live summary of bookings, customer enquiries, services, and fleet.
          </p>
        </div>
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-bold">Unable to load dashboard</h2>
              <p className="mt-1 text-sm text-rose-800">{error}</p>
              <div className="mt-4">
                <Button type="button" size="sm" onClick={loadDashboard}>
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stats = data?.stats || {
    totalBookings: 0,
    pendingBookings: 0,
    totalEnquiries: 0,
    newEnquiries: 0,
    activeServices: 0,
    activeVehicles: 0,
  };
  const recentBookings = data?.recentBookings || [];
  const recentEnquiries = data?.recentEnquiries || [];

  const statCards = [
    {
      label: 'Total Bookings',
      value: stats.totalBookings,
      icon: CalendarCheck,
      accent: 'bg-[#F4ECFA] text-[#3B0764]',
    },
    {
      label: 'Pending Bookings',
      value: stats.pendingBookings,
      icon: Clock,
      accent: 'bg-[#FFF4D6] text-[#F59E0B]',
    },
    {
      label: 'Total Enquiries',
      value: stats.totalEnquiries,
      icon: MessageSquare,
      accent: 'bg-[#F4ECFA] text-[#6D28A8]',
    },
    {
      label: 'New Enquiries',
      value: stats.newEnquiries,
      icon: Inbox,
      accent: 'bg-[#FFF4D6] text-[#F59E0B]',
    },
    {
      label: 'Active Services',
      value: stats.activeServices,
      icon: Briefcase,
      accent: 'bg-[#F4ECFA] text-[#3B0764]',
    },
    {
      label: 'Active Vehicles',
      value: stats.activeVehicles,
      icon: Car,
      accent: 'bg-[#F4ECFA] text-[#6D28A8]',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B0764] sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-[#716B78]">
            Live summary of bookings, customer enquiries, services, and fleet.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadDashboard}
          disabled={loading}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={loadDashboard}>
            Retry
          </Button>
        </div>
      )}

      {/* Six Summary Statistic Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-2xl border border-[#E9E3EF] bg-white p-5 shadow-xs"
            >
              <div>
                <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-[#716B78]">
                  {card.label}
                </p>
                <p className="mt-2 font-display text-3xl font-bold text-[#211A2B]">
                  {card.value}
                </p>
              </div>
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.accent}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Bookings & Recent Enquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Bookings */}
        <section className="flex flex-col rounded-2xl border border-[#E9E3EF] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E9E3EF] px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#3B0764]">Recent Bookings</h2>
              <p className="text-xs text-[#716B78]">Latest 5 trip requests</p>
            </div>
            <Link
              to="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B0764] hover:text-[#F59E0B] transition-colors"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex-1 p-5">
            {recentBookings.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No bookings yet"
                description="Customer cab requests submitted on the public booking page will appear here."
              />
            ) : (
              <ul className="divide-y divide-[#E9E3EF]">
                {recentBookings.map((booking) => (
                  <li key={booking.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#211A2B]">
                          {booking.customerName || 'Unnamed Customer'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#716B78]">
                          {booking.mobileNumber || '—'} &middot;{' '}
                          {booking.travelDate || 'Date not set'}
                        </p>
                        <p className="mt-1 truncate text-xs font-medium text-[#3B0764]">
                          {booking.pickupLocation || '—'} &rarr; {booking.destination || '—'}
                        </p>
                      </div>
                      <StatusBadge status={booking.status || 'pending'} className="shrink-0" />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Recent Enquiries */}
        <section className="flex flex-col rounded-2xl border border-[#E9E3EF] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E9E3EF] px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#3B0764]">Recent Enquiries</h2>
              <p className="text-xs text-[#716B78]">Latest 5 contact messages</p>
            </div>
            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B0764] hover:text-[#F59E0B] transition-colors"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex-1 p-5">
            {recentEnquiries.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="No enquiries yet"
                description="Customer messages submitted from the Contact page will appear here."
              />
            ) : (
              <ul className="divide-y divide-[#E9E3EF]">
                {recentEnquiries.map((enquiry) => (
                  <li key={enquiry.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#211A2B]">
                          {enquiry.name || 'Unnamed Sender'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#716B78]">
                          {enquiry.mobileNumber || '—'} &middot;{' '}
                          {formatCreatedDate(enquiry.createdAt)}
                        </p>
                        <p className="mt-1 truncate text-xs font-medium text-[#3B0764]">
                          {enquiry.subject || 'No subject'}
                        </p>
                      </div>
                      <StatusBadge status={enquiry.status || 'new'} className="shrink-0" />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
