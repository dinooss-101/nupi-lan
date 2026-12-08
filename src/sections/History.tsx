import { useEffect, useState } from 'react';
import { m } from 'motion/react';
import {
  APPROVED_EDITORIAL_COPY,
  HISTORICAL_SCENES,
  HISTORICAL_SOURCES,
} from '../content/approved';
import { Badge } from '../components/ui/badge';
import { BlurFade } from '../components/ui/blur-fade';
import { Button } from '../components/ui/button';
import { ArchivalLens } from '../components/ui/lens';
import { NumberTicker } from '../components/ui/number-ticker';
import { TextAnimate } from '../components/ui/text-animate';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { Separator } from '../components/ui/separator';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ExpandAngularIcon,
  ExternalLinkIcon,
} from '../components/ui/icons';

export function History() {
  const [activeSceneIndex, setActiveSceneIndex] = useState<number | null>(null);

  const activeScene =
    activeSceneIndex !== null ? HISTORICAL_SCENES[activeSceneIndex] : null;

  const handlePrev = () => {
    setActiveSceneIndex((current) => {
      if (current === null) return null;
      return current === 0 ? HISTORICAL_SCENES.length - 1 : current - 1;
    });
  };

  const handleNext = () => {
    setActiveSceneIndex((current) => {
      if (current === null) return null;
      return current === HISTORICAL_SCENES.length - 1 ? 0 : current + 1;
    });
  };

  const isSceneDialogOpen = activeSceneIndex !== null;

  useEffect(() => {
    if (!isSceneDialogOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveSceneIndex((current) => {
          if (current === null) return null;
          return current === 0 ? HISTORICAL_SCENES.length - 1 : current - 1;
        });
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveSceneIndex((current) => {
          if (current === null) return null;
          return current === HISTORICAL_SCENES.length - 1 ? 0 : current + 1;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSceneDialogOpen]);

  return (
    <section
      id="history"
      aria-labelledby="history-heading"
      className="border-b border-[var(--stone)] py-16 sm:py-20 lg:py-28"
    >
      <div className="editorial-container">
        {/* Chronicle timeline rail distinguishing History from uniform headers */}
        <div className="mb-10 flex flex-wrap items-center gap-3 border-b border-[var(--stone)] pb-5 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--muted)] tabular-nums">
          <span className="text-[var(--wine)]">
            {APPROVED_EDITORIAL_COPY.historyEyebrow}
          </span>
          <Separator orientation="vertical" className="h-3.5" />
          <span>1904 First Movement</span>
          <span aria-hidden="true" className="text-[var(--wine)]">
            /
          </span>
          <span>12 Dec 1939 Second Movement</span>
          <span aria-hidden="true" className="text-[var(--wine)]">
            /
          </span>
          <span className="text-[var(--ink)]">
            2026 Delhi (<NumberTicker value={87} startValue={70} />th Year)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-4 lg:col-span-5">
            <TextAnimate
              as="h2"
              id="history-heading"
              className="font-serif text-[clamp(2rem,3.8vw,3.5rem)] font-bold leading-[1.04] text-[var(--wine)]"
            >
              {APPROVED_EDITORIAL_COPY.historyHeading}
            </TextAnimate>
            <p className="max-w-[54ch] text-base sm:text-lg leading-[1.65] text-[var(--ink)]">
              {APPROVED_EDITORIAL_COPY.historyIntro}
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:border-l lg:border-[var(--stone)] lg:pl-12">
            <BlurFade delay={0.04} offset={10}>
              <article
                data-motion-chronicle-card
                className="flex flex-col gap-3 border-t border-[var(--stone)] pt-6 sm:border-t-0 sm:pt-0"
              >
                <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)]">
                  First Uprising · Manipur
                </p>
                <p className="font-serif text-5xl sm:text-6xl font-semibold italic leading-none text-[var(--wine)] tabular-nums">
                  <NumberTicker value={1904} startValue={1888} />
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[var(--ink)]">
                  {APPROVED_EDITORIAL_COPY.history1904Title}
                </h3>
                <p className="max-w-[42ch] text-base leading-[1.65] text-[var(--ink)]">
                  {APPROVED_EDITORIAL_COPY.history1904Body}
                </p>
              </article>
            </BlurFade>

            <BlurFade delay={0.1} offset={10}>
              <article
                data-motion-chronicle-card
                className="flex flex-col gap-3 border-t border-[var(--stone)] pt-6 sm:border-t-0 sm:border-l sm:border-[var(--stone)] sm:pl-10 sm:pt-0"
              >
                <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)]">
                  Second Uprising · 12 Dec 1939
                </p>
                <p className="font-serif text-5xl sm:text-6xl font-semibold italic leading-none text-[var(--wine)] tabular-nums">
                  <NumberTicker value={1939} startValue={1923} />
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[var(--ink)]">
                  {APPROVED_EDITORIAL_COPY.history1939Title}
                </h3>
                <p className="max-w-[42ch] text-base leading-[1.65] text-[var(--ink)]">
                  {APPROVED_EDITORIAL_COPY.history1939Body}
                </p>
              </article>
            </BlurFade>
          </div>
        </div>

        {/* Documentary archival plates */}
        <div className="mt-14 pt-10 border-t border-[var(--stone)]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <h3 className="font-serif text-2xl font-semibold text-[var(--ink)]">
              Documentary archive plates
            </h3>
            <p className="text-[13px] sm:text-sm text-[var(--muted)]">
              E-Pao Nupi Lan gallery (2016) · Tap any plate to inspect full size
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HISTORICAL_SCENES.map((scene, index) => (
              <figure
                key={scene.id}
                data-motion-plate
                className="flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setActiveSceneIndex(index)}
                  aria-label={`Inspect archival photograph: ${scene.caption}`}
                  className="group relative block w-full border border-[var(--control-border)] bg-[var(--paper-subtle)] text-left cursor-pointer hover:border-[var(--wine)] transition-colors duration-150"
                >
                  <div className="archival-frame">
                    <img
                      src={scene.src}
                      alt={scene.caption}
                      width={scene.width}
                      height={scene.height}
                      loading="lazy"
                      decoding="async"
                      className="block aspect-[850/566] w-full h-auto object-contain"
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center gap-1.5 absolute right-0 bottom-0 border-t border-l border-[var(--control-border)] bg-[var(--paper)]/95 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink)] group-hover:border-[var(--wine)] group-hover:text-[var(--wine)] transition-colors duration-150"
                  >
                    <ExpandAngularIcon size={12} />
                    <span>Inspect</span>
                  </span>
                </button>
                <figcaption className="mt-3 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)] tabular-nums">
                      Plate 0{index + 1}
                    </span>
                    <Badge variant="secondary">{scene.yearLabel}</Badge>
                  </div>
                  <p className="text-[13px] sm:text-sm leading-[1.45] text-[var(--ink)]">
                    {scene.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Approved historical source citations */}
        <div className="mt-10 pt-6 border-t border-[var(--stone)] flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[var(--muted)]">
            Historical references
          </p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {HISTORICAL_SOURCES.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--wine)] underline underline-offset-4 hover:text-[var(--ink)] transition-colors duration-150"
                >
                  <span>
                    {source.publisher}: {source.label}
                  </span>
                  <ExternalLinkIcon size={14} className="shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Dialog
        open={activeScene !== null}
        onOpenChange={(open) => {
          if (!open) setActiveSceneIndex(null);
        }}
      >
        <DialogContent>
          {activeScene && activeSceneIndex !== null && (
            <div className="flex flex-col gap-4">
              <DialogHeader>
                <p
                  aria-live="polite"
                  className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--muted)] tabular-nums"
                >
                  Documentary Plate {activeSceneIndex + 1} of{' '}
                  {HISTORICAL_SCENES.length} · {activeScene.yearLabel}
                </p>
                <DialogTitle>{activeScene.caption}</DialogTitle>
              </DialogHeader>

              <m.div
                key={activeScene.id}
                initial={{ opacity: 0.85, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <ArchivalLens
                  ariaLabel={`Zoomable archival plate: ${activeScene.caption}`}
                >
                  <img
                    src={activeScene.src}
                    alt={activeScene.caption}
                    width={activeScene.width}
                    height={activeScene.height}
                    className="block w-full h-auto object-contain"
                  />
                </ArchivalLens>
              </m.div>

              <DialogDescription>{activeScene.attribution}</DialogDescription>

              <DialogFooter className="flex-row items-center justify-between border-t border-[var(--stone)] pt-4 sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="compact"
                  onClick={handlePrev}
                >
                  <ArrowLeftIcon size={16} data-icon="inline-start" />
                  <span>Previous plate</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="compact"
                  onClick={handleNext}
                >
                  <span>Next plate</span>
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
