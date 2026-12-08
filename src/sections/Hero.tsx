import { EVENT_CONFIG } from '../config/event';
import { APPROVED_EDITORIAL_COPY, BRAND_ASSETS } from '../content/approved';
import { getEventLifecycle } from '../lib/time';
import { Button } from '../components/ui/button';
import { StripedPattern } from '../components/ui/striped-pattern';
import { TypingAnimation } from '../components/ui/typing-animation';
import { ArrowRightIcon, LocationMarkerAngularIcon } from '../components/ui/icons';

const HERO_TYPING_PHRASES = [
  'lives in us.',
  'unites Delhi.',
  'endures today.',
];

export function Hero() {
  const { heroMural } = BRAND_ASSETS;
  const isPastEvent = getEventLifecycle(EVENT_CONFIG.date) === 'past';

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="py-6 sm:py-10 lg:py-12 xl:py-14"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10 lg:gap-y-5 xl:gap-x-12">
          <div
            data-motion-hero-copy
            className="flex flex-col gap-4 lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:pt-4"
          >
            <div className="flex items-center gap-4">
              <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[var(--wine)]">
                {APPROVED_EDITORIAL_COPY.heroEyebrow}
              </p>
              <span
                aria-hidden="true"
                data-motion-hero-rule
                className="hidden sm:block h-px flex-1 max-w-14 bg-[var(--wine)]"
              />
            </div>

            <h1
              id="hero-heading"
              className="font-serif text-[clamp(2.6rem,5.6vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.015em] text-[var(--wine)]"
            >
              Their courage{' '}
              <span className="italic font-semibold block min-h-[1em]">
                <span className="sr-only">lives in us.</span>
                <TypingAnimation
                  words={HERO_TYPING_PHRASES}
                  loop
                  initialFull
                  startOnView={false}
                  typeSpeed={85}
                  deleteSpeed={45}
                  pauseDelay={1600}
                  cursorStyle="line"
                  className="leading-[0.98] tracking-[-0.015em]"
                  aria-hidden="true"
                />
              </span>
            </h1>
          </div>

          <div
            data-motion-hero-copy
            className="flex flex-col gap-5 lg:col-span-5 lg:col-start-1 lg:row-start-2"
          >
            <p className="max-w-[44ch] text-base sm:text-lg leading-[1.65] text-[var(--ink)]">
              {APPROVED_EDITORIAL_COPY.heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {isPastEvent ? (
                <Button asChild>
                  <a href="#imas">
                    <span>Explore archival records</span>
                    <ArrowRightIcon size={16} data-icon="inline-end" />
                  </a>
                </Button>
              ) : (
                <Button asChild>
                  <a href="#participate">
                    <span>Register</span>
                    <ArrowRightIcon size={16} data-icon="inline-end" />
                  </a>
                </Button>
              )}
              <Button asChild variant="outline">
                <a href="#programme">View programme</a>
              </Button>
            </div>

            <div>
              <a
                href="#visit"
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--ink)] underline underline-offset-4 hover:text-[var(--wine)] transition-colors duration-150"
              >
                <LocationMarkerAngularIcon
                  size={16}
                  className="shrink-0 text-[var(--wine)]"
                />
                <span>Venue &amp; directions (Delhi)</span>
              </a>
            </div>
          </div>

          <figure className="lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 lg:self-center">
            <div className="relative border border-[var(--stone)] bg-[var(--paper-subtle)] p-2 sm:p-3.5">
              <StripedPattern
                width={12}
                height={12}
                className="text-[var(--stone)]/45"
              />
              <div className="archival-frame relative z-10 border border-[var(--control-border)] bg-[var(--white)]">
                <picture>
                  <source
                    srcSet="/assets/optimized/hero_mural_640.webp 640w, /assets/optimized/hero_mural_960.webp 960w, /assets/optimized/hero_mural.webp 1448w"
                    sizes="(max-width: 1023px) calc(100vw - 48px), 56vw"
                    type="image/webp"
                  />
                  <img
                    src={heroMural.src}
                    alt={heroMural.alt}
                    width={heroMural.width}
                    height={heroMural.height}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="block aspect-[4/3] w-full h-auto object-cover"
                  />
                </picture>
              </div>
              <div className="relative z-10 mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--stone)] pt-2 text-[11px] font-semibold tracking-[0.1em] uppercase text-[var(--muted)]">
                <span>Plate 00 · Commissioned Mural</span>
                <span className="text-[var(--wine)]">Delhi 2026 Edition</span>
              </div>
            </div>
            <figcaption className="mt-2.5 text-[13px] sm:text-sm leading-[1.45] text-[var(--muted)]">
              {heroMural.caption}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
