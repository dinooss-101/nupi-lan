import { useEffect, useState } from 'react';
import { m } from 'motion/react';
import {
  APPROVED_EDITORIAL_COPY,
  PORTRAIT_RECORDS,
} from '../content/approved';
import { useMotionStage } from '../lib/motion/MotionStage';
import { BlurFade } from '../components/ui/blur-fade';
import { Button } from '../components/ui/button';
import { ArchivalLens } from '../components/ui/lens';
import { NumberTicker } from '../components/ui/number-ticker';
import { StripedPattern } from '../components/ui/striped-pattern';
import { TextAnimate } from '../components/ui/text-animate';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ExpandAngularIcon,
} from '../components/ui/icons';

// 11 portraits + 1 always-visible "Known and unknown" tribute = 12 tiles (clean across 1/2/3/4/6 columns).
const INITIAL_PREVIEW_COUNT = 11;

export function Memorial() {
  const [showAll, setShowAll] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { refreshScrollChoreography } = useMotionStage();

  useEffect(() => {
    refreshScrollChoreography();
  }, [showAll, refreshScrollChoreography]);

  const visiblePortraits = showAll
    ? PORTRAIT_RECORDS
    : PORTRAIT_RECORDS.slice(0, INITIAL_PREVIEW_COUNT);

  const selectedPortrait =
    selectedIndex !== null ? PORTRAIT_RECORDS[selectedIndex] : null;

  const handlePrev = () => {
    setSelectedIndex((current) => {
      if (current === null) return null;
      return current === 0 ? PORTRAIT_RECORDS.length - 1 : current - 1;
    });
  };

  const handleNext = () => {
    setSelectedIndex((current) => {
      if (current === null) return null;
      return current === PORTRAIT_RECORDS.length - 1 ? 0 : current + 1;
    });
  };

  const isPortraitDialogOpen = selectedIndex !== null;

  useEffect(() => {
    if (!isPortraitDialogOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSelectedIndex((current) => {
          if (current === null) return null;
          return current === 0 ? PORTRAIT_RECORDS.length - 1 : current - 1;
        });
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSelectedIndex((current) => {
          if (current === null) return null;
          return current === PORTRAIT_RECORDS.length - 1 ? 0 : current + 1;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPortraitDialogOpen]);

  return (
    <section
      id="imas"
      aria-labelledby="imas-heading"
      className="border-b border-[var(--stone)] py-16 sm:py-20 lg:py-28"
    >
      <div className="editorial-container">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[var(--wine)]">
                {APPROVED_EDITORIAL_COPY.memorialEyebrow}
              </p>
              <span
                aria-hidden="true"
                data-motion-rule
                className="h-px w-12 bg-[var(--wine)]"
              />
            </div>
            <TextAnimate
              as="h2"
              id="imas-heading"
              className="font-serif text-[clamp(2rem,3.8vw,3.5rem)] font-bold leading-[1.04] text-[var(--wine)]"
            >
              {APPROVED_EDITORIAL_COPY.memorialHeading}
            </TextAnimate>
            <p className="max-w-[58ch] text-base sm:text-lg leading-[1.65] text-[var(--ink)]">
              {APPROVED_EDITORIAL_COPY.memorialIntro}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:shrink-0">
            <p className="text-sm font-medium text-[var(--muted)] tabular-nums">
              Showing {visiblePortraits.length} of{' '}
              <NumberTicker
                value={PORTRAIT_RECORDS.length}
                startValue={11}
                className="font-semibold text-[var(--ink)]"
              />{' '}
              archival records
            </p>
            <Button
              type="button"
              variant="outlineWine"
              size="compact"
              aria-expanded={showAll}
              aria-controls="imas-archive-grid"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll
                ? `Show preview (${INITIAL_PREVIEW_COUNT} records)`
                : `View all ${PORTRAIT_RECORDS.length} archival records`}
            </Button>
          </div>
        </div>

        <div
          id="imas-archive-grid"
          data-testid="imas-archive-grid"
          className="mt-10 grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10"
        >
          {visiblePortraits.map((portrait, idx) => (
            <figure
              key={portrait.id}
              data-motion-portrait
              className="flex flex-col min-w-0"
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`View archival portrait of ${portrait.displayName}`}
                className="group relative block w-full border border-[var(--control-border)] bg-[var(--paper-subtle)] text-left cursor-pointer hover:border-[var(--wine)] transition-colors duration-150"
              >
                <div className="archival-frame">
                  <img
                    src={portrait.src}
                    alt={`Archival photograph of ${portrait.displayName} (E-Pao 2016 gallery)`}
                    width={portrait.width}
                    height={portrait.height}
                    loading="lazy"
                    decoding="async"
                    className="block aspect-[424/637] w-full h-auto object-contain"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1 absolute right-0 bottom-0 border-t border-l border-[var(--control-border)] bg-[var(--paper)]/95 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink)] group-hover:border-[var(--wine)] group-hover:text-[var(--wine)] transition-colors duration-150"
                >
                  <ExpandAngularIcon size={11} />
                  <span>View</span>
                </span>
              </button>
              <figcaption className="mt-3 flex flex-col gap-1">
                <span className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)] tabular-nums">
                  Record {String(idx + 1).padStart(2, '0')}
                </span>
                <p className="font-sans text-sm font-semibold leading-[1.45] text-[var(--ink)] break-words">
                  {portrait.displayName}
                </p>
                {portrait.captionCorrectionRequestedByCommittee && (
                  <p className="text-xs leading-[1.4] text-[var(--muted)]">
                    Caption updated per committee request
                  </p>
                )}
              </figcaption>
            </figure>
          ))}

          {/* Dedicated tribute tile always stays visible to honour unnamed participants */}
          <BlurFade delay={0.08} offset={8} className="min-w-0">
            <div
              data-motion-portrait
              className="relative overflow-hidden flex flex-col justify-between border border-[var(--wine)] bg-[var(--wine)] p-5 text-[var(--white)] aspect-[424/637] min-w-0"
            >
              <StripedPattern
                width={14}
                height={14}
                className="text-[var(--white)]/10"
              />
              <p className="relative z-10 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--white)]/85">
                Remembering our Imas
              </p>
              <div className="relative z-10 flex flex-col gap-3">
                <p className="font-serif text-2xl font-semibold leading-tight">
                  Known and unknown
                </p>
                <div aria-hidden="true" className="h-px w-10 bg-[var(--white)]/50" />
                <p className="text-sm leading-relaxed text-[var(--white)]/90">
                  For every Ima whose courage shaped our history and whose story remains unrecorded.
                </p>
              </div>
              <p className="relative z-10 text-xs text-[var(--white)]/85 tabular-nums">
                {PORTRAIT_RECORDS.length} archival records available
              </p>
            </div>
          </BlurFade>
        </div>

        {!showAll && (
          <div className="mt-10 flex justify-start border-t border-[var(--stone)] pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAll(true)}
            >
              <span>
                Reveal all {PORTRAIT_RECORDS.length} archival portraits (+
                {PORTRAIT_RECORDS.length - INITIAL_PREVIEW_COUNT} more)
              </span>
              <ArrowRightIcon size={16} data-icon="inline-end" />
            </Button>
          </div>
        )}

        <div className="mt-8 border-t border-[var(--stone)] pt-6 flex flex-col gap-1.5">
          <p className="text-[13px] sm:text-sm leading-[1.5] text-[var(--muted)]">
            {APPROVED_EDITORIAL_COPY.memorialAttribution}
          </p>
          <p className="text-xs leading-[1.5] text-[var(--muted)]">
            Archival reproduction permissions and final caption verification remain subject to committee sign-off prior to public release.
          </p>
        </div>
      </div>

      <Dialog
        open={selectedPortrait !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedIndex(null);
        }}
      >
        <DialogContent>
          {selectedPortrait && selectedIndex !== null && (
            <div className="flex flex-col gap-5">
              <DialogHeader>
                <p
                  aria-live="polite"
                  className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--muted)] tabular-nums"
                >
                  Archival Record {selectedIndex + 1} of{' '}
                  {PORTRAIT_RECORDS.length}
                </p>
                <DialogTitle>{selectedPortrait.displayName}</DialogTitle>
              </DialogHeader>

              <m.div
                key={selectedPortrait.id}
                initial={{ opacity: 0.85, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <ArchivalLens
                  ariaLabel={`Zoomable portrait of ${selectedPortrait.displayName}`}
                >
                  <div className="p-2 bg-[var(--paper-subtle)]">
                    <img
                      src={selectedPortrait.src}
                      alt={`Archival photograph of ${selectedPortrait.displayName}`}
                      width={selectedPortrait.width}
                      height={selectedPortrait.height}
                      className="mx-auto block max-h-[50vh] w-auto object-contain"
                    />
                  </div>
                </ArchivalLens>
              </m.div>

              <div className="flex flex-col gap-2 border-t border-[var(--stone)] pt-4">
                <DialogDescription>
                  {selectedPortrait.attribution}
                </DialogDescription>
                {selectedPortrait.captionCorrectionRequestedByCommittee &&
                  selectedPortrait.originalCaptionName && (
                    <p className="text-xs leading-relaxed text-[var(--ink)]">
                      Committee caption note: Displayed as &ldquo;
                      {selectedPortrait.displayName}&rdquo; per committee
                      correction (original supplied photograph plate reads
                      &ldquo;{selectedPortrait.originalCaptionName}&rdquo;).
                    </p>
                  )}
                <p className="text-xs text-[var(--muted)]">
                  Reproduction permission and final caption verification pending committee approval.
                </p>
              </div>

              <DialogFooter className="flex-row items-center justify-between border-t border-[var(--stone)] pt-4 sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="compact"
                  onClick={handlePrev}
                >
                  <ArrowLeftIcon size={16} data-icon="inline-start" />
                  <span>Previous</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="compact"
                  onClick={handleNext}
                >
                  <span>Next</span>
                  <ArrowRightIcon size={16} data-icon="inline-end" />
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
