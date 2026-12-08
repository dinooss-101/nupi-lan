import { useMemo, useState, type ReactNode } from 'react';
import { EVENT_CONFIG, type ProgrammeItem } from '../config/event';
import { APPROVED_EDITORIAL_COPY } from '../content/approved';
import {
  getEventLifecycle,
  getScheduledProgrammeIndicator,
} from '../lib/time';
import { Badge } from '../components/ui/badge';
import { BlurFade } from '../components/ui/blur-fade';
import { Button } from '../components/ui/button';
import { ArrowRightIcon } from '../components/ui/icons';
import { NumberTicker } from '../components/ui/number-ticker';
import { PageFlip } from '../components/ui/page-flip';
import { TextAnimate } from '../components/ui/text-animate';

interface TimeGroup {
  timeIST: string;
  displayTimeIST: string;
  entries: ProgrammeItem[];
}

function groupBySlot(items: readonly ProgrammeItem[]): TimeGroup[] {
  const grouped: TimeGroup[] = [];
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
  return grouped;
}

function BookletPhasePage({
  pageNumber,
  phaseLabel,
  title,
  items,
  footerNote,
}: {
  pageNumber: number;
  phaseLabel: string;
  title: string;
  items: readonly ProgrammeItem[];
  footerNote?: string;
}) {
  const groups = groupBySlot(items);

  return (
    <div className="flex size-full flex-col px-[8cqw] pt-[8cqw] pb-[6cqw]">
      <p className="text-[3cqw] font-bold uppercase tracking-[0.12em] text-[#1B365D]">
        {phaseLabel}
      </p>
      <p className="mt-[1.2cqw] font-serif text-[5.8cqw] font-bold leading-tight text-[#141413]">
        {title}
      </p>
      <div className="mt-[2.8cqw] h-[2px] w-[12cqw] bg-[#1B365D]" />

      <ul className="mt-[4cqw] flex flex-col gap-[3.4cqw]">
        {groups.map((group) => (
          <li key={group.entries.map((e) => e.id).join('+')}>
            {group.entries.length > 1 ? (
              <div className="border border-[#1B365D]/40 border-l-[3px] border-l-[#1B365D] bg-[#ECE9E1] px-[3cqw] py-[2.4cqw]">
                <div className="flex items-baseline justify-between gap-[2cqw]">
                  <span className="text-[3.4cqw] font-bold text-[#1B365D] tabular-nums">
                    {group.displayTimeIST} IST
                  </span>
                  <span className="text-[2.6cqw] font-bold uppercase tracking-[0.06em] text-[#4D5156]">
                    Shared slot
                  </span>
                </div>
                <ul className="mt-[1.2cqw] flex flex-col gap-[1cqw]">
                  {group.entries.map((entry) => (
                    <li
                      key={entry.id}
                      className="text-[3.4cqw] font-semibold leading-snug text-[#141413]"
                    >
                      {entry.label}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="grid grid-cols-[18cqw_minmax(0,1fr)] items-baseline gap-[2.5cqw] border-b border-[#D2CEC4] pb-[2.4cqw]">
                <span className="text-[3.3cqw] font-bold text-[#1B365D] tabular-nums whitespace-nowrap">
                  {group.displayTimeIST}
                </span>
                <div className="min-w-0">
                  <p className="text-[3.7cqw] font-semibold leading-snug text-[#141413]">
                    {group.entries[0].label}
                  </p>
                  {group.entries[0].note && (
                    <p className="mt-[0.6cqw] text-[2.8cqw] leading-snug text-[#4D5156]">
                      {group.entries[0].note}
                    </p>
                  )}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>

      {footerNote && (
        <p className="mt-[3cqw] text-[2.9cqw] leading-snug text-[#4D5156]">
          {footerNote}
        </p>
      )}

      <p className="mt-auto pt-[2cqw] text-center text-[3cqw] font-semibold text-[#4D5156] tabular-nums">
        {pageNumber}
      </p>
    </div>
  );
}

function PhaseBlock({
  phaseNumber,
  phaseTitle,
  items,
  onInspectBooklet,
  footerSlot,
}: {
  phaseNumber: string;
  phaseTitle: string;
  items: readonly ProgrammeItem[];
  onInspectBooklet?: () => void;
  footerSlot?: ReactNode;
}) {
  const grouped = groupBySlot(items);

  return (
    <div
      data-motion-phase
      className="border border-[var(--white)]/25 bg-[var(--wine-deep)] p-5 flex flex-col gap-4"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-[var(--white)]/25 pb-2.5">
        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[var(--white)]">
          <span className="mr-2 font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[var(--chart-1)] tabular-nums align-middle">
            {phaseNumber}
          </span>
          {phaseTitle}
        </h3>
        {onInspectBooklet && (
          <button
            type="button"
            onClick={onInspectBooklet}
            className="print-hidden text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--white)]/85 underline underline-offset-4 hover:text-[var(--white)] cursor-pointer shrink-0"
          >
            Open page
          </button>
        )}
      </div>

      <ol className="divide-y divide-[var(--white)]/15">
        {grouped.map((group) => (
          <li
            key={group.entries.map((e) => e.id).join('+')}
            className="py-3 first:pt-0 last:pb-0"
          >
            {group.entries.length > 1 ? (
              <div className="border border-[var(--white)]/35 border-l-4 border-l-[var(--chart-1)] bg-[var(--wine-band)] p-3 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--white)]/20 pb-1.5">
                  <span className="font-sans text-xs font-semibold tracking-[0.04em] text-[var(--white)] tabular-nums">
                    {group.displayTimeIST} IST
                  </span>
                  <Badge variant="inverse">Shared time slot</Badge>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {group.entries.map((entry) => (
                    <li
                      key={entry.id}
                      data-programme-id={entry.id}
                      className="text-sm leading-snug text-[var(--white)]"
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
                className="grid grid-cols-[5.25rem_minmax(0,1fr)] items-baseline gap-3"
              >
                <span className="font-sans text-xs font-semibold text-[var(--white)]/85 tabular-nums whitespace-nowrap">
                  {group.displayTimeIST}
                </span>
                <div className="min-w-0 flex flex-col gap-0.5">
                  <p className="text-sm leading-snug text-[var(--white)]">
                    {group.entries[0].label}
                  </p>
                  {group.entries[0].note && (
                    <p className="text-xs leading-relaxed text-[var(--white)]/75">
                      {group.entries[0].note}
                    </p>
                  )}
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>

      {footerSlot && (
        <div className="pt-2 border-t border-[var(--white)]/20">{footerSlot}</div>
      )}
    </div>
  );
}

const BOOKLET_TABS = [
  { label: 'Cover', pageIndex: 0, matchPages: [1] },
  { label: '01 · Ceremony', pageIndex: 2, matchPages: [2, 3] },
  { label: '02–03 · Sports & Closing', pageIndex: 3, matchPages: [4, 5] },
  { label: 'Back cover', pageIndex: 5, matchPages: [6] },
] as const;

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

  const [activeFirstPage, setActiveFirstPage] = useState(1);
  const [requestedPage, setRequestedPage] = useState<{
    readonly index: number;
    readonly nonce: number;
  } | null>(null);

  const jumpToPage = (index: number) => {
    setRequestedPage((prev) => ({
      index,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const ceremonyItems = EVENT_CONFIG.programme.filter(
    (item) => item.phase === 'ceremony',
  );
  const sportsItems = EVENT_CONFIG.programme.filter(
    (item) => item.phase === 'sports',
  );
  const closingItems = EVENT_CONFIG.programme.filter(
    (item) => item.phase === 'closing',
  );

  const bookletPages = useMemo<ReactNode[]>(
    () => [
      // Page 0: Sovereign Indigo Embossed Cover
      <div
        key="cover"
        className="flex size-full flex-col items-center justify-center bg-[#1B365D] px-[9cqw] text-center text-[#FFFFFF] border-2 border-[#E6B15C]/50"
      >
        <svg
          aria-hidden="true"
          className="w-[18cqw] text-[#E6B15C]"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="butt"
          strokeLinejoin="miter"
          viewBox="0 0 48 48"
        >
          <rect x="6" y="6" width="36" height="36" />
          <rect x="14" y="14" width="20" height="20" />
          <line x1="24" y1="6" x2="24" y2="42" />
          <line x1="6" y1="24" x2="42" y2="24" />
        </svg>
        <p className="mt-[6cqw] text-[3.1cqw] font-bold uppercase tracking-[0.16em] text-[#E6B15C]">
          Official Programme Booklet
        </p>
        <p className="mt-[2.5cqw] font-serif text-[7.4cqw] font-bold leading-[1.02] tracking-tight text-[#FFFFFF]">
          Nupi Lan 2026
        </p>
        <p className="mt-[2cqw] text-[3.4cqw] font-medium text-[#FFFFFF]/90">
          {EVENT_CONFIG.title}
        </p>
        <div className="my-[4.5cqw] h-[1px] w-[18cqw] bg-[#E6B15C]" />
        <p className="text-[3.1cqw] font-semibold uppercase tracking-[0.08em] text-[#FFFFFF]/85 tabular-nums">
          12 December 2026 · 10:00 AM IST
        </p>
        <p className="mt-[1cqw] text-[2.9cqw] text-[#FFFFFF]/75">
          {EVENT_CONFIG.venue.name}
        </p>
        <p className="mt-auto pb-[5cqw] text-[2.9cqw] font-semibold uppercase tracking-[0.12em] text-[#E6B15C]">
          Turn corner to open
        </p>
      </div>,

      // Page 1: Foreword, Venue & Organisers
      <div
        key="foreword"
        className="flex size-full flex-col px-[8cqw] pt-[8cqw] pb-[6cqw]"
      >
        <p className="text-[3cqw] font-bold uppercase tracking-[0.12em] text-[#1B365D]">
          Foreword &amp; Logistics
        </p>
        <p className="mt-[1.2cqw] font-serif text-[5.8cqw] font-bold leading-tight text-[#141413]">
          Order of the day
        </p>
        <div className="mt-[2.8cqw] h-[2px] w-[12cqw] bg-[#1B365D]" />
        <p className="mt-[4cqw] text-[3.5cqw] leading-relaxed text-[#4D5156]">
          Commemorating 87 years since the Second Nupi Lan (1939–2026). Morning tribute and keynote assembly begin at 10:00 AM IST, followed by community athletics and closing honours.
        </p>
        <dl className="mt-[5cqw] grid grid-cols-[20cqw_minmax(0,1fr)] gap-x-[3cqw] gap-y-[2.6cqw] border-y border-[#D2CEC4] py-[3.6cqw] text-[3.2cqw]">
          <dt className="font-bold uppercase tracking-[0.06em] text-[#1B365D]">
            Date
          </dt>
          <dd className="font-medium text-[#141413] tabular-nums">
            Saturday, 12 Dec 2026
          </dd>
          <dt className="font-bold uppercase tracking-[0.06em] text-[#1B365D]">
            Venue
          </dt>
          <dd className="font-medium text-[#141413]">
            Polo Ground, Delhi University ({EVENT_CONFIG.venue.plusCode})
          </dd>
          <dt className="font-bold uppercase tracking-[0.06em] text-[#1B365D]">
            Organiser
          </dt>
          <dd className="font-medium text-[#141413]">
            {EVENT_CONFIG.organiser.shortName}
          </dd>
          <dt className="font-bold uppercase tracking-[0.06em] text-[#1B365D]">
            Partners
          </dt>
          <dd className="font-medium text-[#141413]">
            DMCC, MSAD &amp; Meitei Heritage
          </dd>
        </dl>
        <p className="mt-auto pt-[2cqw] text-center text-[3cqw] font-semibold text-[#4D5156] tabular-nums">
          2
        </p>
      </div>,

      // Page 2: Phase 01 Ceremony
      <BookletPhasePage
        key="phase-ceremony"
        pageNumber={3}
        phaseLabel="Phase 01 · Morning"
        title="Remembrance & Ceremony"
        items={ceremonyItems}
      />,

      // Page 3: Phase 02 Sports
      <BookletPhasePage
        key="phase-sports"
        pageNumber={4}
        phaseLabel="Phase 02 · Athletics"
        title="Sports & Participation"
        items={sportsItems}
      />,

      // Page 4: Phase 03 Closing
      <BookletPhasePage
        key="phase-closing"
        pageNumber={5}
        phaseLabel="Phase 03 · Afternoon"
        title="Recognition & Closing"
        items={closingItems}
        footerNote="Refreshments partly sponsored by Wari. End time is not fixed; Vote of Thanks begins at 03:00 PM IST."
      />,

      // Page 5: Closing Sovereign Indigo Back Cover
      <div
        key="back-cover"
        className="flex size-full flex-col items-center justify-center bg-[#1B365D] px-[9cqw] text-center text-[#FFFFFF] border-2 border-[#E6B15C]/50"
      >
        <p className="text-[3cqw] font-bold uppercase tracking-[0.14em] text-[#E6B15C]">
          87th Observation · Delhi
        </p>
        <p className="mt-[3cqw] font-serif text-[6.4cqw] font-bold leading-tight text-[#FFFFFF]">
          Remember. Honour. Continue.
        </p>
        <div className="my-[4.5cqw] h-[1px] w-[16cqw] bg-[#E6B15C]" />
        <p className="text-[3.2cqw] leading-relaxed text-[#FFFFFF]/85">
          {EVENT_CONFIG.organiser.fullName}
          <br />
          {EVENT_CONFIG.venue.name} · {EVENT_CONFIG.venue.plusCode}
        </p>
      </div>,
    ],
    [ceremonyItems, sportsItems, closingItems],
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
            <p className="text-xs sm:text-sm font-semibold tracking-[0.12em] uppercase text-[var(--white)]/85">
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
                <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[var(--chart-1)]">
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
                <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[var(--chart-1)]">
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
                <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[var(--chart-1)]">
                  Archival programme record
                </p>
                <p className="text-sm text-[var(--white)]">
                  Observation held on {EVENT_CONFIG.displayDate} (IST).
                </p>
              </div>
            )}

            <div className="print-hidden pt-2 border-t border-[var(--white)]/20 flex flex-wrap items-center justify-between gap-3">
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

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Interactive PageFlip Commemorative Programme Booklet */}
          <BlurFade
            offset={8}
            duration={0.32}
            className="print-hidden lg:col-span-7 flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--white)]/20 pb-3">
              <div className="flex flex-col gap-0.5">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--chart-1)]">
                  Interactive Programme Booklet
                </p>
                <p className="text-sm text-[var(--white)]/85">
                  Drag, click a corner, or choose a section below to turn pages.
                </p>
              </div>
              <div
                role="group"
                aria-label="Jump to programme booklet spread"
                className="flex flex-wrap gap-2"
              >
                {BOOKLET_TABS.map((tab) => {
                  const isActive = (tab.matchPages as readonly number[]).includes(
                    activeFirstPage,
                  );
                  return (
                    <button
                      key={tab.pageIndex}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => jumpToPage(tab.pageIndex)}
                      className={`min-h-[44px] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] border transition-colors duration-150 cursor-pointer ${
                        isActive
                          ? 'border-[var(--white)] bg-[var(--white)] text-[var(--wine-band)]'
                          : 'border-[var(--white)]/35 bg-[var(--wine-deep)] text-[var(--white)] hover:border-[var(--white)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-[var(--white)]/20 bg-[var(--wine-deep)]/65 px-3 py-6 sm:px-6 sm:py-8 flex justify-center">
              <PageFlip
                pages={bookletPages}
                requestedPage={requestedPage}
                onPageChange={setActiveFirstPage}
              />
            </div>
          </BlurFade>

          {/* Complete Chronological Order of Events (always rendered for SSR, screen readers & print) */}
          <div
            data-testid="programme-list"
            className="lg:col-span-5 flex flex-col gap-5"
          >
            <PhaseBlock
              phaseNumber="Phase 01"
              phaseTitle="Remembrance & Ceremony"
              items={ceremonyItems}
              onInspectBooklet={() => jumpToPage(2)}
            />

            <PhaseBlock
              phaseNumber="Phase 02"
              phaseTitle="Sports & Participation"
              items={sportsItems}
              onInspectBooklet={() => jumpToPage(3)}
              footerSlot={
                <a
                  href="#participate"
                  onClick={() => onSelectCompetitionMode?.()}
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[var(--white)] underline underline-offset-4 hover:text-[var(--chart-1)]"
                >
                  <span>Check competition eligibility &amp; registration</span>
                  <ArrowRightIcon size={16} className="shrink-0" />
                </a>
              }
            />

            <PhaseBlock
              phaseNumber="Phase 03"
              phaseTitle="Recognition & Closing"
              items={closingItems}
              onInspectBooklet={() => jumpToPage(4)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
