import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'group/button inline-flex max-w-full items-center justify-center gap-2.5 rounded-none font-sans font-semibold whitespace-normal text-center leading-snug shrink-0 select-none transition-colors duration-150 outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-65 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20 cursor-pointer disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground border-2 border-primary hover:bg-[var(--wine-hover)] hover:border-[var(--wine-hover)]',
        outline:
          'bg-card text-foreground border-2 border-foreground/85 hover:bg-foreground hover:text-background aria-expanded:bg-muted aria-expanded:text-foreground',
        outlineWine:
          'bg-transparent text-primary border-2 border-primary hover:bg-primary hover:text-primary-foreground',
        secondary:
          'bg-secondary text-secondary-foreground border-2 border-border hover:bg-foreground/10 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
        inverseOutline:
          'bg-transparent text-primary-foreground border-2 border-primary-foreground/85 hover:bg-primary-foreground hover:text-[var(--wine-band)]',
        ghost:
          'bg-transparent text-foreground border-2 border-transparent hover:bg-muted aria-expanded:bg-muted',
        destructive:
          'bg-destructive/10 text-destructive border-2 border-destructive/40 hover:bg-destructive hover:text-destructive-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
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
