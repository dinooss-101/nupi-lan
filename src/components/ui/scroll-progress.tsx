import { m, useScroll, type HTMLMotionProps } from 'motion/react';
import { useMotionStage } from '../../lib/motion/MotionStage';
import { cn } from '../../lib/utils';

export interface ScrollProgressProps extends Omit<HTMLMotionProps<'div'>, 'style'> {
  className?: string;
}

/**
 * Editorial reading progress bar adapted from Magic UI ScrollProgress
 * to LazyMotion `m` and strict Nupi Lan `--wine` 0px geometry.
 */
export function ScrollProgress({ className, ...props }: ScrollProgressProps) {
  const { scrollYProgress } = useScroll();
  const { reducedMotion } = useMotionStage();

  if (reducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="h-[2px] w-full bg-[var(--stone)]/40 overflow-hidden"
    >
      <m.div
        className={cn(
          'h-full w-full origin-left bg-[var(--wine)]',
          className,
        )}
        style={{ scaleX: scrollYProgress }}
        {...props}
      />
    </div>
  );
}
