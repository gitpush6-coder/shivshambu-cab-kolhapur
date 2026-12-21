import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarCheck, Phone, Clock, AlertCircle, Mail, ShieldCheck } from 'lucide-react';
import Button from '../../components/common/Button';
import SmartImage from '../../components/common/SmartImage';
import { useSiteData } from '../../context/SiteDataContext';
import { createBooking } from '../../services/bookingsService';
import { BUSINESS_INFO } from '../../utils/constants';
import { normalizeIndianMobile } from '../../utils/validation';

function getIndiaTodayString() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

const LEGACY_PARAM_TO_TITLE = {
  one_way: 'One-Way Cab Service',
  round_trip: 'Round-Trip Cab Service',
  local: 'Local City Cab Service',
  airport: 'Airport Transfer Service',
  custom: 'Outstation Cab Service',
};

const FALLBACK_TRIP_TYPES = [
  'Local City Cab Service',
  'Outstation Cab Service',
  'One-Way Cab Service',
  'Round-Trip Cab Service',
  'Airport Transfer Service',
  'Family & Group Travel',
  'Corporate Travel',
];

export default function BookingPage() {
  const { services } = useSiteData();
  const [searchParams] = useSearchParams();
  const paramTripType = searchParams.get('tripType');

  const tripTypeOptions = useMemo(() => {
    const titles = services
      .map((s) => String(s?.title || '').trim())
      .filter(Boolean);
    return titles.length > 0 ? titles : FALLBACK_TRIP_TYPES;
  }, [services]);

  const resolveInitialTripType = (options) => {
    if (paramTripType) {
      if (options.includes(paramTripType)) return paramTripType;
      const mapped = LEGACY_PARAM_TO_TITLE[paramTripType];
      if (mapped && options.includes(mapped)) return mapped;
    }
    return options[0] || '';
  };

  const todayIndia = getIndiaTodayString();
  const [form, setForm] = useState(() => ({
    customerName: '',
    mobileNumber: '',
    pickupLocation: searchParams.get('pickup') || '',
    destination: searchParams.get('destination') || '',
    travelDate: searchParams.get('date') || '',
    travelTime: '',
    tripType: resolveInitialTripType(tripTypeOptions),
    passengers: '1',
    additionalRequirements: '',
  }));

  const selectedTripType = tripTypeOptions.includes(form.tripType)
    ? form.tripType
    : resolveInitialTripType(tripTypeOptions);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const inFlightRef = useRef(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const validate = () => {
    const nextErrors = {};
    const nameLen = form.customerName.trim().length;
    if (nameLen < 2 || nameLen > 120) {
      nextErrors.customerName = 'Please enter your full name (2–120 characters).';
    }
    if (!normalizeIndianMobile(form.mobileNumber)) {
      nextErrors.mobileNumber =
        'Please enter a valid 10-digit Indian mobile number (starting with 6–9, optional +91).';
    }
    const pickupLen = form.pickupLocation.trim().length;
    if (pickupLen < 2 || pickupLen > 200) {
      nextErrors.pickupLocation = 'Please enter a pickup location (2–200 characters).';
    }
    const destLen = form.destination.trim().length;
    if (destLen < 2 || destLen > 200) {
      nextErrors.destination = 'Please enter a destination (2–200 characters).';
    }
    if (!form.travelDate || !/^\d{4}-\d{2}-\d{2}$/.test(form.travelDate)) {
      nextErrors.travelDate = 'Please select a valid travel date.';
    } else if (form.travelDate < getIndiaTodayString()) {
      nextErrors.travelDate = 'Travel date cannot be in the past. Please select today or a future date.';
    }
    if (!form.travelTime || form.travelTime.length < 3 || form.travelTime.length > 20) {
      nextErrors.travelTime = 'Please select a valid pickup time.';
    }
    if (!selectedTripType || !tripTypeOptions.includes(selectedTripType)) {
      nextErrors.tripType = 'Please select a valid trip type.';
    }
    const pax = Number.parseInt(String(form.passengers), 10);
    if (!Number.isInteger(pax) || String(pax) !== String(form.passengers).trim() || pax < 1 || pax > 50) {
      nextErrors.passengers = 'Passengers must be a whole number between 1 and 50.';
    }
    if (form.additionalRequirements.trim().length > 1000) {
      nextErrors.additionalRequirements = 'Additional requirements must be under 1000 characters.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inFlightRef.current || submitting) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    try {
      await createBooking({ ...form, tripType: selectedTripType });
      setSubmitted(true);
      setForm({
        customerName: '',
        mobileNumber: '',
        pickupLocation: '',
        destination: '',
        travelDate: '',
        travelTime: '',
        tripType: tripTypeOptions[0] || '',
        passengers: '1',
        additionalRequirements: '',
      });
    } catch (err) {
      setSubmitError(err?.message || 'Unable to submit booking request. Please try again.');
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `mt-1.5 w-full rounded-xl border bg-[#FAF7FC]/50 px-3.5 py-2.5 text-sm text-[#211A2B] placeholder:text-[#716B78]/70 focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
      errors[field]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
        : 'border-[#E9E3EF] focus:border-[#3B0764] focus:ring-[#3B0764]/15'
    }`;

  return (
    <div className="bg-white">
      {/* Focused Workspace Header */}
      <section className="border-b border-[#E9E3EF] bg-[#FAF7FC] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F59E0B]">
            Trip Request
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#3B0764] sm:text-5xl">
            Book a <span className="font-serif italic font-semibold text-[#F59E0B]">Cab</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#716B78] sm:text-base">
            Complete the trip details below. Our Kolhapur travel desk reviews every request before
            confirmation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Grouped Booking Form */}
          <div className="lg:col-span-8">
            {submitted ? (
              <div className="rounded-3xl border border-[#E9E3EF] bg-[#FAF7FC] p-6 sm:p-10">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4D6] text-[#F59E0B]">
                    <Clock className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="inline-flex rounded-full bg-[#FFF4D6] px-3 py-1 text-xs font-semibold text-[#F59E0B]">
                      Pending &mdash; Not Yet Confirmed
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-bold text-[#3B0764]">
                      Booking Request Received
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#716B78]">
                      Your trip request has been submitted to our travel desk. Your booking is{' '}
                      <strong className="text-[#211A2B]">not confirmed</strong> until our team
                      contacts you directly. For immediate coordination, please call us.
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Button href={BUSINESS_INFO.primaryPhoneHref} size="lg">
                    <Phone className="h-4 w-4" />
                    Call {BUSINESS_INFO.primaryPhone}
                  </Button>
                  <Button variant="outline" size="lg" onClick={() => setSubmitted(false)}>
                    Submit Another Request
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-8 rounded-3xl border border-[#E9E3EF] bg-white p-6 shadow-xs sm:p-8"
              >
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{submitError}</span>
                  </div>
                )}
                {/* Group 1: Contact Details */}
                <div>
                  <h2 className="font-display text-base font-bold text-[#3B0764]">
                    1. Passenger Contact
                  </h2>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="customerName"
                        className="block text-sm font-semibold text-[#211A2B]"
                      >
                        Customer Name <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="customerName"
                        name="customerName"
                        type="text"
                        value={form.customerName}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        className={inputClass('customerName')}
                      />
                      {errors.customerName && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.customerName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="mobileNumber"
                        className="block text-sm font-semibold text-[#211A2B]"
                      >
                        Mobile Number <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="mobileNumber"
                        name="mobileNumber"
                        type="tel"
                        value={form.mobileNumber}
                        onChange={handleChange}
                        placeholder="e.g. 9876543210"
                        className={inputClass('mobileNumber')}
                      />
                      {errors.mobileNumber && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.mobileNumber}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group 2: Route & Schedule */}
                <div className="border-t border-[#E9E3EF] pt-6">
                  <h2 className="font-display text-base font-bold text-[#3B0764]">
                    2. Route &amp; Schedule
                  </h2>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="pickupLocation"
                        className="block text-sm font-semibold text-[#211A2B]"
                      >
                        Pickup Location <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="pickupLocation"
                        name="pickupLocation"
                        type="text"
                        value={form.pickupLocation}
                        onChange={handleChange}
                        placeholder="Enter pickup address or landmark"
                        className={inputClass('pickupLocation')}
                      />
                      {errors.pickupLocation && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.pickupLocation}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="destination"
                        className="block text-sm font-semibold text-[#211A2B]"
                      >
                        Destination <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="destination"
                        name="destination"
                        type="text"
                        value={form.destination}
                        onChange={handleChange}
                        placeholder="Enter drop city or destination"
                        className={inputClass('destination')}
                      />
                      {errors.destination && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.destination}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="travelDate"
                        className="block text-sm font-semibold text-[#211A2B]"
                      >
                        Travel Date <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="travelDate"
                        name="travelDate"
                        type="date"
                        min={todayIndia}
                        value={form.travelDate}
                        onChange={handleChange}
                        className={inputClass('travelDate')}
                      />
                      {errors.travelDate && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.travelDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="travelTime"
                        className="block text-sm font-semibold text-[#211A2B]"
                      >
                        Travel Time <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="travelTime"
                        name="travelTime"
                        type="time"
                        value={form.travelTime}
                        onChange={handleChange}
                        className={inputClass('travelTime')}
                      />
                      {errors.travelTime && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.travelTime}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Group 3: Trip Preferences */}
                <div className="border-t border-[#E9E3EF] pt-6">
                  <h2 className="font-display text-base font-bold text-[#3B0764]">
                    3. Trip Preferences
                  </h2>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="tripType"
                        className="block text-sm font-semibold text-[#211A2B]"
                      >
                        Trip Type <span className="text-[#F59E0B]">*</span>
                      </label>
                      <select
                        id="tripType"
                        name="tripType"
                        value={selectedTripType}
                        onChange={handleChange}
                        className={inputClass('tripType')}
                      >
                        {tripTypeOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.tripType && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.tripType}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="passengers"
                        className="block text-sm font-semibold text-[#211A2B]"
                      >
                        Number of Passengers <span className="text-[#F59E0B]">*</span>
                      </label>
                      <input
                        id="passengers"
                        name="passengers"
                        type="number"
                        min="1"
                        max="50"
                        value={form.passengers}
                        onChange={handleChange}
                        className={inputClass('passengers')}
                      />
                      {errors.passengers && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.passengers}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="additionalRequirements"
                        className="block text-sm font-semibold text-[#211A2B]"
                      >
                        Additional Requirements (Optional)
                      </label>
                      <textarea
                        id="additionalRequirements"
                        name="additionalRequirements"
                        rows={3}
                        value={form.additionalRequirements}
                        onChange={handleChange}
                        placeholder="Luggage details, preferred vehicle type, or special instructions"
                        className={inputClass('additionalRequirements')}
                      />
                      {errors.additionalRequirements && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.additionalRequirements}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-start justify-between gap-4 border-t border-[#E9E3EF] pt-6 sm:flex-row sm:items-center">
                  <p className="text-xs text-[#716B78]">
                    Submitting a request does not automatically confirm a booking.
                  </p>
                  <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
                    <CalendarCheck className="h-4 w-4" />
                    {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Sticky Travel Desk Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 overflow-hidden rounded-3xl border border-[#E9E3EF] bg-[#FAF7FC]">
              <SmartImage
                src="/assets/images/misty-hills-road.jpg"
                alt="Scenic hill road"
                containerClassName="h-40 w-full"
              />
              <div className="p-6">
                <div className="flex items-center gap-2 text-[#3B0764]">
                  <ShieldCheck className="h-5 w-5 text-[#F59E0B]" />
                  <h2 className="font-display text-base font-bold">Direct Travel Desk</h2>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#716B78]">
                  Prefer to speak directly with our team? Reach us on our verified numbers.
                </p>
                <div className="mt-4 space-y-2.5 text-sm font-semibold text-[#3B0764]">
                  <a
                    href={BUSINESS_INFO.primaryPhoneHref}
                    className="flex items-center gap-2.5 rounded-xl border border-[#E9E3EF] bg-white px-3.5 py-2.5 hover:border-[#F59E0B] transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#F59E0B]" />
                    <span>{BUSINESS_INFO.primaryPhone}</span>
                  </a>
                  <a
                    href={BUSINESS_INFO.secondaryPhoneHref}
                    className="flex items-center gap-2.5 rounded-xl border border-[#E9E3EF] bg-white px-3.5 py-2.5 hover:border-[#F59E0B] transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#F59E0B]" />
                    <span>{BUSINESS_INFO.secondaryPhone}</span>
                  </a>
                  <a
                    href={BUSINESS_INFO.emailHref}
                    className="flex items-center gap-2.5 rounded-xl border border-[#E9E3EF] bg-white px-3.5 py-2.5 hover:border-[#F59E0B] break-all transition-colors"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                    <span className="truncate">{BUSINESS_INFO.email}</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
