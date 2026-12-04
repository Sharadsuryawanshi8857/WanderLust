import { cn } from '@/utils/cn';

/**
 * Wanderlust signature arch-doorway + horizon mark and wordmark.
 */
export function BrandLogo({ showTagline = false, size = 'md', className }) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-xl bg-brand-500 text-sand-50 shadow-sm',
          iconSizes[size]
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
          <path
            d="M16 5.5c-4.7 0-8.5 3.8-8.5 8.5v11.5h5v-7a3.5 3.5 0 0 1 7 0v7h5V14c0-4.7-3.8-8.5-8.5-8.5Z"
            fill="currentColor"
          />
          <circle cx="16" cy="11.5" r="1.6" fill="#C85A32" />
        </svg>
      </span>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display font-semibold tracking-tight text-pine-900',
            textSizes[size]
          )}
        >
          Wanderlust
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[11px] font-medium tracking-wide text-sand-500">
            Discover stays. Create memories.
          </span>
        )}
      </div>
    </div>
  );
}
