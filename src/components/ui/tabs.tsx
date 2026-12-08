import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

export function Tabs({
  className,
  orientation = 'horizontal',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn('group/tabs flex flex-col gap-6', className)}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  'group/tabs-list inline-grid w-full sm:w-fit items-stretch border border-[var(--control-border)] text-[var(--ink)]',
  {
    variants: {
      variant: {
        default: 'bg-[var(--paper-subtle)]',
        line: 'border-0 border-b border-[var(--stone)] bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export function TabsList({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        'relative inline-flex min-h-[48px] items-center justify-center gap-2 px-5 py-3 text-center font-sans text-sm sm:text-[15px] font-semibold text-[var(--ink)] transition-colors duration-150 select-none cursor-pointer hover:bg-[var(--white)] data-[state=active]:bg-[var(--wine)] data-[state=active]:text-[var(--white)] data-[state=active]:hover:bg-[var(--wine)] disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn('flex-1', className)}
      {...props}
    />
  );
}
