import { useEffect, useState } from 'react';
import { EVENT_CONFIG } from '../config/event';
import { APPROVED_EDITORIAL_COPY } from '../content/approved';
import {
  buildCalendarIcs,
  buildShareMessage,
  buildWhatsAppShareUrl,
  copyTextSafely,
  getApprovedWhatsAppContactUrl,
} from '../lib/links';
import { VenueMapPanel } from '../components/maps/VenueMapPanel';
import { Badge } from '../components/ui/badge';
import { BlurFade } from '../components/ui/blur-fade';
import { Button } from '../components/ui/button';
import { TextAnimate } from '../components/ui/text-animate';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { CalendarSquareIcon } from '../components/ui/icons';

export function Venue() {
  const { venue, contacts } = EVENT_CONFIG;
  const approvedWhatsAppContactUrl = getApprovedWhatsAppContactUrl(EVENT_CONFIG);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [pageUrl, setPageUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    setPageUrl(window.location.href);
  }, []);

  const handleDownloadIcs = () => {
    const icsContent = buildCalendarIcs(EVENT_CONFIG, pageUrl);
    const blob = new Blob([icsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${EVENT_CONFIG.eventId}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const payload = buildShareMessage(EVENT_CONFIG, pageUrl);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: payload.title,
          text: payload.text,
          url: payload.url ?? undefined,
        });
        setShareFeedback('Event link shared.');
        return;
      } catch {
        // Fall through to clipboard/WhatsApp option if dismissed
      }
    }
    if (payload.url) {
      const copied = await copyTextSafely(payload.url);
      setShareFeedback(
        copied
          ? 'Programme link copied to clipboard.'
          : `Clipboard unavailable here. Copy manually: ${payload.url}`,
      );
      return;
    }
    setShareFeedback('Programme URL unavailable until page URL resolves.');
  };

  const whatsappShareUrl = buildWhatsAppShareUrl(
    buildShareMessage(EVENT_CONFIG, pageUrl).text,
  );

  return (
    <section
      id="visit"
      aria-labelledby="visit-heading"
      className="py-16 sm:py-20 lg:py-28"
    >
      <div className="editorial-container" data-motion-reveal>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] uppercase text-[var(--wine)]">
                {APPROVED_EDITORIAL_COPY.venueEyebrow}
              </p>
              <span
                aria-hidden="true"
                data-motion-rule
                className="h-px w-12 bg-[var(--wine)]"
              />
            </div>

            <TextAnimate
              as="h2"
              id="visit-heading"
              className="font-serif text-[clamp(2rem,3.8vw,3.5rem)] font-bold leading-[1.04] text-[var(--wine)]"
            >
              {APPROVED_EDITORIAL_COPY.venueHeading}
            </TextAnimate>

            <p className="max-w-[54ch] text-base sm:text-lg leading-[1.65] text-[var(--ink)]">
              {APPROVED_EDITORIAL_COPY.venueDescription}
            </p>

            <dl className="divide-y divide-[var(--stone)] border-y border-[var(--stone)] pt-1">
              <div className="py-4 grid grid-cols-1 gap-1 sm:grid-cols-[10rem_minmax(0,1fr)]">
                <dt className="text-xs font-semibold tracking-[0.1em] uppercase text-[var(--muted-foreground)] tabular-nums">
                  01 · Venue &amp; Pin
                </dt>
                <dd className="flex flex-col gap-1">
                  <p className="font-sans text-base font-semibold text-[var(--ink)]">
                    {venue.name}
                  </p>
                  <p className="text-sm text-[var(--ink)]">{venue.address}</p>
                  <p className="text-xs font-medium text-[var(--wine)] tabular-nums">
                    {venue.confirmed
                      ? `Confirmed pin · Plus Code ${venue.plusCode} · ${venue.coordinates?.lat.toFixed(6)}, ${venue.coordinates?.lng.toFixed(7)}`
                      : 'Exact entrance gate and directions pin to be confirmed'}
                  </p>
                </dd>
              </div>

              <div className="py-4 grid grid-cols-1 gap-1 sm:grid-cols-[10rem_minmax(0,1fr)]">
                <dt className="text-xs font-semibold tracking-[0.1em] uppercase text-[var(--muted-foreground)] tabular-nums">
                  02 · Date &amp; Start
                </dt>
                <dd className="flex flex-col gap-1">
                  <p className="font-sans text-base font-semibold text-[var(--ink)] tabular-nums">
                    {EVENT_CONFIG.displayDate}
                  </p>
                  <p className="text-sm text-[var(--muted-foreground)] tabular-nums">
                    10:00 AM IST · Vote of Thanks begins 03:00 PM IST
                  </p>
                </dd>
              </div>
            </dl>
          </div>

          <BlurFade delay={0.06} offset={8} className="lg:col-span-6 flex">
            <Card className="w-full justify-between">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[var(--muted-foreground)]">
                  Visitor Logistics
                </p>
                <Badge variant={venue.confirmed ? 'default' : 'outlineWine'}>
                  {venue.confirmed ? 'Confirmed venue pin' : 'Pending final pin'}
                </Badge>
              </div>
              <CardTitle>Directions, map &amp; event sharing</CardTitle>
              <CardDescription>
                Plan your transit, driving, or walking route directly to {venue.name} or save the IST calendar reminder.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-6">
              <VenueMapPanel />

              <Separator />

              {/* Printed flyer phone numbers stay withheld until approved */}
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Organiser contacts
                </p>
                {contacts.approved && contacts.publicNumbers.length > 0 ? (
                  <p className="text-sm leading-relaxed text-[var(--ink)]">
                    {contacts.publicNumbers.join(' · ')}
                    {approvedWhatsAppContactUrl && (
                      <>
                        {' · '}
                        <a
                          href={approvedWhatsAppContactUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[var(--wine)] underline underline-offset-4 hover:text-[var(--ink)]"
                        >
                          WhatsApp enquiry
                        </a>
                      </>
                    )}
                  </p>
                ) : (
                  <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                    Organiser telephone and WhatsApp lines will appear here once phone verification and publication consent are confirmed.
                  </p>
                )}
              </div>

              <Separator />

              <div className="flex items-start gap-3">
                <CalendarSquareIcon
                  size={18}
                  className="mt-0.5 shrink-0 text-[var(--wine)]"
                />
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      Save date (.ics) &amp; share event
                    </p>
                    <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                      Download the IST calendar reminder with the confirmed venue pin (closing end time omitted until confirmed) or share the programme link.
                    </p>
                  </div>
                  <div className="print-hidden flex flex-wrap gap-2.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="compact"
                      onClick={handleDownloadIcs}
                    >
                      Save calendar (.ics)
                    </Button>
                    <Button asChild variant="outline" size="compact">
                      <a
                        href={whatsappShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Share via WhatsApp
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="compact"
                      onClick={() => void handleShare()}
                    >
                      Copy / share link
                    </Button>
                  </div>
                  {shareFeedback && (
                    <p role="status" className="text-xs font-medium text-[var(--wine)]">
                      {shareFeedback}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>

            <CardFooter>
              <a
                href="#programme"
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--wine)] underline underline-offset-4 hover:text-[var(--ink)]"
              >
                Return to the full 11-item IST programme
              </a>
            </CardFooter>
            </Card>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}
