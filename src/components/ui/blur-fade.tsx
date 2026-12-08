import { useRef, type ReactNode } from 'react';
import { m, useInView, type UseInViewOptions } from 'motion/react';
import { useMotionStage } from '../../lib/motion/MotionStage';

type MarginType = UseInViewOptions['margin'];

export interface BlurFadeProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  offset?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  inView?: boolean;
  inViewMargin?: MarginType;
}

/**
 * Restrained archival entrance adapted from Magic UI BlurFade.
 * Preserves high initial opacity (`0.92`) so SSR and zero-JS / pre-hydration views
 * remain legible at all times and honors `prefers-reduced-motion`.
 */
export function BlurFade({
  children,
  className,
  duration = 0.36,
  delay = 0,
  offset = 8,
  direction = 'up',
  inView = true,
  inViewMargin = '-40px',
}: BlurFadeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useMotionStage();
  const inViewResult = useInView(ref, { once: true, margin: inViewMargin });
  const isVisible = !inView || inViewResult;

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const axis = direction === 'left' || direction === 'right' ? 'x' : 'y';
  const hiddenOffset =
    direction === 'down' || direction === 'right' ? -offset : offset;

  return (
    <m.div
      ref={ref}
      initial={false}
      animate={
        isVisible
          ? { [axis]: 0, opacity: 1 }
          : { [axis]: hiddenOffset, opacity: 0.92 }
      }
      transition={{
        delay,
        duration,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}
