import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, Phone, Mail, MapPin, MessageCircle, CalendarCheck, ArrowUpRight } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import Button from '../common/Button';
import { useSiteData } from '../../context/SiteDataContext';
import { formatWhatsAppUrl } from '../../utils/validation';

const CURRENT_YEAR = new Date().getFullYear();

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/vehicles', label: 'Vehicles' },
  { to: '/book', label: 'Book a Cab' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { companySettings } = useSiteData();
  const navigate = useNavigate();

  const footerClickCountRef = useRef(0);
  const footerResetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (footerResetTimerRef.current) {
        clearTimeout(footerResetTimerRef.current);
      }
    };
  }, []);

  const handleFooterLogoClick = () => {
    if (footerResetTimerRef.current) {
      clearTimeout(footerResetTimerRef.current);
      footerResetTimerRef.current = null;
    }

    footerClickCountRef.current += 1;

    if (footerClickCountRef.current >= 5) {
      footerClickCountRef.current = 0;
      navigate('/admin/login');
      return;
    }

    footerResetTimerRef.current = setTimeout(() => {
      footerClickCountRef.current = 0;
      footerResetTimerRef.current = null;
    }, 2500);
  };

  const whatsappHref = formatWhatsAppUrl(companySettings.whatsappNumber);
  const hasWhatsApp = Boolean(whatsappHref);

  const linkClass = ({ isActive }) =>
    `relative py-1.5 text-sm font-semibold tracking-tight transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:transition-transform after:duration-200 ${
      isActive
        ? 'text-[#3B0764] after:scale-x-100 after:bg-[#F59E0B]'
        : 'text-[#211A2B] hover:text-[#3B0764] after:scale-x-0 after:bg-[#F59E0B] hover:after:scale-x-100'
    }`;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#FFFFFF] text-[#211A2B]">
      {/* Compact Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-[#E9E3EF]/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B0764]"
          >
            <BrandLogo
              size="sm"
              logoUrl={companySettings.logoUrl}
              businessName={companySettings.name}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            <a
              href={companySettings.primaryPhoneHref}
              className="inline-flex items-center gap-2 rounded-xl border border-transparent px-3 py-2 text-sm font-semibold text-[#3B0764] hover:border-[#E9E3EF] hover:bg-[#FAF7FC] transition-all"
            >
              <Phone className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
              <span>{companySettings.primaryPhone}</span>
            </a>
            {hasWhatsApp && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="inline-flex items-center gap-2 rounded-xl border border-[#E9E3EF] bg-white px-3 py-2 text-sm font-semibold text-[#3B0764] hover:border-emerald-300 hover:bg-emerald-50/60 transition-all"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            )}
            <Button to="/book" size="sm" className="px-5 py-2.5">
              Book a Cab
            </Button>
          </div>

          {/* Mobile / Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="cursor-pointer inline-flex items-center justify-center rounded-xl border border-[#E9E3EF] p-2.5 text-[#3B0764] hover:bg-[#FAF7FC] transition-colors lg:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile / Tablet Drawer */}
        <div
          className={`overflow-hidden border-t border-[#E9E3EF] bg-white transition-all duration-200 lg:hidden ${
            mobileMenuOpen ? 'max-h-[420px] opacity-100' : 'max-h-0 border-t-0 opacity-0 pointer-events-none'
          }`}
        >
          <nav className="flex flex-col gap-1 px-4 py-4" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#FAF7FC] text-[#3B0764]'
                      : 'text-[#211A2B] hover:bg-[#FAF7FC]/70 hover:text-[#3B0764]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#E9E3EF] pt-3">
              <Button to="/book" onClick={() => setMobileMenuOpen(false)} className="w-full">
                Book a Cab
              </Button>
              <Button href={companySettings.primaryPhoneHref} variant="outline" className="w-full">
                <Phone className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                Call {companySettings.primaryPhone}
              </Button>
              {hasWhatsApp && (
                <Button
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outline"
                  aria-label="Chat on WhatsApp"
                  className="w-full"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  WhatsApp
                </Button>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#24033F] bg-[#24033F] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={handleFooterLogoClick}
              aria-label={companySettings.name}
              className="inline-flex rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
            >
              <BrandLogo
                logoVariant="footer"
                logoUrl={companySettings.logoUrl}
                businessName={companySettings.name}
              />
            </button>
            <p className="mt-5 font-display text-xl text-[#FFF4D6]">
              &ldquo;{companySettings.tagline}&rdquo;
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-purple-100/80">
              {companySettings.category} for {companySettings.businessType} in{' '}
              {companySettings.location}.
            </p>
            <p className="mt-2 font-display text-xs uppercase tracking-wider text-[#F59E0B]">
              {companySettings.serviceCoverage} &middot; {companySettings.operatingHours}
            </p>
            <div className="mt-6">
              <Button to="/book" size="sm">
                Request a Cab
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-[#F59E0B]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-purple-100/90">
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:text-[#F59E0B] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-[#F59E0B]">
              Direct Contact
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-purple-100/90">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <a
                    href={companySettings.primaryPhoneHref}
                    className="font-medium hover:text-white transition-colors"
                  >
                    {companySettings.primaryPhone} &mdash; {companySettings.primaryOwner}
                  </a>
                  <a
                    href={companySettings.secondaryPhoneHref}
                    className="font-medium hover:text-white transition-colors"
                  >
                    {companySettings.secondaryPhone} &mdash; {companySettings.secondaryOwner}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <a
                    href={companySettings.emailHref}
                    className="hover:text-white break-all transition-colors"
                  >
                    {companySettings.email}
                  </a>
                  <a
                    href={companySettings.secondaryEmailHref}
                    className="hover:text-white break-all transition-colors"
                  >
                    {companySettings.secondaryEmail}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                <span>{companySettings.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 bg-[#24033F]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-purple-200/80 sm:flex-row sm:px-6 lg:px-8">
            <p>
              &copy; {CURRENT_YEAR} {companySettings.name}. All rights reserved.
            </p>
            <p className="text-purple-200/70">{companySettings.serviceCoverage}</p>
          </div>
        </div>
      </footer>

      {/* Sticky Mobile Bottom Quick-Action Bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 grid border-t border-[#E9E3EF] bg-white/95 shadow-[0_-4px_16px_rgba(59,7,100,0.08)] backdrop-blur-md md:hidden ${
          hasWhatsApp ? 'grid-cols-3' : 'grid-cols-2'
        }`}
      >
        <a
          href={companySettings.primaryPhoneHref}
          className="flex min-h-[48px] items-center justify-center gap-1.5 px-1 py-3 text-xs font-semibold text-[#3B0764] hover:bg-[#FAF7FC] sm:text-sm transition-colors"
        >
          <Phone className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
          <span className="truncate">Call Now</span>
        </a>
        {hasWhatsApp && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="flex min-h-[48px] items-center justify-center gap-1.5 border-l border-[#E9E3EF] px-1 py-3 text-xs font-semibold text-[#3B0764] hover:bg-[#FAF7FC] sm:text-sm transition-colors"
          >
            <MessageCircle className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span className="truncate">WhatsApp</span>
          </a>
        )}
        <Link
          to="/book"
          className="flex min-h-[48px] items-center justify-center gap-1.5 bg-[#F59E0B] px-1 py-3 text-xs font-semibold text-white hover:bg-[#D97706] sm:text-sm transition-colors"
        >
          <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Book a Cab</span>
        </Link>
      </div>
    </div>
  );
}
