import { cn } from '@/utils/cn';

export function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-xl bg-sand-200/75', className)}
    />
  );
}
