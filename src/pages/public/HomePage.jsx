import {
  Phone,
  Mail,
  ArrowRight,
  Car,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
  CalendarCheck,
  PhoneCall,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import CinematicScrollHero from '../../components/hero/CinematicScrollHero';
import HeroTripPanel from '../../components/hero/HeroTripPanel';
import Button from '../../components/common/Button';
import SmartImage from '../../components/common/SmartImage';
import Reveal from '../../components/common/Reveal';
import { useSiteData } from '../../context/SiteDataContext';
import { FLEET_MODELS } from '../../utils/constants';
import { resolveVehicleImage } from '../../utils/vehicleImages';
import { formatWhatsAppUrl } from '../../utils/validation';

function safeHttpsOrLocal(url, fallback) {
  if (typeof url === 'string') {
    const t = url.trim();
    if (/^https:\/\/\S+/i.test(t) || t.startsWith('/')) return t;
  }
  return fallback;
}

const BOOKING_STEPS = [
  {
    step: '01',
    title: 'Submit Your Trip Request',
    description:
      'Share your pickup location, destination, travel date, time, and passenger count online.',
    icon: CalendarCheck,
  },
  {
    step: '02',
    title: 'Direct Owner Coordination',
    description:
      'Our travel desk reviews your request and contacts you directly to discuss route and vehicle availability.',
    icon: PhoneCall,
  },
  {
    step: '03',
    title: 'Booking Confirmation Follows',
    description:
      'A booking remains pending until confirmed after direct coordination—never automatically on submit.',
    icon: CheckCircle2,
  },
];

export default function HomePage({ vehicles = [] }) {
  const { companySettings, websiteContent, vehicles: contextVehicles } = useSiteData();
  const fleetList =
    vehicles.length > 0 ? vehicles : contextVehicles.length > 0 ? contextVehicles : FLEET_MODELS;

  const pickText = (val, fallback) =>
    typeof val === 'string' && val.trim() ? val.trim() : fallback;

  const aboutHeading = pickText(websiteContent?.aboutHeading, companySettings.name);
  const aboutTagline = pickText(websiteContent?.aboutTagline, companySettings.tagline);
  const aboutDescription = pickText(
    websiteContent?.aboutDescription,
    'Your travel partner in Kolhapur for cab, taxi and car rental services, with vehicle options for journeys across Maharashtra.'
  );
  const coverageHeading = pickText(
    websiteContent?.coverageHeading,
    companySettings.serviceCoverage
  );
  const coverageDescription = pickText(
    websiteContent?.coverageDescription,
    'Whether you are planning a local journey in Kolhapur or travelling across Maharashtra, our travel desk coordinates your pickup, route, and vehicle directly.'
  );
  const aboutPrimaryImg = safeHttpsOrLocal(
    websiteContent?.aboutPrimaryImageUrl,
    '/assets/images/misty-hills-road.jpg'
  );
  const aboutSecondaryImg = safeHttpsOrLocal(
    websiteContent?.aboutSecondaryImageUrl,
    '/assets/images/ghats-winding-road.jpg'
  );
  const coverageImg = safeHttpsOrLocal(
    websiteContent?.coverageImageUrl,
    '/assets/images/scenic-hills-highway.jpg'
  );
  const whatsappHref = formatWhatsAppUrl(companySettings.whatsappNumber);

  const whyChooseItems = [
    {
      title: `${companySettings.operatingHours} Availability`,
      description:
        'Round-the-clock travel support for early morning departures, late arrivals, and scheduled journeys.',
      icon: Clock,
    },
    {
      title: 'Multiple Vehicle Options',
      description: `Choose from ${fleetList.length} verified vehicle models spanning hatchbacks, sedans, MPVs, and group travellers.`,
      icon: Car,
    },
    {
      title: companySettings.serviceCoverage,
      description:
        'Dedicated cab, taxi, and car rental coverage from Kolhapur across all of Maharashtra.',
      icon: MapPin,
    },
    {
      title: 'Direct Owner Contact',
      description: `Speak directly with business owners ${companySettings.primaryOwner} and ${companySettings.secondaryOwner}.`,
      icon: Users,
    },
  ];

  return (
    <div>
      {/* Scene 1 & Scene 2: Scroll-Driven Cinematic Road Hero */}
      <CinematicScrollHero />

      {/* Section B (Connected Reveal): Explore Our Fleet — 9 Verified Models */}
      <section
        id="fleet"
        className="relative z-20 bg-white pb-20 pt-10 sm:pb-24 sm:pt-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E9E3EF] pb-6">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F59E0B]">
                01 / Available Fleet
              </span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[#3B0764] sm:text-4xl">
                Explore Our Fleet
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#716B78]">
                {fleetList.length} vehicle models available for travel from Kolhapur to all
                Maharashtra. Representative model imagery is shown for reference; seating capacity
                is as per vehicle model.
              </p>
            </div>
            <Button to="/vehicles" variant="outline" size="sm">
              View Fleet Details
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fleetList.map((vehicle, idx) => {
            const vehicleImage = resolveVehicleImage(vehicle);
            return (
              <Reveal key={vehicle.id} delay={(idx % 3) * 80}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9E3EF] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#6D28A8]/45 hover:shadow-lg">
                  <div className="relative overflow-hidden bg-[#FAF7FC]">
                    <SmartImage
                      src={vehicleImage}
                      alt={`${vehicle.name} representative vehicle model`}
                      containerClassName="aspect-[16/10] w-full"
                      className="transition-transform duration-700 ease-out group-hover:scale-105"
                      fallbackIcon={Car}
                      fallbackText={`${vehicle.name}`}
                    />
                    {vehicle.category && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#24033F]/90 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-xs">
                        {vehicle.category}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#3B0764]">
                        {vehicle.name}
                      </h3>
                      <p className="mt-1.5 text-xs font-medium text-[#716B78]">
                        Seating capacity: {vehicle.seatingCapacity || 'As per vehicle model'}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#E9E3EF] pt-4">
                      <Button to="/book" variant="outline" size="sm" className="w-full">
                        Request {vehicle.name}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
        </div>
      </section>

      {/* Section A: Travel With Confidence — Editorial Brand Introduction */}
      <section className="border-t border-[#E9E3EF] bg-[#FAF7FC]/60 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <Reveal className="lg:col-span-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F59E0B]">
              02 / Travel With Confidence
            </span>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-[#3B0764] sm:text-4xl">
              {aboutHeading}
            </h2>
            <p className="mt-2 font-serif text-xl italic font-semibold text-[#F59E0B] sm:text-2xl">
              {aboutTagline}
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#716B78]">{aboutDescription}</p>

            <div className="mt-7 grid grid-cols-1 gap-4 border-t border-[#E9E3EF] pt-6 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#716B78]">
                  Operating Hours
                </p>
                <p className="mt-1 font-display text-sm font-bold text-[#3B0764]">
                  {companySettings.operatingHours}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#716B78]">
                  Service Coverage
                </p>
                <p className="mt-1 font-display text-sm font-bold text-[#3B0764]">
                  {companySettings.serviceCoverage}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="flex flex-col gap-4 lg:col-span-7">
            <Reveal delay={80}>
              <div className="group overflow-hidden rounded-3xl border border-[#E9E3EF] bg-white shadow-[0_24px_60px_rgba(48,4,95,0.12)]">
                <SmartImage
                  src={aboutPrimaryImg}
                  alt="Scenic winding road through lush green Maharashtra hills"
                  containerClassName="aspect-[16/10] w-full"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </Reveal>

            <Reveal delay={180} className="sm:relative sm:z-10 sm:-mt-20 sm:ml-auto sm:mr-6 sm:w-[46%]">
              <div className="group overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_20px_45px_rgba(33,26,43,0.18)]">
                <SmartImage
                  src={aboutSecondaryImg}
                  alt="Aerial view of a winding mountain road surrounded by greenery"
                  containerClassName="aspect-[16/10] w-full"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section C: Travel Across Maharashtra */}
      <section className="relative flex min-h-[380px] items-center overflow-hidden bg-[#24033F] text-white">
        <div className="absolute inset-0">
          <SmartImage
            src={coverageImg}
            alt="Scenic highway across green hills"
            containerClassName="h-full w-full"
            className="h-full w-full object-cover object-center"
            fallbackText=""
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#24033F]/92 via-[#24033F]/80 to-[#24033F]/55"
            aria-hidden="true"
          />
        </div>

        <Reveal className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F59E0B]">
              03 / Service Coverage
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              {coverageHeading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-purple-100/90">
              {coverageDescription}
            </p>
            <div className="mt-7 flex flex-wrap gap-3.5">
              <Button to="/book" size="lg">
                Book Your Ride
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                href={companySettings.primaryPhoneHref}
                variant="outline"
                size="lg"
                className="border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
              >
                <Phone className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                {companySettings.primaryPhone}
              </Button>
              {whatsappHref && (
                <Button
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  size="lg"
                  aria-label="Chat on WhatsApp"
                  className="border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  WhatsApp
                </Button>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Section D: Why Choose Shivshambu Cab Kolhapur */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F59E0B]">
              04 / Why Choose Us
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#3B0764] sm:text-4xl">
              Built around direct reliability
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={idx * 80}>
                <div className="flex h-full flex-col rounded-2xl border border-[#E9E3EF] bg-white p-6 transition-colors hover:border-[#6D28A8]/45">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4D6] text-[#F59E0B]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#3B0764]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#716B78]">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Section E: Booking Experience */}
      <section className="border-t border-[#E9E3EF] bg-[#FAF7FC] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E9E3EF] pb-6">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F59E0B]">
                  05 / Booking Process
                </span>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-[#3B0764]">
                  How Trip Requests Work
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E3EF] bg-white px-4 py-1.5 text-xs font-medium text-[#3B0764]">
                <ShieldCheck className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                <span>Pending until confirmed by our team</span>
              </div>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {BOOKING_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.step} delay={idx * 90}>
                  <div className="border-l-2 border-[#E9E3EF] pl-6 transition-colors hover:border-[#F59E0B]">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-[#F59E0B]">
                        {item.step}
                      </span>
                      <Icon className="h-5 w-5 text-[#3B0764]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-[#3B0764]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#716B78]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={140} className="mt-12">
            <HeroTripPanel idPrefix="section" />
          </Reveal>
        </div>
      </section>

      {/* Section F: Direct Owner Contact Section */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid gap-10 rounded-3xl border border-[#E9E3EF] bg-[#24033F] p-8 text-white sm:p-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F59E0B]">
                06 / Direct Contact
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
                Speak directly with our travel desk
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-purple-100/90 sm:text-base">
                Available {companySettings.operatingHours} for {companySettings.serviceCoverage}.
              </p>
              <div className="mt-7 flex flex-wrap gap-3.5">
                <Button to="/book" size="lg">
                  Book Your Ride
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  to="/contact"
                  variant="outline"
                  size="lg"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20"
                >
                  Open Contact Page
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#F59E0B]">
                  Owner
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-white">
                  {companySettings.primaryOwner}
                </h3>
                <div className="mt-3 space-y-2 text-sm">
                  <a
                    href={companySettings.primaryPhoneHref}
                    className="flex items-center gap-2 font-semibold text-white hover:text-[#F59E0B]"
                  >
                    <Phone className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                    {companySettings.primaryPhone}
                  </a>
                  <a
                    href={companySettings.emailHref}
                    className="flex items-center gap-2 break-all text-xs text-purple-100 hover:text-white"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                    {companySettings.email}
                  </a>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#F59E0B]">
                  Owner
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-white">
                  {companySettings.secondaryOwner}
                </h3>
                <div className="mt-3 space-y-2 text-sm">
                  <a
                    href={companySettings.secondaryPhoneHref}
                    className="flex items-center gap-2 font-semibold text-white hover:text-[#F59E0B]"
                  >
                    <Phone className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                    {companySettings.secondaryPhone}
                  </a>
                  <a
                    href={companySettings.secondaryEmailHref}
                    className="flex items-center gap-2 break-all text-xs text-purple-100 hover:text-white"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                    {companySettings.secondaryEmail}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
