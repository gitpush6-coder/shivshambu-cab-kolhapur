import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, AlertCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import SmartImage from '../../components/common/SmartImage';
import { useSiteData } from '../../context/SiteDataContext';
import { createBooking } from '../../services/bookingsService';
import { BUSINESS_INFO } from '../../utils/constants';
import { normalizeIndianMobile } from '../../utils/validation';
import bookingCalendarIcon from '../../assets/icons/booking-calendar.png';
import safetyShieldIcon from '../../assets/icons/safety-shield.png';
import phoneCallIcon from '../../assets/icons/phone-call.png';
import emailMailIcon from '../../assets/icons/email-mail.png';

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
];

export default function BookingPage() {
  const { services, companySettings } = useSiteData();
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

  const FIELD_ORDER = [
    'customerName',
    'mobileNumber',
    'pickupLocation',
    'destination',
    'travelDate',
    'travelTime',
    'tripType',
    'passengers',
    'additionalRequirements',
  ];

  const focusFirstInvalidField = (nextErrors) => {
    const firstKey = FIELD_ORDER.find((key) => Boolean(nextErrors[key]));
    if (!firstKey) return;
    const el = document.getElementById(firstKey);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus({ preventScroll: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inFlightRef.current || submitting) return;

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      focusFirstInvalidField(nextErrors);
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
    `mt-1.5 w-full rounded-xl border bg-[#FAF7FC]/50 px-3.5 py-2.5 text-base text-[#171717] placeholder:text-[#525252] focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
      errors[field]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
        : 'border-[#E9E3EF] focus:border-[#3B0764] focus:ring-[#3B0764]/15'
    }`;

  return (
    <div className="bg-white">
      {/* Focused Workspace Header */}
      <section className="border-b border-[#E9E3EF] bg-[#FAF7FC] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-display text-sm font-normal uppercase tracking-[0.12em] text-[#F59E0B]">
            Trip Request
          </span>
          <h1 className="mt-2 font-display text-3xl font-normal text-[#3B0764] sm:text-5xl">
            Book a <span className="font-display text-[#F59E0B]">Cab</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#292929] sm:text-base">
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
                    <span className="inline-flex rounded-full bg-[#FFF4D6] px-3 py-1 text-xs font-normal text-[#F59E0B]">
                      Pending &mdash; Not Yet Confirmed
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-normal text-[#3B0764]">
                      Booking Request Received
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#292929]">
                      Your trip request has been submitted to our travel desk. Your booking is{' '}
                      <strong className="text-[#171717]">not confirmed</strong> until our team
                      contacts you directly. For immediate coordination, please call us.
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Button href={BUSINESS_INFO.primaryPhoneHref} size="lg">
                    <img
                    src={phoneCallIcon}
                    alt="Call phone"
                    className="h-4 w-4 object-contain brightness-0 invert"
                  />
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
                {/* Group 01: Passenger Contact */}
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-sm uppercase tracking-[0.1em] text-[#F59E0B]">
                      01
                    </span>
                    <h2 className="font-display text-lg font-normal text-[#3B0764]">
                      Passenger Contact
                    </h2>
                  </div>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="customerName"
                        className="form-label-bold block text-[13.5px] text-[#171717]"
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
                        className="form-label-bold block text-[13.5px] text-[#171717]"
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

                {/* Group 02: Route & Schedule */}
                <div className="border-t border-[#E9E3EF] pt-6">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-sm uppercase tracking-[0.1em] text-[#F59E0B]">
                      02
                    </span>
                    <h2 className="font-display text-lg font-normal text-[#3B0764]">
                      Route &amp; Schedule
                    </h2>
                  </div>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="pickupLocation"
                        className="form-label-bold block text-[13.5px] text-[#171717]"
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
                        className="form-label-bold block text-[13.5px] text-[#171717]"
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
                        className="form-label-bold block text-[13.5px] text-[#171717]"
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
                        className="form-label-bold block text-[13.5px] text-[#171717]"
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

                {/* Group 03: Trip Preferences */}
                <div className="border-t border-[#E9E3EF] pt-6">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-sm uppercase tracking-[0.1em] text-[#F59E0B]">
                      03
                    </span>
                    <h2 className="font-display text-lg font-normal text-[#3B0764]">
                      Trip Preferences
                    </h2>
                  </div>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="tripType"
                        className="form-label-bold block text-[13.5px] text-[#171717]"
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
                        className="form-label-bold block text-[13.5px] text-[#171717]"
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
                        className="form-label-bold block text-[13.5px] text-[#171717]"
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
                  <p className="text-xs text-[#292929]">
                    Submitting a request does not automatically confirm a booking.
                  </p>
                  <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
                    <img
                      src={bookingCalendarIcon}
                      alt=""
                      aria-hidden="true"
                      className="h-4 w-4 object-contain brightness-0 invert"
                    />
                    {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Sticky Live Summary & Travel Desk Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="lg:sticky lg:top-24 space-y-6">
              {/* Live Trip Request Summary (Read-Only) */}
              <div
                aria-label="Live Trip Request Summary"
                className="rounded-2xl border border-[#E9E3EF] bg-[#FAF7FC] p-6"
              >
                <span className="font-display text-xs uppercase tracking-[0.18em] text-[#F59E0B]">
                  Live Summary
                </span>
                <h2 className="mt-1.5 font-display text-xl font-normal text-[#3B0764]">
                  Trip Request Summary
                </h2>
                <dl className="mt-4 divide-y divide-[#E9E3EF] text-sm">
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-xs uppercase tracking-[0.06em] text-[#000000]">Trip Type</dt>
                    <dd className="text-right text-[#171717]">
                      {selectedTripType || 'Select a service'}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-xs uppercase tracking-[0.06em] text-[#000000]">Pickup</dt>
                    <dd className="max-w-[60%] break-words text-right text-[#171717]">
                      {form.pickupLocation.trim() || 'Not specified yet'}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-xs uppercase tracking-[0.06em] text-[#000000]">Drop</dt>
                    <dd className="max-w-[60%] break-words text-right text-[#171717]">
                      {form.destination.trim() || 'Not specified yet'}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-xs uppercase tracking-[0.06em] text-[#000000]">Travel Date</dt>
                    <dd className="text-right text-[#171717]">
                      {form.travelDate || 'Not selected yet'}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-2.5">
                    <dt className="text-xs uppercase tracking-[0.06em] text-[#000000]">Passengers</dt>
                    <dd className="text-right text-[#171717]">
                      {form.passengers
                        ? `${form.passengers} passenger${String(form.passengers) === '1' ? '' : 's'}`
                        : '1 passenger'}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs leading-relaxed text-[#292929]">
                  Preview only — final coordination follows direct contact from our travel desk.
                </p>
              </div>

              {/* Direct Travel Desk */}
              <div className="overflow-hidden rounded-2xl border border-[#E9E3EF] bg-[#FAF7FC]">
                <SmartImage
                  src="/assets/images/misty-hills-road.jpg"
                  alt="Scenic hill road"
                  containerClassName="h-36 w-full"
                />
                <div className="p-6">
                  <div className="flex items-center gap-2 text-[#3B0764]">
                    <img
                      src={safetyShieldIcon}
                      alt=""
                      aria-hidden="true"
                      className="h-5 w-5 object-contain"
                    />
                    <h2 className="font-display text-base font-normal">Direct Travel Desk</h2>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#292929]">
                    Prefer to speak directly with our team? Reach us on our verified numbers.
                  </p>
                  <div className="mt-4 space-y-2.5 text-sm text-[#3B0764]">
                    <a
                      href={companySettings.primaryPhoneHref || BUSINESS_INFO.primaryPhoneHref}
                      className="flex items-center gap-2.5 rounded-xl border border-[#E9E3EF] bg-white px-3.5 py-2.5 hover:border-[#F59E0B] transition-colors"
                    >
                      <img src={phoneCallIcon} alt="Call phone" className="h-4 w-4 object-contain" />
                      <span>{companySettings.primaryPhone || BUSINESS_INFO.primaryPhone}</span>
                    </a>
                    <a
                      href={companySettings.secondaryPhoneHref || BUSINESS_INFO.secondaryPhoneHref}
                      className="flex items-center gap-2.5 rounded-xl border border-[#E9E3EF] bg-white px-3.5 py-2.5 hover:border-[#F59E0B] transition-colors"
                    >
                      <img src={phoneCallIcon} alt="Call phone" className="h-4 w-4 object-contain" />
                      <span>{companySettings.secondaryPhone || BUSINESS_INFO.secondaryPhone}</span>
                    </a>
                    <a
                      href={companySettings.emailHref || BUSINESS_INFO.emailHref}
                      className="flex items-center gap-2.5 rounded-xl border border-[#E9E3EF] bg-white px-3.5 py-2.5 hover:border-[#F59E0B] break-all transition-colors"
                    >
                      <img
                    src={emailMailIcon}
                    alt="Email"
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                      <span className="truncate">{companySettings.email || BUSINESS_INFO.email}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
