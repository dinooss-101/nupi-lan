import { useState } from 'react';
import { EVENT_CONFIG } from '../../config/event';
import {
  copyTextSafely,
  getApprovedMapsDirectionsUrl,
} from '../../lib/links';
import {
  VENUE_TRAVEL_MODES,
  buildGoogleMapsDirectionsUrl,
  buildMapsEmbedDirectionsUrl,
  buildMapsEmbedPlaceUrl,
  formatVenueCoordinates,
  type VenueEmbedMapType,
  type VenueTravelMode,
} from '../../lib/maps';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { ArrowRightIcon, LocationMarkerAngularIcon } from '../ui/icons';

function getMapsEmbedApiKey(): string | undefined {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  }
  return undefined;
}

export function VenueMapPanel() {
  const { venue } = EVENT_CONFIG;
  const apiKey = getMapsEmbedApiKey();
  const [origin, setOrigin] = useState('');
  const [travelMode, setTravelMode] = useState<VenueTravelMode>('transit');
  const [embedView, setEmbedView] = useState<'place' | 'directions'>('place');
  const [mapType, setMapType] = useState<VenueEmbedMapType>('roadmap');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const formattedCoords = formatVenueCoordinates(
    venue.coordinates.lat,
    venue.coordinates.lng,
  );
  const destinationQuery = `${venue.name}, ${venue.address}`;

  const universalDirectionsUrl = buildGoogleMapsDirectionsUrl({
    destinationLat: venue.coordinates.lat,
    destinationLng: venue.coordinates.lng,
    origin,
    travelMode,
  });
  const approvedPinUrl = getApprovedMapsDirectionsUrl(EVENT_CONFIG);

  const canPreviewDirectionsEmbed = Boolean(apiKey && origin.trim().length > 0);
  const embedSrc =
    embedView === 'directions' && canPreviewDirectionsEmbed
      ? buildMapsEmbedDirectionsUrl({
          apiKey,
          origin,
          destination: `${venue.coordinates.lat},${venue.coordinates.lng}`,
          mode: travelMode,
          maptype: mapType,
        })
      : buildMapsEmbedPlaceUrl({
          apiKey,
          query: destinationQuery,
          lat: venue.coordinates.lat,
          lng: venue.coordinates.lng,
          zoom: 16,
          maptype: mapType,
        });

  const handleCopyText = async (label: string, value: string) => {
    const copied = await copyTextSafely(value);
    setCopyFeedback(
      copied
        ? `${label} copied: ${value}`
        : `Clipboard unavailable here. Copy manually: ${value}`,
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_13rem]">
        <div className="flex flex-col gap-2">
          <Label htmlFor="venue-route-origin">
            Starting point (optional)
          </Label>
          <Input
            id="venue-route-origin"
            type="text"
            placeholder="e.g. GTB Nagar, Connaught Place, or Metro station"
            value={origin}
            onChange={(event) => {
              const nextValue = event.target.value;
              setOrigin(nextValue);
              if (embedView === 'directions' && !nextValue.trim()) {
                setEmbedView('place');
              }
            }}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="venue-travel-mode">Travel mode</Label>
          <select
            id="venue-travel-mode"
            value={travelMode}
            onChange={(event) =>
              setTravelMode(event.target.value as VenueTravelMode)
            }
            className="flex min-h-[48px] w-full border border-[var(--control-border)] bg-[var(--paper)] px-3.5 py-2.5 text-base text-[var(--ink)]"
          >
            {VENUE_TRAVEL_MODES.map((modeOption) => (
              <option key={modeOption.id} value={modeOption.id}>
                {modeOption.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {embedSrc ? (
        <div className="flex flex-col gap-3">
          <div className="print-hidden flex flex-wrap items-center justify-between gap-2 border-y border-[var(--stone)] py-2.5">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="compact"
                variant={embedView === 'place' ? 'default' : 'outline'}
                onClick={() => setEmbedView('place')}
              >
                Venue pin
              </Button>
              <Button
                type="button"
                size="compact"
                variant={embedView === 'directions' ? 'default' : 'outline'}
                disabled={!origin.trim()}
                onClick={() => setEmbedView('directions')}
              >
                Route preview
              </Button>
            </div>
            <Button
              type="button"
              size="compact"
              variant="ghost"
              onClick={() =>
                setMapType((prev) =>
                  prev === 'roadmap' ? 'satellite' : 'roadmap',
                )
              }
            >
              {mapType === 'roadmap' ? 'Satellite view' : 'Street map'}
            </Button>
          </div>

          <div className="border border-[var(--stone)] bg-[var(--paper-subtle)]">
            <iframe
              title={`Interactive Google Map of ${venue.name}`}
              width={600}
              height={360}
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              style={{ border: 0 }}
              src={embedSrc}
              className="block w-full min-h-[300px] sm:min-h-[360px]"
            />
          </div>
        </div>
      ) : (
        <div className="border-y border-[var(--stone)] py-4 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <LocationMarkerAngularIcon
                size={18}
                className="mt-0.5 shrink-0 text-[var(--wine)]"
              />
              <div className="min-w-0">
                <p className="font-sans text-sm font-semibold text-[var(--ink)]">
                  {venue.name}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                  {venue.address}
                </p>
              </div>
            </div>
            <Badge variant="outlineWine">Plus Code {venue.plusCode}</Badge>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t border-[var(--stone)] pt-3 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--muted-foreground)]">
                GPS Coordinates
              </dt>
              <dd className="mt-0.5 font-mono text-xs text-[var(--ink)] tabular-nums">
                {formattedCoords}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[var(--muted-foreground)]">
                Locality &amp; Pin
              </dt>
              <dd className="mt-0.5 text-xs text-[var(--ink)]">
                Kingsway Camp, GTB Nagar, Delhi 110009
              </dd>
            </div>
          </dl>

          <div className="print-hidden flex flex-wrap gap-2">
            <Button
              type="button"
              size="compact"
              variant="outline"
              onClick={() => void handleCopyText('Plus Code', venue.plusCode)}
            >
              Copy Plus Code
            </Button>
            <Button
              type="button"
              size="compact"
              variant="outline"
              onClick={() =>
                void handleCopyText(
                  'Coordinates',
                  `${venue.coordinates.lat}, ${venue.coordinates.lng}`,
                )
              }
            >
              Copy GPS coordinates
            </Button>
          </div>
          {copyFeedback && (
            <p role="status" className="text-xs font-medium text-[var(--wine)]">
              {copyFeedback}
            </p>
          )}
        </div>
      )}

      <div className="print-hidden flex flex-wrap gap-3">
        <Button asChild className="w-full sm:w-auto">
          <a
            href={universalDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Open Google Maps directions</span>
            <ArrowRightIcon size={15} data-icon="inline-end" />
          </a>
        </Button>

        {approvedPinUrl && (
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <a
              href={approvedPinUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>View venue pin</span>
            </a>
          </Button>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-[var(--muted-foreground)]">
        Map links and route previews open via{' '}
        <a
          href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_git_agentskills_v1"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-[var(--ink)]"
        >
          Google Maps Terms of Service
        </a>
        . Coordinates {venue.coordinates.lat}, {venue.coordinates.lng} are derived directly from the committee venue pin.
      </p>
    </div>
  );
}
