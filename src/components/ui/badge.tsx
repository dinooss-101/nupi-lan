import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-none border px-2.5 py-0.5 font-sans text-xs font-bold tracking-[0.08em] uppercase transition-colors duration-150',
  {
    variants: {
      variant: {
        default: 'border-primary bg-primary text-primary-foreground',
        secondary:
          'border-foreground/20 bg-muted text-foreground',
        outline: 'border-foreground/30 bg-transparent text-foreground',
        outlineWine: 'border-primary bg-transparent text-primary',
        inverse:
          'border-primary-foreground/50 bg-transparent text-primary-foreground',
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
