import { AlertCircle, Briefcase, ArrowRight } from 'lucide-react';
import phoneCallIcon from '../../assets/icons/phone-call.png';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';
import SmartImage from '../../components/common/SmartImage';
import Reveal from '../../components/common/Reveal';
import { useSiteData } from '../../context/SiteDataContext';
import airportTransferIcon from '../../assets/icons/airport-transfer.png';
import outstationJourneyIcon from '../../assets/icons/outstation-journey.png';
import familyTravelIcon from '../../assets/icons/family-travel.png';
import taxiCarIcon from '../../assets/icons/taxi-car.png';
import locationRouteIcon from '../../assets/icons/location-route.png';
import bookingCalendarIcon from '../../assets/icons/booking-calendar.png';

function getServiceIcon(title) {
  const t = String(title || '').toLowerCase();
  if (t.includes('airport')) return airportTransferIcon;
  if (t.includes('outstation')) return outstationJourneyIcon;
  if (t.includes('family') || t.includes('group')) return familyTravelIcon;
  if (t.includes('one-way') || t.includes('one way')) return locationRouteIcon;
  if (t.includes('round-trip') || t.includes('round trip')) return bookingCalendarIcon;
  return taxiCarIcon;
}

function safeExternalImage(url) {
  if (typeof url === 'string') {
    const trimmed = url.trim();
    if (/^https:\/\/\S+/i.test(trimmed) || trimmed.startsWith('/')) {
      return trimmed;
    }
  }
  return '';
}

export default function ServicesPage({ services = [] }) {
  const { services: contextServices, companySettings, loading, error } = useSiteData();
  const displayServices = services.length > 0 ? services : contextServices;

  return (
    <div className="bg-white">
      {/* Editorial 2-Column Split Introduction */}
      <section className="border-b border-[#E9E3EF] bg-[#FAF7FC] py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="animate-fade-up lg:col-span-6">
            <span className="font-display text-xs uppercase tracking-[0.2em] text-[#F59E0B]">
              01 / Services
            </span>
            <h1 className="mt-3 font-display text-3xl font-normal text-[#3B0764] sm:text-5xl">
              Travel &amp; Cab{' '}
              <span className="font-display text-[#F59E0B]">Services</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#292929]">
              {companySettings.name} provides dependable cab, taxi, and car rental services from
              Kolhapur to destinations across Maharashtra.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button to="/book">
                Request a Cab
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href={companySettings.primaryPhoneHref} variant="outline">
                <img src={phoneCallIcon} alt="Call phone" className="h-4 w-4 object-contain" />
                {companySettings.primaryPhone}
              </Button>
            </div>
          </div>

          <div className="animate-fade-up lg:col-span-6" style={{ animationDelay: '100ms' }}>
            <div className="overflow-hidden rounded-xl border border-[#E9E3EF]">
              <SmartImage
                src="/assets/images/ghats-winding-road.jpg"
                alt="Scenic winding road through green mountains"
                priority
                containerClassName="aspect-[16/10] w-full"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading && displayServices.length === 0 ? (
          <LoadingSpinner className="py-12" />
        ) : displayServices.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayServices.map((service, idx) => {
              const numberLabel = String(idx + 1).padStart(2, '0');
              return (
                <Reveal key={service.id} delay={(idx % 3) * 80}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E9E3EF] bg-white transition-colors duration-300 hover:border-[#6D28A8]/50">
                    <div className="overflow-hidden bg-[#FAF7FC]">
                      <SmartImage
                        src={safeExternalImage(service.imageUrl)}
                        alt={service.title}
                        containerClassName="aspect-[16/10] w-full"
                        className="transition-transform duration-700 ease-out group-hover:scale-105"
                        fallbackIcon={Briefcase}
                        fallbackText="Service image"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <span className="font-display text-sm uppercase tracking-[0.1em] text-[#F59E0B]">
                        {numberLabel}
                      </span>
                      <div className="mt-2.5 flex items-start gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF4D6]">
                          <img
                            src={getServiceIcon(service.title)}
                            alt=""
                            aria-hidden="true"
                            className="h-5 w-5 object-contain"
                          />
                        </div>
                        <h2 className="font-display text-xl font-normal leading-snug text-[#171717]">
                          {service.title}
                        </h2>
                      </div>
                      {service.shortDescription && (
                        <p className="mt-3 flex-1 text-sm leading-relaxed text-[#292929]">
                          {service.shortDescription}
                        </p>
                      )}
                      <div className="mt-auto pt-6">
                        <div className="border-t border-[#E9E3EF] pt-4">
                          <Button
                            to={`/book?tripType=${encodeURIComponent(service.title)}`}
                            variant="outline"
                            size="sm"
                            className="w-full"
                          >
                            Request This Service
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <Reveal>
            <EmptyState
              icon={Briefcase}
              title="No services listed yet"
              description="Services configured by the administrator will appear here automatically. Please contact us directly for trip enquiries."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button to="/book">Book a Cab</Button>
                  <Button href={companySettings.primaryPhoneHref} variant="outline">
                    <img src={phoneCallIcon} alt="Call phone" className="h-4 w-4 object-contain" />
                    {companySettings.primaryPhone}
                  </Button>
                </div>
              }
            />
          </Reveal>
        )}
      </section>
    </div>
  );
}
