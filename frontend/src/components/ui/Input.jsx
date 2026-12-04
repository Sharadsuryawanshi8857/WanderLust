import { forwardRef, useId } from 'react';
import { cn } from '@/utils/cn';

export const Input = forwardRef(function Input(
  { label, error, helperText, leftIcon, className, id, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-wider text-sand-700"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3.5 text-sand-500">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn(
            'h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-sand-900 placeholder:text-sand-400',
            'transition-colors duration-150 focus:outline-none focus:ring-2',
            leftIcon && 'pl-10',
            error
              ? 'border-status-danger focus:border-status-danger focus:ring-status-danger/20'
              : 'border-sand-300 hover:border-sand-400 focus:border-pine-700 focus:ring-pine-700/15',
            className
          )}
          {...props}
        />
      </div>
      {error ? (
        <p className="text-xs font-medium text-status-danger">{error}</p>
      ) : (
        helperText && <p className="text-xs text-sand-500">{helperText}</p>
      )}
    </div>
  );
});
