import type { ProgrammeItem } from '../config/event';

export type EventLifecycle = 'upcoming' | 'event-day' | 'past';

export interface ScheduledIndicator {
  readonly currentSlotTimeIST: string | null;
  readonly currentLabels: readonly string[];
  readonly nextSlotTimeIST: string | null;
  readonly nextLabels: readonly string[];
}

const IST_OFFSET_MINUTES = 330; // UTC+05:30

function toISTDateParts(now: Date): { dateStr: string; minutesSinceMidnight: number } {
  const istMillis = now.getTime() + IST_OFFSET_MINUTES * 60_000;
  const istDate = new Date(istMillis);
  const year = istDate.getUTCFullYear();
  const month = String(istDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(istDate.getUTCDate()).padStart(2, '0');
  const minutesSinceMidnight = istDate.getUTCHours() * 60 + istDate.getUTCMinutes();
  return {
    dateStr: `${year}-${month}-${day}`,
    minutesSinceMidnight,
  };
}

function parseTimeToMinutes(timeIST: string): number {
  const [hoursStr, minutesStr] = timeIST.split(':');
  const hours = Number.parseInt(hoursStr ?? '0', 10);
  const minutes = Number.parseInt(minutesStr ?? '0', 10);
  return hours * 60 + minutes;
}

/**
 * Computes event lifecycle strictly in Asia/Kolkata (IST) from the configured event date.
 */
export function getEventLifecycle(eventDateISO: string, now: Date = new Date()): EventLifecycle {
  const { dateStr } = toISTDateParts(now);
  if (dateStr < eventDateISO) return 'upcoming';
  if (dateStr > eventDateISO) return 'past';
  return 'event-day';
}

/**
 * Computes a schedule-only on-day indicator ("Scheduled now / Next on the programme").
 * Returns null when not on the configured event day. Never implies verified live progress.
 */
export function getScheduledProgrammeIndicator(
  eventDateISO: string,
  programme: readonly ProgrammeItem[],
  now: Date = new Date(),
): ScheduledIndicator | null {
  if (getEventLifecycle(eventDateISO, now) !== 'event-day') {
    return null;
  }

  const { minutesSinceMidnight } = toISTDateParts(now);
  const groupedSlots: { timeIST: string; minutes: number; labels: string[] }[] = [];

  for (const item of programme) {
    const existing = groupedSlots.find((slot) => slot.timeIST === item.timeIST);
    if (existing) {
      existing.labels.push(item.label);
    } else {
      groupedSlots.push({
        timeIST: item.timeIST,
        minutes: parseTimeToMinutes(item.timeIST),
        labels: [item.label],
      });
    }
  }

  let currentSlot: (typeof groupedSlots)[number] | null = null;
  let nextSlot: (typeof groupedSlots)[number] | null = null;

  for (let i = 0; i < groupedSlots.length; i++) {
    const slot = groupedSlots[i];
    if (minutesSinceMidnight >= slot.minutes) {
      currentSlot = slot;
      nextSlot = groupedSlots[i + 1] ?? null;
    } else if (!nextSlot && !currentSlot) {
      nextSlot = slot;
      break;
    }
  }

  return {
    currentSlotTimeIST: currentSlot?.timeIST ?? null,
    currentLabels: currentSlot?.labels ?? [],
    nextSlotTimeIST: nextSlot?.timeIST ?? null,
    nextLabels: nextSlot?.labels ?? [],
  };
}
