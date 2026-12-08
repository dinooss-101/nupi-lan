import { useCallback, useState, type ReactNode } from 'react';
import { useMotionStage } from '../../lib/motion/MotionStage';
import { ExpandAngularIcon } from './icons';

export interface ArchivalLensProps {
  children: ReactNode;
  zoomFactor?: number;
  lensSize?: number;
  ariaLabel?: string;
}

/**
 * Rectangular museum-grade archival loupe adapted from Magic UI Lens.
 * Uses straight-line 0px inset clipping and sharp wine framing (zero border
 * radius or circular masks) plus an explicit button toggle for keyboard & touch users.
 */
export function ArchivalLens({
  children,
  zoomFactor = 1.65,
  lensSize = 180,
  ariaLabel = 'Archival photograph magnification area',
}: ArchivalLensProps) {
  const { reducedMotion } = useMotionStage();
  const [pointerActive, setPointerActive] = useState(false);
  const [pinnedCenter, setPinnedCenter] = useState(false);
  const [bounds, setBounds] = useState({ width: 0, height: 0, x: 0, y: 0 });

  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setBounds({
      width: rect.width,
      height: rect.height,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
  }, []);

  const handleMouseEnter = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setBounds({
      width: rect.width,
      height: rect.height,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
    setPointerActive(true);
  }, []);

  const half = lensSize / 2;
  const activeX = pinnedCenter && !pointerActive ? bounds.width / 2 : bounds.x;
  const activeY = pinnedCenter && !pointerActive ? bounds.height / 2 : bounds.y;

  const isLoupeVisible =
    !reducedMotion &&
    (pointerActive || pinnedCenter) &&
    bounds.width > 0 &&
    bounds.height > 0;

  const left = Math.max(0, Math.min(activeX - half, bounds.width - lensSize));
  const top = Math.max(0, Math.min(activeY - half, bounds.height - lensSize));
  const right = Math.max(0, bounds.width - (left + lensSize));
  const bottom = Math.max(0, bounds.height - (top + lensSize));

  return (
    <div className="flex flex-col gap-2">
      <div
        role="region"
        aria-label={ariaLabel}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setPointerActive(false)}
        className="relative overflow-hidden border border-[var(--stone)] bg-[var(--paper-subtle)] cursor-crosshair"
      >
        {children}

        {isLoupeVisible && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20"
              style={{
                clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px)`,
              }}
            >
              <div
                className="h-full w-full"
                style={{
                  transform: `scale(${zoomFactor})`,
                  transformOrigin: `${activeX}px ${activeY}px`,
                }}
              >
                {children}
              </div>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-30 border-2 border-[var(--wine)] bg-transparent shadow-sm"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                width: `${Math.min(lensSize, bounds.width)}px`,
                height: `${Math.min(lensSize, bounds.height)}px`,
              }}
            />
          </>
        )}
      </div>

      {!reducedMotion && (
        <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>Move pointer across the plate for 1.65x archival detail.</span>
          <button
            type="button"
            aria-pressed={pinnedCenter}
            onClick={(event) => {
              const container =
                event.currentTarget.parentElement?.previousElementSibling;
              if (container) {
                const rect = container.getBoundingClientRect();
                setBounds((prev) => ({
                  ...prev,
                  width: rect.width,
                  height: rect.height,
                }));
              }
              setPinnedCenter((prev) => !prev);
            }}
            className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 border border-[var(--control-border)] bg-[var(--paper)] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink)] hover:border-[var(--wine)] hover:text-[var(--wine)] transition-colors duration-150 cursor-pointer"
          >
            <ExpandAngularIcon size={11} />
            <span>{pinnedCenter ? 'Reset zoom' : 'Center loupe'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
