import { ArrowRight, ChevronDown } from 'lucide-react';
import Button from '../common/Button';
import HeroTripPanel from './HeroTripPanel';
import { useScrollVideoScrub } from '../../hooks/useScrollVideoScrub';
import { useSiteData } from '../../context/SiteDataContext';

const POSTER_URL = '/assets/images/hero-video-poster.jpg';

export default function CinematicScrollHero() {
  const { companySettings } = useSiteData();
  const {
    containerRef,
    stageRef,
    videoRef,
    videoSrc,
    hasVideoError,
    prefersReducedMotion,
    handleVideoError,
  } = useScrollVideoScrub();

  const scrollToFleet = () => {
    const el = document.getElementById('fleet');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  // Reduced-motion accessible static booking banner hero
  if (prefersReducedMotion) {
    return (
      <section className="relative overflow-hidden bg-[#24033F] text-white">
        <div className="relative min-h-[82vh] w-full">
          <img
            src={POSTER_URL}
            alt="Car travelling along a scenic winding mountain road"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#24033F]/92 via-[#3B0764]/72 to-[#24033F]/40"
            aria-hidden="true"
          />

          <div className="relative mx-auto flex min-h-[82vh] max-w-7xl flex-col justify-center px-4 pb-16 pt-10 sm:px-6 sm:py-14 lg:px-8">
            <div className="max-w-2xl">
              <h1 className="font-display text-[clamp(2rem,4.8vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.02em] text-white">
                Where would you like to go?
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/95 sm:text-base">
                Book your ride with {companySettings.name}.
              </p>
            </div>

            <HeroTripPanel idPrefix="reduced-hero" className="mt-6 sm:mt-8" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      aria-label="Cinematic travel journey"
      className="relative h-[260vh] bg-[#24033F] md:h-[320vh]"
    >
      <div
        ref={stageRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden"
        style={{
          '--s1-opacity': 1,
          '--s1-y': '0px',
          '--s1-pe': 'auto',
          '--cue-opacity': 1,
          '--s2-opacity': 0,
          '--s2-y': '28px',
          '--s2-pe': 'none',
          '--s3-opacity': 0,
          '--s3-y': '32px',
          '--stage3-scrim': 0,
        }}
      >
        {/* Scroll-Controlled Video Stage — remains visible across all 3 slides */}
        {!hasVideoError ? (
          <video
            ref={videoRef}
            src={videoSrc}
            poster={POSTER_URL}
            muted
            playsInline
            preload="auto"
            onError={handleVideoError}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <img
            src={POSTER_URL}
            alt="Car travelling along a scenic winding mountain road"
            className="h-full w-full object-cover object-center"
          />
        )}

        {/* Cinematic Deep Purple Directional Scrim */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#24033F]/90 via-[#3B0764]/65 to-[#24033F]/30 sm:from-[#24033F]/85 sm:via-[#3B0764]/50 sm:to-[#24033F]/20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#24033F]/75 via-transparent to-[#24033F]/30"
          aria-hidden="true"
        />

        {/* Subtle Deep Purple Scrim in Slide 3 for crisp foreground contrast */}
        <div
          className="pointer-events-none absolute inset-0 bg-[#24033F] will-change-[opacity]"
          style={{ opacity: 'var(--stage3-scrim)' }}
          aria-hidden="true"
        />

        {/* Slide 1: New Booking Banner (Visible immediately on homepage load) */}
        <div
          className="absolute inset-0 z-20 mx-auto flex max-w-7xl items-center overflow-y-auto px-4 pb-20 pt-6 sm:px-6 sm:pb-16 sm:pt-10 lg:px-8 will-change-[transform,opacity]"
          style={{
            opacity: 'var(--s1-opacity)',
            transform: 'translate3d(0, var(--s1-y), 0)',
            pointerEvents: 'var(--s1-pe)',
          }}
        >
          <div className="my-auto w-full">
            <div className="mb-4 max-w-2xl sm:mb-6">
              <h1 className="font-display text-[clamp(1.85rem,4.8vw,3.75rem)] font-normal leading-[1.08] tracking-[-0.02em] text-white drop-shadow-[0_6px_28px_rgba(36,3,63,0.55)]">
                Where would you like to go?
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-white/95 sm:mt-3 sm:text-base">
                Book your ride with {companySettings.name}.
              </p>
            </div>

            <HeroTripPanel idPrefix="hero" />
          </div>
        </div>

        {/* Slide 2: Preserved "Your Trusted Travel Partner" Scene */}
        <div
          className="absolute inset-0 z-10 mx-auto flex max-w-7xl items-center px-4 pb-20 pt-8 sm:px-6 sm:py-12 lg:px-8 will-change-[transform,opacity]"
          style={{
            opacity: 'var(--s2-opacity)',
            transform: 'translate3d(0, var(--s2-y), 0)',
            pointerEvents: 'var(--s2-pe)',
          }}
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2.25rem,5.4vw,4.5rem)] font-normal leading-[1.06] tracking-[-0.02em] text-white drop-shadow-[0_6px_28px_rgba(36,3,63,0.55)]">
              Your Trusted
              <br />
              <span className="text-[#F59E0B]">Travel Partner</span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/95 sm:text-base">
              {companySettings.name} &middot; {companySettings.category} &middot;{' '}
              {companySettings.serviceCoverage} &middot; {companySettings.operatingHours}.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5 sm:mt-7">
              <Button to="/book" size="lg" className="shadow-lg shadow-[#F59E0B]/25">
                Book Your Ride
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                onClick={scrollToFleet}
                variant="outline"
                size="lg"
                className="border-white/35 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
              >
                Explore Our Fleet
              </Button>
            </div>
          </div>
        </div>

        {/* Slide 3: Preserved "Every road from Kolhapur, coordinated personally." Scene */}
        <div
          className="pointer-events-none absolute inset-0 z-10 mx-auto flex max-w-7xl items-center px-4 pb-20 pt-8 sm:px-6 sm:py-12 lg:px-8 will-change-[transform,opacity]"
          style={{
            opacity: 'var(--s3-opacity)',
            transform: 'translate3d(0, var(--s3-y), 0)',
          }}
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2rem,4.6vw,3.5rem)] font-normal leading-[1.1] tracking-[-0.02em] text-white drop-shadow-md">
              Every road from Kolhapur,{' '}
              <span className="font-display text-[#F59E0B]">
                coordinated personally.
              </span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/95 sm:text-base">
              Available {companySettings.operatingHours} with direct owner coordination and a
              multi-vehicle fleet suited for individual, family, and group travel.
            </p>
          </div>
        </div>

        {/* Small Scroll Indicator (Slide 1) */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-16 z-10 hidden flex-col items-center justify-center text-center text-white sm:flex md:bottom-8 will-change-[opacity]"
          style={{ opacity: 'var(--cue-opacity)' }}
        >
          <p className="font-display text-xs uppercase tracking-[0.14em] text-white/90">
            Scroll to explore
          </p>
          <ChevronDown className="mt-1 h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
