import * as React from 'react';
import { cn } from '../../lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        data-slot="input"
        className={cn(
          'flex min-h-[48px] w-full min-w-0 border border-[var(--control-border)] bg-[var(--white)] px-3.5 py-2.5 text-base text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors duration-150 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[var(--ink)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[var(--paper-subtle)] disabled:text-[var(--muted)] aria-invalid:border-[var(--error)]',
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);

Input.displayName = 'Input';
