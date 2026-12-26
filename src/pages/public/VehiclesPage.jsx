import { useMemo, useState } from 'react';
import { AlertCircle, Car, Users, Snowflake, Fuel, ArrowRight } from 'lucide-react';
import phoneCallIcon from '../../assets/icons/phone-call.png';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/common/Button';
import SmartImage from '../../components/common/SmartImage';
import Reveal from '../../components/common/Reveal';
import { useSiteData } from '../../context/SiteDataContext';
import { resolveVehicleImage } from '../../utils/vehicleImages';
import taxiCarIcon from '../../assets/icons/taxi-car.png';
import travelLuggageIcon from '../../assets/icons/travel-luggage.png';

function formatSeating(value) {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  if (!text) return '';
  return /^\d+$/.test(text) ? `${text} Seats` : text;
}

export default function VehiclesPage({ vehicles = [] }) {
  const { vehicles: contextVehicles, companySettings, loading, error } = useSiteData();
  const displayVehicles = useMemo(
    () => (vehicles.length > 0 ? vehicles : contextVehicles),
    [vehicles, contextVehicles]
  );

  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const v of displayVehicles) {
      const cat = String(v?.category || '').trim();
      if (!cat) continue;
      const key = cat.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(cat);
      }
    }
    return list;
  }, [displayVehicles]);

  const activeCategory =
    selectedCategory === 'All' ||
    categories.some((c) => c.toLowerCase() === selectedCategory.toLowerCase())
      ? selectedCategory
      : 'All';

  const filteredVehicles = useMemo(() => {
    if (activeCategory === 'All') return displayVehicles;
    const target = activeCategory.toLowerCase();
    return displayVehicles.filter(
      (v) => String(v?.category || '').trim().toLowerCase() === target
    );
  }, [displayVehicles, activeCategory]);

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

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="animate-fade-up max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF4D6] px-3.5 py-1 font-display text-[11px] uppercase tracking-widest text-[#3B0764]">
              <img
                src={taxiCarIcon}
                alt=""
                aria-hidden="true"
                className="h-3.5 w-3.5 object-contain"
              />
              Fleet Showcase
            </span>
            <h1 className="mt-4 font-display text-3xl font-normal text-white sm:text-5xl">
              Our <span className="font-display text-[#F59E0B]">Vehicles</span>
            </h1>
            <p className="mt-3 text-base leading-relaxed text-purple-100/90">
              Vehicle options and specifications for {companySettings.name} ({companySettings.serviceCoverage}).
            </p>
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

        {loading && displayVehicles.length === 0 ? (
          <LoadingSpinner className="py-12" />
        ) : displayVehicles.length > 0 ? (
          <div>
            {/* Dynamic Category Filter Bar */}
            {categories.length > 0 && (
              <div
                className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E9E3EF] pb-5"
                role="group"
                aria-label="Filter vehicles by category"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {['All', ...categories].map((category) => {
                    const isSelected = activeCategory.toLowerCase() === category.toLowerCase();
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        aria-pressed={isSelected}
                        className={`cursor-pointer min-h-[40px] rounded-full border px-4 py-1.5 font-display text-[15px] tracking-[0.02em] transition-colors ${
                          isSelected
                            ? 'border-[#3B0764] bg-[#3B0764] text-white'
                            : 'border-[#E9E3EF] bg-white text-[#000000] hover:border-[#6D28A8]/50 hover:bg-[#FAF7FC]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
                <p className="font-display text-sm tracking-[0.02em] text-[#000000]">
                  Showing {filteredVehicles.length} of {displayVehicles.length}
                </p>
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredVehicles.map((vehicle, idx) => {
                const seatingLabel = formatSeating(vehicle.seatingCapacity);
                return (
                  <Reveal key={vehicle.id} delay={(idx % 3) * 80}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E9E3EF] bg-white transition-colors duration-300 hover:border-[#6D28A8]/50">
                      <div className="overflow-hidden bg-[#FAF7FC]">
                        <SmartImage
                          src={resolveVehicleImage(vehicle)}
                          alt={`${vehicle.name} representative vehicle model`}
                          containerClassName="aspect-[16/10] w-full"
                          className="transition-transform duration-700 ease-out group-hover:scale-105"
                          fallbackIcon={Car}
                          fallbackText="Vehicle photo"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-display text-xl font-normal text-[#3B0764]">
                            {vehicle.name}
                          </h2>
                          {vehicle.category && (
                            <span className="shrink-0 rounded-full bg-[#FFF4D6] px-3 py-0.5 text-[15px] tracking-[0.02em] text-[#000000]">
                              {vehicle.category}
                            </span>
                          )}
                        </div>

                        <div className="mt-4 border-t border-[#E9E3EF] pt-4">
                          <dl className="grid grid-cols-2 gap-3 pb-5 text-sm text-[#000000]">
                            {seatingLabel && (
                              <div className="col-span-2 flex items-center gap-1.5">
                                <Users className="h-3.5 w-3.5 text-[#3B0764]" aria-hidden="true" />
                                <span>{seatingLabel}</span>
                              </div>
                            )}
                            {typeof vehicle.acAvailable === 'boolean' && (
                              <div className="flex items-center gap-1.5">
                                <Snowflake className="h-3.5 w-3.5 text-[#3B0764]" aria-hidden="true" />
                                <span>{vehicle.acAvailable ? 'AC' : 'Non-AC'}</span>
                              </div>
                            )}
                            {vehicle.fuelType && (
                              <div className="flex items-center gap-1.5">
                                <Fuel className="h-3.5 w-3.5 text-[#3B0764]" aria-hidden="true" />
                                <span>{vehicle.fuelType}</span>
                              </div>
                            )}
                            {vehicle.luggageCapacity && (
                              <div className="flex items-center gap-1.5">
                                <img
                                  src={travelLuggageIcon}
                                  alt=""
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 object-contain"
                                />
                                <span>{vehicle.luggageCapacity}</span>
                              </div>
                            )}
                          </dl>

                          {vehicle.notes && (
                            <p className="pb-5 text-sm leading-relaxed text-[#292929]">
                              {vehicle.notes}
                            </p>
                          )}
                        </div>

                        <div className="mt-auto border-t border-[#E9E3EF] pt-4">
                          <Button to="/book" variant="outline" size="sm" className="w-full">
                            Request This Vehicle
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
