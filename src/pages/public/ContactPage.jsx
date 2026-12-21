import { useRef, useState } from 'react';
import { Phone, Mail, MapPin, Send, AlertCircle, CheckCircle2, MessageCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import SmartImage from '../../components/common/SmartImage';
import { useSiteData } from '../../context/SiteDataContext';
import { createEnquiry } from '../../services/enquiriesService';
import { formatWhatsAppUrl, normalizeIndianMobile } from '../../utils/validation';

const INITIAL_ENQUIRY = {
  name: '',
  mobileNumber: '',
  email: '',
  subject: '',
  message: '',
};

export default function ContactPage() {
  const { companySettings } = useSiteData();
  const whatsappHref = formatWhatsAppUrl(companySettings.whatsappNumber);
  const [form, setForm] = useState(INITIAL_ENQUIRY);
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
    const nameLen = form.name.trim().length;
    if (nameLen < 2 || nameLen > 120) {
      nextErrors.name = 'Please enter your name (2–120 characters).';
    }
    if (!normalizeIndianMobile(form.mobileNumber)) {
      nextErrors.mobileNumber =
        'Please enter a valid 10-digit Indian mobile number (starting with 6–9, optional +91).';
    }
    const trimmedEmail = form.email.trim();
    if (
      trimmedEmail &&
      (trimmedEmail.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail))
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const subjectLen = form.subject.trim().length;
    if (subjectLen < 2 || subjectLen > 200) {
      nextErrors.subject = 'Please enter a subject (2–200 characters).';
    }
    const msgLen = form.message.trim().length;
    if (msgLen < 10 || msgLen > 2000) {
      nextErrors.message = 'Please enter a message (10–2000 characters).';
    }
    return nextErrors;
  };

  const FIELD_ORDER = ['name', 'mobileNumber', 'email', 'subject', 'message'];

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
      await createEnquiry(form);
      setSubmitted(true);
      setForm(INITIAL_ENQUIRY);
    } catch (err) {
      setSubmitError(err?.message || 'Unable to submit enquiry. Please try again.');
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
      {/* Header */}
      <section className="border-b border-[#E9E3EF] bg-[#FAF7FC] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#F59E0B]">
            Contact
          </span>
          <h1 className="mt-2 font-display text-3xl font-normal text-[#3B0764] sm:text-5xl">
            Get in <span className="font-display text-[#F59E0B]">Touch</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#716B78]">
            Reach {companySettings.name} directly by phone or email, or send us a general enquiry.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Visual & Unified Travel Desk Directory */}
          <div className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#E9E3EF]">
              <SmartImage
                src="/assets/images/sunset-highway.jpg"
                alt="Highway road at sunset"
                containerClassName="aspect-[16/9] w-full"
              />
            </div>

            <div className="divide-y divide-[#E9E3EF] rounded-2xl border border-[#E9E3EF] bg-[#FAF7FC]">
              {/* Phone Numbers */}
              <div className="p-6">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D6] text-[#F59E0B]">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-normal text-[#3B0764]">
                      Phone Numbers
                    </h2>
                    <div className="mt-2 space-y-1.5 text-sm text-[#211A2B]">
                      <p>
                        <a
                          href={companySettings.primaryPhoneHref}
                          className="hover:text-[#F59E0B] transition-colors"
                        >
                          {companySettings.primaryPhone} &mdash; {companySettings.primaryOwner}
                        </a>
                      </p>
                      <p>
                        <a
                          href={companySettings.secondaryPhoneHref}
                          className="hover:text-[#F59E0B] transition-colors"
                        >
                          {companySettings.secondaryPhone} &mdash; {companySettings.secondaryOwner}
                        </a>
                      </p>
                    </div>
                    {whatsappHref && (
                      <div className="mt-3.5">
                        <Button
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="outline"
                          size="sm"
                          aria-label="Chat on WhatsApp"
                        >
                          <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                          Chat on WhatsApp
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Email Addresses */}
              <div className="p-6">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D6] text-[#F59E0B]">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-normal text-[#3B0764]">
                      Email Addresses
                    </h2>
                    <div className="mt-2 space-y-1.5 text-sm text-[#211A2B] break-all">
                      <p>
                        <a
                          href={companySettings.emailHref}
                          className="hover:text-[#F59E0B] transition-colors"
                        >
                          {companySettings.email}
                        </a>
                      </p>
                      <p>
                        <a
                          href={companySettings.secondaryEmailHref}
                          className="hover:text-[#F59E0B] transition-colors"
                        >
                          {companySettings.secondaryEmail}
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Location & Coverage */}
              <div className="p-6">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D6] text-[#F59E0B]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-base font-normal text-[#3B0764]">
                      Location &amp; Coverage
                    </h2>
                    <p className="mt-2 text-sm text-[#716B78]">{companySettings.location}</p>
                    <p className="mt-1 text-xs text-[#3B0764]">
                      {companySettings.serviceCoverage} &middot; {companySettings.operatingHours}
                    </p>
                    {companySettings.tagline && (
                      <p className="mt-1.5 text-xs text-[#716B78]">
                        &ldquo;{companySettings.tagline}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-3xl border border-[#E9E3EF] bg-[#FAF7FC] p-6 sm:p-10">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#3B0764]" />
                  <div>
                    <h2 className="font-display text-xl font-normal text-[#3B0764]">
                      Enquiry Received
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#716B78]">
                      Thank you for contacting {BUSINESS_INFO.name}. Our team will review your
                      enquiry and get back to you. For immediate assistance, please call or email us
                      directly.
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button href={BUSINESS_INFO.primaryPhoneHref}>
                    <Phone className="h-4 w-4" />
                    Call {BUSINESS_INFO.primaryPhone}
                  </Button>
                  <Button variant="outline" onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-3xl border border-[#E9E3EF] bg-white p-6 shadow-xs sm:p-8"
              >
                <h2 className="font-display text-xl font-normal text-[#3B0764]">Send an Enquiry</h2>
                <p className="mt-1 text-sm text-[#716B78]">
                  Have a general question? Fill out the form below.
                </p>

                {submitError && (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-[#211A2B]">
                      Your Name <span className="text-[#F59E0B]">*</span>
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      className={inputClass('name')}
                    />
                    {errors.name && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.name}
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

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-[#211A2B]">
                      Email (Optional)
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={inputClass('email')}
                    />
                    {errors.email && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-semibold text-[#211A2B]">
                      Subject <span className="text-[#F59E0B]">*</span>
                    </label>
                    <input
                      id="subject"
                      name="subject"
                      type="text"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="How can we help?"
                      className={inputClass('subject')}
                    />
                    {errors.subject && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="message" className="block text-sm font-semibold text-[#211A2B]">
                      Message <span className="text-[#F59E0B]">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Write your enquiry details here..."
                      className={inputClass('message')}
                    />
                    {errors.message && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-600">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex justify-end border-t border-[#E9E3EF] pt-5">
                  <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending Enquiry...' : 'Send Enquiry'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
