import type { EventConfig } from '../config/event';

const ALLOWED_MAPS_HOSTS = new Set([
  'www.google.com',
  'google.com',
  'maps.google.com',
  'maps.app.goo.gl',
]);

const ALLOWED_GOOGLE_FORM_HOSTS = new Set([
  'docs.google.com',
  'forms.gle',
]);

export function isSafeHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function copyTextSafely(value: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns the committee-approved Google Maps directions URL, or null until confirmed.
 */
export function getApprovedMapsDirectionsUrl(config: EventConfig): string | null {
  if (!config.venue.confirmed || !config.venue.mapsUrl) {
    return null;
  }
  try {
    const parsed = new URL(config.venue.mapsUrl);
    if (
      parsed.protocol === 'https:' &&
      ALLOWED_MAPS_HOSTS.has(parsed.hostname.toLowerCase())
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Returns the committee-approved external Google Form fallback URL, or null unless
 * registration is open in google-form mode with a validated Google Forms HTTPS URL.
 */
export function getApprovedFallbackFormUrl(config: EventConfig): string | null {
  if (
    !config.registration.open ||
    config.registration.mode !== 'google-form' ||
    !config.registration.fallbackFormUrl
  ) {
    return null;
  }
  try {
    const parsed = new URL(config.registration.fallbackFormUrl);
    if (
      parsed.protocol === 'https:' &&
      ALLOWED_GOOGLE_FORM_HOSTS.has(parsed.hostname.toLowerCase())
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Returns a committee-approved WhatsApp organizer link, or null until verified.
 */
export function getApprovedWhatsAppContactUrl(
  config: EventConfig,
  prefillText?: string,
): string | null {
  if (!config.contacts.approved || !config.contacts.whatsappNumber) {
    return null;
  }
  const digits = config.contacts.whatsappNumber.replace(/\D/g, '');
  if (!digits) return null;
  const query = prefillText ? `?text=${encodeURIComponent(prefillText)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function buildShareMessage(config: EventConfig, pageUrl?: string): {
  readonly title: string;
  readonly text: string;
  readonly url: string | null;
} {
  let cleanUrl: string | null = null;
  if (pageUrl) {
    try {
      const parsed = new URL(pageUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        parsed.hash = 'programme';
        cleanUrl = parsed.toString();
      }
    } catch {
      cleanUrl = null;
    }
  }

  const lines = [
    `${config.title} (${config.displayDate}, 10:00 AM IST)`,
    `${config.venue.name}, ${config.venue.address}${config.venue.confirmed ? '' : ' (venue pin pending)'}`,
    config.tagline,
    ...(cleanUrl ? [cleanUrl] : []),
  ];

  return {
    title: config.title,
    text: lines.join('\n'),
    url: cleanUrl,
  };
}

export function buildWhatsAppShareUrl(shareText: string): string {
  return `https://wa.me/?text=${encodeURIComponent(shareText)}`;
}

function escapeIcsText(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\r\n', '\\n')
    .replaceAll('\n', '\\n');
}

function formatIcsLocalDateTimeIST(isoStartAt: string): string {
  // Expected ISO with offset like 2026-12-12T10:00:00+05:30
  const datePart = isoStartAt.slice(0, 10).replaceAll('-', '');
  const timePart = isoStartAt.slice(11, 19).replaceAll(':', '');
  return `${datePart}T${timePart}`;
}

/**
 * Generates an RFC 5545 calendar file in Asia/Kolkata (IST).
 * Explicitly omits DTEND when endAt is null per CTO Directive §4 & §11.
 */
export function buildCalendarIcs(config: EventConfig, siteUrl?: string): string {
  const dtStartLocal = formatIcsLocalDateTimeIST(config.startAt);
  const locationText = config.venue.confirmed
    ? `${config.venue.name}, ${config.venue.address}`
    : `${config.venue.name}, ${config.venue.address} (Entrance gate pending confirmation)`;

  const poweredByNames = config.poweredBy.map((partner) => partner.shortName).join(', ');
  const descriptionText =
    `10:00 AM IST start (Vote of Thanks begins 03:00 PM IST). ` +
    `Organised by ${config.organiser.fullName}. Powered by ${poweredByNames}.` +
    (config.endAt ? '' : ' End time is not fixed; arrival from 10:00 AM IST.');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NUPI Delhi//Nupi Lan 2026//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${config.eventId}@nupi-delhi.local`,
    `DTSTAMP:${dtStartLocal}Z`,
    `DTSTART;TZID=Asia/Kolkata:${dtStartLocal}`,
    ...(config.endAt
      ? [`DTEND;TZID=Asia/Kolkata:${formatIcsLocalDateTimeIST(config.endAt)}`]
      : []),
    `SUMMARY:${escapeIcsText(config.title)}`,
    `LOCATION:${escapeIcsText(locationText)}`,
    ...(config.venue.confirmed
      ? [`GEO:${config.venue.coordinates.lat};${config.venue.coordinates.lng}`]
      : []),
    `DESCRIPTION:${escapeIcsText(descriptionText)}`,
    ...(config.venue.mapsUrl && isSafeHttpsUrl(config.venue.mapsUrl)
      ? [`URL:${config.venue.mapsUrl}`]
      : siteUrl && isSafeHttpsUrl(siteUrl)
        ? [`URL:${siteUrl}`]
        : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}
