import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import Button from '../common/Button';
import { useSiteData } from '../../context/SiteDataContext';
import locationRouteIcon from '../../assets/icons/location-route.png';

const FALLBACK_TRIP_TYPES = [
  'Local City Cab Service',
  'Outstation Cab Service',
  'One-Way Cab Service',
  'Round-Trip Cab Service',
  'Airport Transfer Service',
  'Family & Group Travel',
];

function getIndiaTodayString() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/**
 * Reusable trip-request panel shown in Slide 1 of the cinematic hero
 * and in the booking section. Navigates to /book with preserved query params.
 */
export default function HeroTripPanel({ className = '', idPrefix = 'hero' }) {
  const navigate = useNavigate();
  const { services } = useSiteData();
  const todayIndia = getIndiaTodayString();

  const tripTypeOptions = useMemo(() => {
    const titles = services
      .map((s) => String(s?.title || '').trim())
      .filter(Boolean);
    return titles.length > 0 ? titles : FALLBACK_TRIP_TYPES;
  }, [services]);

  const [quickTrip, setQuickTrip] = useState({
    pickup: '',
    destination: '',
    date: '',
    tripType: '',
  });

  const selectedTripType = tripTypeOptions.includes(quickTrip.tripType)
    ? quickTrip.tripType
    : tripTypeOptions[0] || '';

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickTrip.pickup.trim()) params.set('pickup', quickTrip.pickup.trim());
    if (quickTrip.destination.trim()) params.set('destination', quickTrip.destination.trim());
    if (quickTrip.date) params.set('date', quickTrip.date);
    if (selectedTripType) params.set('tripType', selectedTripType);
    const qs = params.toString();
    navigate(qs ? `/book?${qs}` : '/book');
  };

  return (
    <div
      className={`rounded-2xl border border-[#E9E3EF] bg-white/95 p-3.5 text-[#211A2B] shadow-[0_24px_60px_rgba(36,3,63,0.32)] sm:p-5 lg:p-6 ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E9E3EF] pb-2.5 sm:mb-3.5 sm:pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF4D6] sm:h-8 sm:w-8">
            <img
              src={locationRouteIcon}
              alt=""
              aria-hidden="true"
              className="h-4 w-4 object-contain sm:h-5 sm:w-5"
            />
          </div>
          <span className="text-sm font-semibold text-[#3B0764]">
            Plan Your Trip Request
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-display text-[10px] font-medium uppercase tracking-wider text-[#716B78] sm:text-[11px]">
          <Clock className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
          Confirmed by Travel Desk
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-5 lg:items-end">
        <div>
          <label
            htmlFor={`${idPrefix}-pickup`}
            className="block font-display text-[10px] font-semibold uppercase tracking-wider text-[#3B0764] sm:text-[11px]"
          >
            Pickup Location
          </label>
          <input
            id={`${idPrefix}-pickup`}
            type="text"
            value={quickTrip.pickup}
            onChange={(e) => setQuickTrip((p) => ({ ...p, pickup: e.target.value }))}
            placeholder="e.g. Kolhapur"
            className="mt-1 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3 py-2 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15 sm:px-3.5 sm:py-2.5"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-destination`}
            className="block font-display text-[10px] font-semibold uppercase tracking-wider text-[#3B0764] sm:text-[11px]"
          >
            Destination
          </label>
          <input
            id={`${idPrefix}-destination`}
            type="text"
            value={quickTrip.destination}
            onChange={(e) => setQuickTrip((p) => ({ ...p, destination: e.target.value }))}
            placeholder="Where are you travelling?"
            className="mt-1 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3 py-2 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15 sm:px-3.5 sm:py-2.5"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-date`}
            className="block font-display text-[10px] font-semibold uppercase tracking-wider text-[#3B0764] sm:text-[11px]"
          >
            Travel Date
          </label>
          <input
            id={`${idPrefix}-date`}
            type="date"
            min={todayIndia}
            value={quickTrip.date}
            onChange={(e) => setQuickTrip((p) => ({ ...p, date: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3 py-2 text-sm text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15 sm:px-3.5 sm:py-2.5"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-trip-type`}
            className="block font-display text-[10px] font-semibold uppercase tracking-wider text-[#3B0764] sm:text-[11px]"
          >
            Trip Type
          </label>
          <select
            id={`${idPrefix}-trip-type`}
            value={selectedTripType}
            onChange={(e) => setQuickTrip((p) => ({ ...p, tripType: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3 py-2 text-sm text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15 sm:px-3.5 sm:py-2.5"
          >
            {tripTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit" size="md" className="w-full py-2.5 sm:col-span-2 lg:col-span-1">
          Book a Cab
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}
