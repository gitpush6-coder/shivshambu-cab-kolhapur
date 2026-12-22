import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = '',
  action = null,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E9E3EF] bg-[#FAF7FC]/60 px-6 py-12 text-center ${className}`}
    >
      <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF4D6] text-[#F59E0B]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-display text-base font-semibold text-[#171717]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#292929]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
