import { cn } from '@/utils/cn';

const BADGE_VARIANTS = {
  brand: 'bg-brand-50 text-brand-700 border-brand-200',
  pine: 'bg-pine-50 text-pine-700 border-pine-200',
  sand: 'bg-sand-100 text-sand-700 border-sand-200',
  success: 'bg-emerald-50 text-status-success border-emerald-200',
  warning: 'bg-amber-50 text-status-warning border-amber-200',
  danger: 'bg-rose-50 text-status-danger border-rose-200',
};

export function Badge({ children, variant = 'sand', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight',
        BADGE_VARIANTS[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
