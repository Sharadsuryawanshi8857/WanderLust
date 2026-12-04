import { cn } from '@/utils/cn';

function getInitials(name = 'Guest') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function Avatar({ src, name, size = 'md', className }) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-base',
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        className={cn(
          'rounded-full border border-sand-200 object-cover',
          sizes[size],
          className
        )}
      />
    );
  }

  return (
    <span
      aria-label={name || 'User avatar'}
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-pine-100 font-semibold text-pine-700',
        sizes[size],
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}
