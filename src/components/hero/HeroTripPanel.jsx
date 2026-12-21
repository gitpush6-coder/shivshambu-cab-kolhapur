import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Navigation } from 'lucide-react';
import Button from '../common/Button';

const TODAY_STR = new Date().toISOString().split('T')[0];

/**
 * Reusable trip-request panel shown in Stage 3 of the cinematic hero
 * and in the booking section. Navigates to /book with preserved query params.
 */
export default function HeroTripPanel({ className = '', idPrefix = 'hero' }) {
  const navigate = useNavigate();
  const [quickTrip, setQuickTrip] = useState({
    pickup: '',
    destination: '',
    date: '',
    tripType: 'one_way',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickTrip.pickup.trim()) params.set('pickup', quickTrip.pickup.trim());
    if (quickTrip.destination.trim()) params.set('destination', quickTrip.destination.trim());
    if (quickTrip.date) params.set('date', quickTrip.date);
    if (quickTrip.tripType) params.set('tripType', quickTrip.tripType);
    const qs = params.toString();
    navigate(qs ? `/book?${qs}` : '/book');
  };

  return (
    <div
      className={`rounded-2xl border border-[#E9E3EF] bg-white/95 p-4 text-[#211A2B] shadow-[0_24px_60px_rgba(36,3,63,0.32)] sm:p-6 ${className}`}
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E9E3EF] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF4D6] text-[#F59E0B]">
            <Navigation className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="font-sans text-sm font-bold text-[#3B0764]">
            Plan Your Trip Request
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#716B78]">
          <Clock className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
          Confirmed by travel desk
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
        <div>
          <label
            htmlFor={`${idPrefix}-pickup`}
            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
          >
            Pickup Location
          </label>
          <input
            id={`${idPrefix}-pickup`}
            type="text"
            value={quickTrip.pickup}
            onChange={(e) => setQuickTrip((p) => ({ ...p, pickup: e.target.value }))}
            placeholder="e.g. Kolhapur"
            className="mt-1 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-destination`}
            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
          >
            Destination
          </label>
          <input
            id={`${idPrefix}-destination`}
            type="text"
            value={quickTrip.destination}
            onChange={(e) => setQuickTrip((p) => ({ ...p, destination: e.target.value }))}
            placeholder="Where are you travelling?"
            className="mt-1 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-date`}
            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
          >
            Travel Date
          </label>
          <input
            id={`${idPrefix}-date`}
            type="date"
            min={TODAY_STR}
            value={quickTrip.date}
            onChange={(e) => setQuickTrip((p) => ({ ...p, date: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-trip-type`}
            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#3B0764]"
          >
            Trip Type
          </label>
          <select
            id={`${idPrefix}-trip-type`}
            value={quickTrip.tripType}
            onChange={(e) => setQuickTrip((p) => ({ ...p, tripType: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-[#E9E3EF] bg-[#FAF7FC] px-3.5 py-2.5 text-sm text-[#211A2B] focus:border-[#3B0764] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3B0764]/15"
          >
            <option value="one_way">One Way</option>
            <option value="round_trip">Round Trip</option>
            <option value="local">Local Travel</option>
            <option value="airport">Airport Transfer</option>
            <option value="custom">Custom / Tour</option>
          </select>
        </div>

        <Button type="submit" size="md" className="w-full py-2.5">
          Book a Cab
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}
