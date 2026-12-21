import { AlertCircle, Car, Users, Snowflake, Fuel, Luggage, Phone } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';
import SmartImage from '../../components/common/SmartImage';
import Reveal from '../../components/common/Reveal';
import { useSiteData } from '../../context/SiteDataContext';
import { resolveVehicleImage } from '../../utils/vehicleImages';

function formatSeating(value) {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  if (!text) return '';
  return /^\d+$/.test(text) ? `${text} Seats` : text;
}

export default function VehiclesPage({ vehicles = [] }) {
  const { vehicles: contextVehicles, companySettings, loading, error } = useSiteData();
  const displayVehicles = vehicles.length > 0 ? vehicles : contextVehicles;

  return (
    <div className="bg-white">
      {/* Dark Purple Architectural Header */}
      <section className="relative overflow-hidden bg-[#24033F] text-white">
        <div className="absolute inset-0">
          <SmartImage
            src="/assets/images/misty-hills-road.jpg"
            alt="Misty green mountain road"
            priority
            containerClassName="h-full w-full"
            className="h-full w-full object-cover object-center"
            fallbackText=""
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#24033F]/95 via-[#3B0764]/85 to-[#24033F]/70"
            aria-hidden="true"
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="animate-fade-up max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-white/15 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#F59E0B] backdrop-blur-sm">
              Fleet Showcase
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-5xl">
              Our <span className="font-serif italic font-semibold text-[#F59E0B]">Vehicles</span>
            </h1>
            <p className="mt-3 text-base leading-relaxed text-purple-100/90">
              Vehicle options and specifications for {companySettings.name} ({companySettings.serviceCoverage}).
            </p>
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

        {loading && displayVehicles.length === 0 ? (
          <LoadingSpinner className="py-12" />
        ) : displayVehicles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayVehicles.map((vehicle, idx) => {
              const seatingLabel = formatSeating(vehicle.seatingCapacity);
              return (
                <Reveal key={vehicle.id} delay={idx * 80}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E9E3EF] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                    <SmartImage
                      src={resolveVehicleImage(vehicle)}
                      alt={`${vehicle.name} representative vehicle model`}
                      containerClassName="aspect-[16/10] w-full"
                      className="transition-transform duration-500 group-hover:scale-105"
                      fallbackIcon={Car}
                      fallbackText="Vehicle photo"
                    />
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-display text-xl font-bold text-[#3B0764]">
                          {vehicle.name}
                        </h2>
                        {vehicle.category && (
                          <span className="shrink-0 rounded-full bg-[#FFF4D6] px-2.5 py-0.5 text-xs font-semibold text-[#F59E0B]">
                            {vehicle.category}
                          </span>
                        )}
                      </div>

                      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs text-[#716B78]">
                        {seatingLabel && (
                          <div className="col-span-2 flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5 text-[#3B0764]" />
                            <span>{seatingLabel}</span>
                          </div>
                        )}
                        {typeof vehicle.acAvailable === 'boolean' && (
                          <div className="flex items-center gap-1.5">
                            <Snowflake className="h-3.5 w-3.5 text-[#3B0764]" />
                            <span>{vehicle.acAvailable ? 'AC' : 'Non-AC'}</span>
                          </div>
                        )}
                        {vehicle.fuelType && (
                          <div className="flex items-center gap-1.5">
                            <Fuel className="h-3.5 w-3.5 text-[#3B0764]" />
                            <span>{vehicle.fuelType}</span>
                          </div>
                        )}
                        {vehicle.luggageCapacity && (
                          <div className="flex items-center gap-1.5">
                            <Luggage className="h-3.5 w-3.5 text-[#3B0764]" />
                            <span>{vehicle.luggageCapacity}</span>
                          </div>
                        )}
                      </dl>

                      {vehicle.notes && (
                        <p className="mt-3 text-sm text-[#716B78]">{vehicle.notes}</p>
                      )}

                      <div className="mt-6 border-t border-[#E9E3EF] pt-4">
                        <Button to="/book" className="w-full">
                          Request This Vehicle
                        </Button>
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
              icon={Car}
              title="No vehicles listed yet"
              description="Vehicle details will appear here once added by the administrator. Please call us or submit a booking request for vehicle availability."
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
