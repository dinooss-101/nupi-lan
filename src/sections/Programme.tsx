import type { ReactNode } from 'react';
import { EVENT_CONFIG, type ProgrammeItem } from '../config/event';
import { APPROVED_EDITORIAL_COPY } from '../content/approved';
import {
  getEventLifecycle,
  getScheduledProgrammeIndicator,
} from '../lib/time';
import { Badge } from '../components/ui/badge';
import { BlurFade } from '../components/ui/blur-fade';
import { Button } from '../components/ui/button';
import { NumberTicker } from '../components/ui/number-ticker';
import { TextAnimate } from '../components/ui/text-animate';
import { ArrowRightIcon } from '../components/ui/icons';

function PhaseColumn({
  phaseNumber,
  phaseTitle,
  items,
  footerSlot,
}: {
  phaseNumber: string;
  phaseTitle: string;
  items: readonly ProgrammeItem[];
  footerSlot?: ReactNode;
}) {
  // Group consecutive items sharing the exact same IST slot (both 11:00 AM women's races).
  const grouped: { timeIST: string; displayTimeIST: string; entries: ProgrammeItem[] }[] = [];
  for (const item of items) {
    const last = grouped[grouped.length - 1];
    if (last && last.timeIST === item.timeIST) {
      last.entries.push(item);
    } else {
      grouped.push({
        timeIST: item.timeIST,
        displayTimeIST: item.displayTimeIST,
        entries: [item],
      });
    }
  }

  return (
    <BlurFade offset={8} duration={0.32}>
      <div
        data-motion-phase
        className="flex flex-col justify-between border-t border-[var(--white)]/30 pt-6 lg:border-t-0 lg:pt-0"
      >
      <div>
        <div className="border-b border-[var(--white)]/30 pb-3">
          <h3 className="font-serif text-2xl font-semibold text-[var(--white)]">
            <span className="mr-2 font-sans text-xs font-semibold tracking-[0.14em] uppercase text-[var(--white)]/80 tabular-nums align-middle">
              {phaseNumber}
            </span>
            {phaseTitle}
          </h3>
        </div>

        <ol className="mt-5 divide-y divide-[var(--white)]/20">
          {grouped.map((group) => (
            <li
              key={group.entries.map((e) => e.id).join('+')}
              className="py-4 first:pt-1"
            >
              {group.entries.length > 1 ? (
                <div className="border border-[var(--white)]/35 border-l-4 border-l-[var(--white)] bg-[var(--wine-deep)] p-3.5 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--white)]/25 pb-2">
                    <span className="font-sans text-sm font-semibold tracking-[0.04em] text-[var(--white)] tabular-nums">
                      {group.displayTimeIST} IST
                    </span>
                    <Badge variant="inverse">Shared time slot</Badge>
                  </div>
                  <ul className="flex flex-col gap-2.5">
                    {group.entries.map((entry) => (
                      <li
                        key={entry.id}
                        data-programme-id={entry.id}
                        className="text-[15px] leading-[1.45] text-[var(--white)]"
                      >
                        <span className="sr-only">
                          {entry.displayTimeIST} IST:{' '}
                        </span>
                        {entry.label}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div
                  data-programme-id={group.entries[0].id}
                  className="grid grid-cols-[5.75rem_minmax(0,1fr)] items-baseline gap-4"
                >
                  <span className="font-sans text-sm font-semibold text-[var(--white)]/90 tabular-nums whitespace-nowrap">
                    {group.displayTimeIST}
                  </span>
                  <div className="min-w-0 flex flex-col gap-1">
                    <p className="text-[15px] leading-[1.45] text-[var(--white)]">
                      {group.entries[0].label}
                    </p>
                    {group.entries[0].note && (
                      <p className="text-xs leading-relaxed text-[var(--white)]/80">
                        {group.entries[0].note}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>

      {footerSlot && (
        <div className="mt-6 pt-4 border-t border-[var(--white)]/25">
          {footerSlot}
        </div>
      )}
      </div>
    </BlurFade>
  );
}

export function Programme({
  onSelectCompetitionMode,
}: {
  onSelectCompetitionMode?: () => void;
}) {
  const lifecycle = getEventLifecycle(EVENT_CONFIG.date);
  const scheduledNow = getScheduledProgrammeIndicator(
    EVENT_CONFIG.date,
    EVENT_CONFIG.programme,
  );

  const ceremonyItems = EVENT_CONFIG.programme.filter(
    (item) => item.phase === 'ceremony',
  );
  const sportsItems = EVENT_CONFIG.programme.filter(
    (item) => item.phase === 'sports',
  );
  const closingItems = EVENT_CONFIG.programme.filter(
    (item) => item.phase === 'closing',
  );

  return (
    <section
      id="programme"
      aria-labelledby="programme-heading"
      className="on-wine bg-[var(--wine-band)] text-[var(--white)] py-16 sm:py-20 lg:py-28"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 gap-8 border-b border-[var(--white)]/25 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="flex flex-col gap-3 lg:col-span-7">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[var(--white)]/85">
              {APPROVED_EDITORIAL_COPY.programmeEyebrow} · 10:00 AM to 03:00 PM+ IST
            </p>
            <TextAnimate
              as="h2"
              id="programme-heading"
              className="font-serif text-[clamp(2.2rem,4.2vw,3.8rem)] font-bold leading-[1.02] text-[var(--white)]"
            >
              {APPROVED_EDITORIAL_COPY.programmeHeading}
            </TextAnimate>
            <p className="max-w-[56ch] text-base sm:text-lg leading-[1.65] text-[var(--white)]/90">
              {APPROVED_EDITORIAL_COPY.programmeIntro} All timings follow the printed programme in Indian Standard Time (IST).
            </p>
          </div>

          <div className="border border-[var(--white)]/35 bg-[var(--wine-deep)] px-5 py-4 text-sm lg:col-span-5 flex flex-col gap-3">
            {lifecycle === 'upcoming' && (
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--white)]/80">
                  Scheduled date &amp; time zone
                </p>
                <p className="font-semibold text-[var(--white)] tabular-nums">
                  {EVENT_CONFIG.displayDate} · 10:00 AM IST
                </p>
                <p className="text-xs text-[var(--white)]/85 tabular-nums">
                  <NumberTicker
                    value={EVENT_CONFIG.programme.length}
                    startValue={1}
                    className="font-semibold text-[var(--white)]"
                  />{' '}
                  programme entries · Vote of Thanks begins 03:00 PM IST
                </p>
              </div>
            )}

            {lifecycle === 'event-day' && scheduledNow && (
              <div className="flex flex-col gap-1.5">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--white)]/80">
                  On-day schedule reference (IST)
                </p>
                {scheduledNow.currentLabels.length > 0 && (
                  <p className="text-sm text-[var(--white)]">
                    <span className="font-semibold">Scheduled now:</span>{' '}
                    {scheduledNow.currentLabels.join(' & ')}
                  </p>
                )}
                {scheduledNow.nextLabels.length > 0 && (
                  <p className="text-xs text-[var(--white)]/85">
                    <span className="font-semibold">Next on the programme:</span>{' '}
                    {scheduledNow.nextLabels.join(' & ')}
                  </p>
                )}
                <p className="text-xs text-[var(--white)]/75">
                  Based on printed schedule times only.
                </p>
              </div>
            )}

            {lifecycle === 'past' && (
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--white)]/80">
                  Archival programme record
                </p>
                <p className="text-sm text-[var(--white)]">
                  Observation held on {EVENT_CONFIG.displayDate} (IST).
                </p>
              </div>
            )}

            <div className="print-hidden pt-2 border-t border-[var(--white)]/20">
              <Button
                type="button"
                variant="inverseOutline"
                size="compact"
                onClick={() => window.print()}
              >
                Print programme (IST)
              </Button>
            </div>
          </div>
        </div>

        <div
          data-testid="programme-list"
          className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12"
        >
          <PhaseColumn
            phaseNumber="Phase 01"
            phaseTitle="Remembrance & Ceremony"
            items={ceremonyItems}
          />

          <PhaseColumn
            phaseNumber="Phase 02"
            phaseTitle="Sports & Participation"
            items={sportsItems}
            footerSlot={
              <a
                href="#participate"
                onClick={() => onSelectCompetitionMode?.()}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--white)] underline underline-offset-4 hover:text-[var(--white)]/80"
              >
                <span>Check competition eligibility &amp; registration</span>
                <ArrowRightIcon size={16} className="shrink-0" />
              </a>
            }
          />

          <PhaseColumn
            phaseNumber="Phase 03"
            phaseTitle="Recognition & Closing"
            items={closingItems}
          />
        </div>
      </div>
    </section>
  );
}
