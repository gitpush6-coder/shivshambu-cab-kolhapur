const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  new: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  contacted: 'bg-sky-50 text-sky-800 ring-sky-600/20',
  in_progress: 'bg-sky-50 text-sky-800 ring-sky-600/20',
  confirmed: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  resolved: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  completed: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  cancelled: 'bg-rose-50 text-rose-800 ring-rose-600/20',
};

export default function StatusBadge({ status = 'pending', className = '' }) {
  const normalized = String(status).toLowerCase();
  const style = STATUS_STYLES[normalized] || STATUS_STYLES.pending;
  const label = normalized.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${style} ${className}`}
    >
      {label}
    </span>
  );
}
