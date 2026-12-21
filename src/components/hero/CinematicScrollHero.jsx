import { ArrowRight, ChevronDown, MapPin } from 'lucide-react';
import Button from '../common/Button';
import HeroTripPanel from './HeroTripPanel';
import { useScrollVideoScrub } from '../../hooks/useScrollVideoScrub';
import { BUSINESS_INFO } from '../../utils/constants';

const POSTER_URL = '/assets/images/hero-video-poster.jpg';

const CHAPTERS = [
  { num: '01', label: 'The Journey Begins' },
  { num: '02', label: 'Across Maharashtra' },
  { num: '03', label: 'Plan Your Ride' },
];

export default function CinematicScrollHero() {
  const {
    containerRef,
    stageRef,
    videoRef,
    videoSrc,
    hasVideoError,
    activeChapter,
    prefersReducedMotion,
    handleVideoError,
  } = useScrollVideoScrub();

  const scrollToFleet = () => {
    const el = document.getElementById('fleet');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  // Reduced-motion accessible static poster hero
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
            className="absolute inset-0 bg-gradient-to-r from-[#24033F]/90 via-[#3B0764]/68 to-[#24033F]/30"
            aria-hidden="true"
          />

          <div className="relative mx-auto flex min-h-[82vh] max-w-7xl flex-col justify-between px-4 pb-14 pt-16 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-4 py-1.5 font-mono text-[11px] font-medium uppercase tracking-widest text-white backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                {BUSINESS_INFO.location}
              </span>

              <h1 className="mt-6 font-display text-[clamp(2.5rem,5.4vw,4.75rem)] font-bold leading-[1.04] tracking-[-0.02em] text-white">
                Your Trusted
                <br />
                <span className="text-[#F59E0B]">Travel Partner</span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-purple-100/90 sm:text-base">
                {BUSINESS_INFO.name} &mdash; {BUSINESS_INFO.category} &middot;{' '}
                {BUSINESS_INFO.serviceCoverage} ({BUSINESS_INFO.operatingHours}).
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Button to="/book" size="lg">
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

            <HeroTripPanel idPrefix="reduced-hero" className="mt-10" />
          </div>
        </div>
      </section>
    );
  }

  const chapter = CHAPTERS[activeChapter] || CHAPTERS[0];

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
          '--s1-tag-y': '0px',
          '--s1-pe': 'auto',
          '--cue-opacity': 1,
          '--s2-opacity': 0,
          '--s2-y': '28px',
          '--booking-opacity': 0,
          '--booking-y': '32px',
          '--booking-pe': 'none',
          '--stage3-scrim': 0,
        }}
      >
        {/* Scroll-Controlled Video Stage — remains visible across all 3 stages */}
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

        {/* Cinematic Directional Scrim (preserves right-side road & car clarity) */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#24033F]/82 via-[#24033F]/35 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#24033F]/70 via-transparent to-[#24033F]/25"
          aria-hidden="true"
        />

        {/* Subtle Deep Purple Scrim in Stage 3 for crisp foreground contrast without hiding the road */}
        <div
          className="pointer-events-none absolute inset-0 bg-[#24033F] will-change-[opacity]"
          style={{ opacity: 'var(--stage3-scrim)' }}
          aria-hidden="true"
        />

        {/* Scene 1: Opening Headline, Staggered Tagline & Primary CTAs */}
        <div
          className="absolute inset-0 z-10 mx-auto flex max-w-7xl items-center px-4 pb-16 pt-12 sm:px-6 lg:px-8 will-change-[transform,opacity]"
          style={{
            opacity: 'var(--s1-opacity)',
            transform: 'translate3d(0, var(--s1-y), 0)',
            pointerEvents: 'var(--s1-pe)',
          }}
        >
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-white backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
              {BUSINESS_INFO.location}
            </span>

            <h1 className="mt-5 font-display text-[clamp(2.5rem,5.6vw,4.85rem)] font-bold leading-[1.04] tracking-[-0.02em] text-white drop-shadow-[0_6px_28px_rgba(36,3,63,0.55)]">
              Your Trusted
              <br />
              <span className="text-[#F59E0B]">Travel Partner</span>
            </h1>

            <div
              className="will-change-transform"
              style={{ transform: 'translate3d(0, var(--s1-tag-y), 0)' }}
            >
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-purple-100/95 sm:text-base">
                {BUSINESS_INFO.name} &middot; {BUSINESS_INFO.category} &middot;{' '}
                {BUSINESS_INFO.serviceCoverage} &middot; {BUSINESS_INFO.operatingHours}.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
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
        </div>

        {/* Scene 2: Camera Pull-Back / Wider Maharashtra Landscape Narrative */}
        <div
          className="pointer-events-none absolute inset-0 z-10 mx-auto flex max-w-7xl items-center px-4 pt-12 sm:px-6 lg:px-8 will-change-[transform,opacity]"
          style={{
            opacity: 'var(--s2-opacity)',
            transform: 'translate3d(0, var(--s2-y), 0)',
          }}
        >
          <div className="max-w-xl">
            <span className="inline-block rounded-full border border-white/25 bg-[#24033F]/80 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F59E0B] backdrop-blur-sm">
              {BUSINESS_INFO.serviceCoverage}
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight text-white drop-shadow-md sm:text-5xl">
              Every road from Kolhapur,{' '}
              <span className="font-serif italic font-semibold text-[#F59E0B]">
                coordinated personally.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-purple-100/95 sm:text-base">
              Available {BUSINESS_INFO.operatingHours} with direct owner coordination and a
              multi-vehicle fleet suited for individual, family, and group travel.
            </p>
          </div>
        </div>

        {/* Scene 3: Cinematic Background + Prominent Existing Booking Box */}
        <div
          className="absolute inset-0 z-20 mx-auto flex max-w-7xl items-center px-4 pb-16 pt-12 sm:px-6 lg:px-8 will-change-[transform,opacity]"
          style={{
            opacity: 'var(--booking-opacity)',
            transform: 'translate3d(0, var(--booking-y), 0)',
            pointerEvents: 'var(--booking-pe)',
          }}
        >
          <div className="w-full">
            <div className="mb-4 max-w-xl sm:mb-6">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#F59E0B]">
                Plan Your Next Journey
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight text-white drop-shadow-md sm:text-4xl">
                Where would you like to go?
              </h2>
              <p className="mt-1.5 text-sm text-purple-100/95 sm:text-base">
                Book your ride with {BUSINESS_INFO.name}.
              </p>
            </div>
            <HeroTripPanel idPrefix="hero" />
          </div>
        </div>

        {/* Small Scroll Indicator (Scene 1) */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-24 z-10 flex flex-col items-center justify-center text-center text-white md:bottom-10 will-change-[opacity]"
          style={{ opacity: 'var(--cue-opacity)' }}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/85">
            Scroll to explore
          </p>
          <ChevronDown className="mt-1 h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
        </div>

        {/* Subtle Chapter Progress Pill */}
        <div
          className="pointer-events-none absolute bottom-5 right-4 z-20 hidden items-center gap-2.5 rounded-full border border-white/20 bg-[#24033F]/75 px-3.5 py-1.5 font-mono text-[11px] text-white/90 backdrop-blur-sm sm:inline-flex lg:right-8"
          aria-hidden="true"
        >
          <span className="text-[#F59E0B]">{chapter.num}</span>
          <span className="text-white/45">/</span>
          <span>03</span>
          <span className="text-white/80">{chapter.label}</span>
        </div>
      </div>
    </section>
  );
}
