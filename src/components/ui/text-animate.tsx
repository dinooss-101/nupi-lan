import { memo, useRef } from 'react';
import { m, useInView, type MotionProps } from 'motion/react';
import { useMotionStage } from '../../lib/motion/MotionStage';
import { cn } from '../../lib/utils';

type TextElementType = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

const motionElements = {
  h1: m.h1,
  h2: m.h2,
  h3: m.h3,
  p: m.p,
  span: m.span,
  div: m.div,
} as const;

export interface TextAnimateProps extends Omit<MotionProps, 'children'> {
  children: string;
  id?: string;
  className?: string;
  segmentClassName?: string;
  delay?: number;
  duration?: number;
  as?: TextElementType;
  by?: 'word' | 'line' | 'text';
  startOnView?: boolean;
  once?: boolean;
}

/**
 * Editorial typographic stagger adapted from Magic UI TextAnimate:
 * uses `LazyMotion` `m` primitives, preserves visible SSR initial rendering,
 * and disables segment animation cleanly under reduced motion.
 */
function TextAnimateBase({
  children,
  id,
  className,
  segmentClassName,
  delay = 0,
  duration = 0.28,
  as: Component = 'p',
  by = 'word',
  startOnView = true,
  once = true,
  ...props
}: TextAnimateProps) {
  const ref = useRef<HTMLElement | null>(null);
  const { reducedMotion } = useMotionStage();
  const inView = useInView(ref, { once, margin: '-30px' });

  if (reducedMotion) {
    const StaticTag = Component;
    return (
      <StaticTag id={id} className={className}>
        {children}
      </StaticTag>
    );
  }

  const MotionTag = motionElements[Component];
  const segments =
    by === 'word'
      ? children.split(/(\s+)/)
      : by === 'line'
        ? children.split('\n')
        : [children];

  const shouldShow = !startOnView || inView;

  return (
    <MotionTag
      ref={ref as never}
      id={id}
      className={cn('whitespace-pre-wrap', className)}
      aria-label={children}
      {...props}
    >
      <span className="sr-only">{children}</span>
      {segments.map((segment, index) => (
        <m.span
          key={`${index}-${segment}`}
          aria-hidden="true"
          initial={false}
          animate={
            shouldShow ? { y: 0, opacity: 1 } : { y: 6, opacity: 0.9 }
          }
          transition={{
            duration,
            delay: delay + Math.min(index, 12) * 0.025,
            ease: [0.22, 1, 0.36, 1],
          }}
          className={cn(
            by === 'line' ? 'block' : 'inline-block whitespace-pre',
            segmentClassName,
          )}
        >
          {segment}
        </m.span>
      ))}
    </MotionTag>
  );
}

export const TextAnimate = memo(TextAnimateBase);
