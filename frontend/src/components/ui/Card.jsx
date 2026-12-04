import { cn } from '@/utils/cn';

export function Card({ children, hoverable = false, padding = 'md', className, ...props }) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  return (
    <div
      className={cn(
        'rounded-2xl border border-sand-200 bg-white shadow-card',
        hoverable &&
          'transition-all duration-300 ease-gentle hover:-translate-y-1 hover:shadow-card-hover',
        paddingClasses[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
