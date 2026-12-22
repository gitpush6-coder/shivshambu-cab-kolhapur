import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 py-8 text-[#292929] ${className}`}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-6 w-6 animate-spin text-[#3B0764]" />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
}
