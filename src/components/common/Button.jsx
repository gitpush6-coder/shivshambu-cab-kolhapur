import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'bg-[#F59E0B] text-white hover:bg-[#D97706] hover:shadow-md focus-visible:ring-[#F59E0B] shadow-xs',
  secondary:
    'bg-[#3B0764] text-white hover:bg-[#24033F] hover:shadow-md focus-visible:ring-[#3B0764] shadow-xs',
  outline:
    'border border-[#E9E3EF] bg-white text-[#3B0764] hover:border-[#6D28A8]/50 hover:bg-[#F4ECFA] focus-visible:ring-[#3B0764]',
  ghost:
    'bg-transparent text-[#3B0764] hover:bg-[#F4ECFA] focus-visible:ring-[#3B0764]',
};

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-sm sm:text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  type = 'button',
  ...props
}) {
  const baseClasses = `cursor-pointer inline-flex items-center justify-center gap-2 rounded-xl font-normal tracking-[0.03em] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-50 disabled:pointer-events-none disabled:transform-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={baseClasses} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={baseClasses} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={baseClasses} {...props}>
      {children}
    </button>
  );
}
