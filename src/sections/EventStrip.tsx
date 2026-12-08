import { EVENT_CONFIG } from '../config/event';
import { ArrowRightIcon } from '../components/ui/icons';
import { BlurFade } from '../components/ui/blur-fade';
import { NumberTicker } from '../components/ui/number-ticker';

export function EventStrip() {
  return (
    <section
      aria-label="Event logistics summary"
      className="border-y border-[var(--stone)] bg-[var(--white)]"
    >
      <BlurFade className="editorial-container" offset={6} duration={0.3}>
        <div className="grid grid-cols-1 divide-y divide-[var(--stone)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <div className="py-5 sm:pr-6 lg:py-6">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--wine)] tabular-nums">
              01 · Date
            </p>
            <p className="mt-1.5 font-sans text-[15px] sm:text-base font-semibold text-[var(--ink)] tabular-nums">
              {EVENT_CONFIG.displayDate}
            </p>
            <p className="mt-0.5 text-[13px] text-[var(--muted)] tabular-nums">
              <NumberTicker
                value={EVENT_CONFIG.anniversary}
                startValue={70}
                className="font-semibold text-[var(--ink)]"
              />{' '}
              years since 1939 (1939–2026)
            </p>
          </div>

          <div className="py-5 sm:border-l sm:border-[var(--stone)] sm:pl-6 lg:border-l-0 lg:px-6 lg:py-6">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--wine)] tabular-nums">
              02 · Time (IST)
            </p>
            <p className="mt-1.5 font-sans text-[15px] sm:text-base font-semibold text-[var(--ink)] tabular-nums">
              10:00 AM IST start
            </p>
            <p className="mt-0.5 text-[13px] text-[var(--muted)] tabular-nums">
              Vote of Thanks begins 3:00 PM IST
            </p>
          </div>

          <div className="py-5 sm:border-t sm:border-[var(--stone)] sm:pr-6 lg:border-t-0 lg:px-6 lg:py-6">
            <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--wine)] tabular-nums">
              03 · Venue
            </p>
            <p className="mt-1.5 font-sans text-[15px] sm:text-base font-semibold text-[var(--ink)]">
              {EVENT_CONFIG.venue.name}
            </p>
            <p className="mt-0.5 text-[13px] text-[var(--muted)]">
              {EVENT_CONFIG.venue.confirmed
                ? `Kingsway Camp, GTB Nagar, Delhi · ${EVENT_CONFIG.venue.plusCode}`
                : `${EVENT_CONFIG.venue.address} · Entrance gate pending`}
            </p>
          </div>

          <div className="flex items-center py-5 sm:border-l sm:border-t sm:border-[var(--stone)] sm:pl-6 lg:border-l-0 lg:border-t-0 lg:pl-6 lg:py-6">
            <a
              href="#visit"
              className="group inline-flex min-h-[48px] w-full items-center justify-between gap-3 border border-[var(--control-border)] bg-[var(--paper)] px-5 py-3 text-sm font-semibold text-[var(--ink)] hover:border-[var(--wine)] hover:bg-[var(--paper-subtle)] hover:text-[var(--wine)] transition-colors duration-150"
            >
              <span className="flex flex-col text-left">
                <span className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--muted)] group-hover:text-[var(--wine)]">
                  04 · Access &amp; Map
                </span>
                <span>Venue &amp; directions (Delhi)</span>
              </span>
              <ArrowRightIcon size={16} className="shrink-0" />
            </a>
          </div>
        </div>
      </BlurFade>
    </section>
  );
}
