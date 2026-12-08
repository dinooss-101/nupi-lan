import { EVENT_CONFIG } from '../config/event';
import { APPROVED_EDITORIAL_COPY, BRAND_ASSETS } from '../content/approved';
import { getEventLifecycle } from '../lib/time';
import { Button } from '../components/ui/button';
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
      className="pt-12 pb-10 sm:pt-16 sm:pb-12 lg:pt-24 lg:pb-14 xl:pt-28 xl:pb-16"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10 xl:gap-14">
          <div
            data-motion-hero-copy
            className="flex flex-col gap-5 lg:col-span-6 lg:pr-4"
          >
            <p className="text-xs sm:text-sm font-bold tracking-[0.16em] uppercase text-primary">
              {APPROVED_EDITORIAL_COPY.heroEyebrow}
            </p>

            <h1
              id="hero-heading"
              className="font-serif text-[clamp(2.65rem,4.7vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.02em] text-foreground"
            >
              Their courage{' '}
              <span className="italic font-bold block min-h-[1em] text-primary">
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
                  className="leading-[0.98] tracking-[-0.02em]"
                  aria-hidden="true"
                />
              </span>
            </h1>

            <p className="max-w-[44ch] text-base sm:text-[17px] leading-[1.65] font-medium text-foreground/85">
              {APPROVED_EDITORIAL_COPY.heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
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
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-4 hover:text-primary transition-colors duration-150"
              >
                <LocationMarkerAngularIcon
                  size={16}
                  className="shrink-0 text-primary"
                />
                <span>Venue &amp; directions (Delhi)</span>
              </a>
            </div>
          </div>

          <figure className="w-full lg:col-span-6 lg:max-w-[500px] lg:justify-self-end">
            <div className="border-2 border-foreground bg-card p-2.5 sm:p-3.5">
              <div className="archival-frame border border-border bg-card">
                <picture>
                  <source
                    srcSet="/assets/optimized/hero_mural_640.webp?v=20261209 640w, /assets/optimized/hero_mural_960.webp?v=20261209 960w, /assets/optimized/hero_mural.webp?v=20261209 1448w"
                    sizes="(max-width: 1023px) calc(100vw - 48px), min(40vw, 472px)"
                    type="image/webp"
                  />
                  <img
                    src={`${heroMural.src}?v=20261209`}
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

              <div className="mt-2.5 bg-foreground px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold tracking-[0.14em] uppercase text-background tabular-nums">
                <span>Plate 00 · Commissioned Mural</span>
                <span className="text-[var(--chart-1)]">Delhi 2026 Edition</span>
              </div>

              <figcaption className="border-x border-b border-border border-l-4 border-l-primary bg-muted px-3.5 py-2.5 text-left text-[13px] leading-[1.5] tracking-[0.005em] font-medium text-muted-foreground">
                {heroMural.caption}
              </figcaption>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
