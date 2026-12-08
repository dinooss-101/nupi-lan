import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 border px-2.5 py-0.5 font-sans text-xs font-semibold tracking-[0.06em] uppercase transition-colors duration-150',
  {
    variants: {
      variant: {
        default: 'border-[var(--wine)] bg-[var(--wine)] text-[var(--white)]',
        secondary:
          'border-[var(--stone)] bg-[var(--paper-subtle)] text-[var(--ink)]',
        outlineWine: 'border-[var(--wine)] bg-transparent text-[var(--wine)]',
        inverse:
          'border-[var(--white)]/40 bg-transparent text-[var(--white)]',
      },
    },
    defaultVariants: {
      variant: 'secondary',
    },
  },
);

export function Badge({
  className,
  variant = 'secondary',
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span';
  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}
