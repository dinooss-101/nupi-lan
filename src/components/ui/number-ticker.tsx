import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';
import { useInView, useMotionValue, useSpring } from 'motion/react';
import { useMotionStage } from '../../lib/motion/MotionStage';
import { cn } from '../../lib/utils';

export interface NumberTickerProps extends ComponentPropsWithoutRef<'span'> {
  value: number;
  startValue?: number;
  direction?: 'up' | 'down';
  delay?: number;
  decimalPlaces?: number;
  useGrouping?: boolean;
}

function formatNumber(
  num: number,
  decimalPlaces: number,
  useGrouping: boolean,
): string {
  return Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
    useGrouping,
  }).format(Number(num.toFixed(decimalPlaces)));
}

/**
 * Archival numeral counter adapted from Magic UI NumberTicker:
 * SSR & initial frame always display the target factual `value` so zero-JS / SSR
 * users never see `0` placeholders, then animate smoothly once scrolled into view.
 */
export function NumberTicker({
  value,
  startValue = 0,
  direction = 'up',
  delay = 0,
  className,
  decimalPlaces = 0,
  useGrouping = false,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { reducedMotion } = useMotionStage();
  const [hasHydrated, setHasHydrated] = useState(false);

  const initialMotionTarget = direction === 'down' ? value : startValue;
  const motionValue = useMotionValue(initialMotionTarget);
  const springValue = useSpring(motionValue, {
    damping: 55,
    stiffness: 110,
  });
  const isInView = useInView(ref, { once: true, margin: '0px' });

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasHydrated || reducedMotion || !isInView) {
      return;
    }
    const timer = setTimeout(() => {
      motionValue.set(direction === 'down' ? startValue : value);
    }, delay * 1000);

    return () => clearTimeout(timer);
  }, [hasHydrated, reducedMotion, isInView, motionValue, delay, value, direction, startValue]);

  useEffect(() => {
    if (!hasHydrated || reducedMotion) return;
    return springValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = formatNumber(latest, decimalPlaces, useGrouping);
      }
    });
  }, [hasHydrated, reducedMotion, springValue, decimalPlaces, useGrouping]);

  return (
    <span
      ref={ref}
      className={cn('inline-block tabular-nums', className)}
      {...props}
    >
      {formatNumber(value, decimalPlaces, useGrouping)}
    </span>
  );
}
