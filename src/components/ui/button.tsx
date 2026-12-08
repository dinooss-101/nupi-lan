import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'group/button inline-flex max-w-full items-center justify-center gap-2.5 font-sans font-medium whitespace-normal text-center leading-snug shrink-0 select-none transition-colors duration-150 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-65 aria-invalid:border-[var(--error)] cursor-pointer disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--wine)] text-[var(--white)] border border-[var(--wine)] hover:bg-[var(--wine-hover)] hover:border-[var(--wine-hover)]',
        outline:
          'bg-transparent text-[var(--ink)] border border-[var(--control-border)] hover:bg-[var(--paper-subtle)] hover:border-[var(--ink)]',
        outlineWine:
          'bg-transparent text-[var(--wine)] border border-[var(--wine)] hover:bg-[var(--wine)] hover:text-[var(--white)]',
        inverseOutline:
          'bg-transparent text-[var(--white)] border border-[var(--white)]/75 hover:bg-[var(--white)] hover:text-[var(--wine)]',
        ghost:
          'bg-transparent text-[var(--ink)] border border-transparent hover:bg-[var(--paper-subtle)]',
      },
      size: {
        default:
          'min-h-[48px] px-6 py-3 text-sm sm:text-[15px] has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5',
        compact:
          'min-h-[44px] px-5 py-2.5 text-sm has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4',
        icon: 'min-h-[44px] min-w-[44px] p-2.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'default', size = 'default', asChild = false, ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        data-slot="button"
        data-variant={variant}
        data-size={size}
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';
