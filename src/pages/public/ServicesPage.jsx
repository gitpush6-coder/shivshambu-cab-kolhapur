import { AlertCircle, Briefcase, ArrowRight, Phone } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';
import SmartImage from '../../components/common/SmartImage';
import Reveal from '../../components/common/Reveal';
import { useSiteData } from '../../context/SiteDataContext';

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
      <section className="border-b border-[#E9E3EF] bg-[#FAF7FC] py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="animate-fade-up lg:col-span-6">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F59E0B]">
              01 / Services
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#3B0764] sm:text-5xl">
              Travel &amp; Cab{' '}
              <span className="font-serif italic font-semibold text-[#F59E0B]">Services</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#716B78]">
              {companySettings.name} provides dependable cab, taxi, and car rental services from
              Kolhapur to destinations across Maharashtra.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button to="/book">
                Request a Cab
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href={companySettings.primaryPhoneHref} variant="outline">
                <Phone className="h-4 w-4 text-[#F59E0B]" />
                {companySettings.primaryPhone}
              </Button>
            </div>
          </div>

          <div className="animate-fade-up lg:col-span-6" style={{ animationDelay: '100ms' }}>
            <div className="overflow-hidden rounded-3xl border border-[#E9E3EF] shadow-md">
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

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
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
            {displayServices.map((service, idx) => (
              <Reveal key={service.id} delay={idx * 80}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9E3EF] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <SmartImage
                    src={safeExternalImage(service.imageUrl)}
                    alt={service.title}
                    containerClassName="aspect-[16/10] w-full"
                    className="transition-transform duration-500 group-hover:scale-105"
                    fallbackIcon={Briefcase}
                    fallbackText="Service image"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="font-display text-xl font-bold text-[#3B0764]">
                      {service.title}
                    </h2>
                    {service.shortDescription && (
                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#716B78]">
                        {service.shortDescription}
                      </p>
                    )}
                    <div className="mt-6 border-t border-[#E9E3EF] pt-4">
                      <Button
                        to={`/book?tripType=${encodeURIComponent(service.title)}`}
                        className="w-full"
                      >
                        Request This Service
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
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
                    <Phone className="h-4 w-4 text-[#F59E0B]" />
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
