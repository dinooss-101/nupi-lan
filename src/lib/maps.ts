export const GMP_ATTRIBUTION_ID = 'gmp_git_agentskills_v1';

export type VenueTravelMode = 'transit' | 'driving' | 'walking' | 'bicycling';
export type VenueEmbedMapType = 'roadmap' | 'satellite';

export const VENUE_TRAVEL_MODES: readonly {
  readonly id: VenueTravelMode;
  readonly label: string;
}[] = [
  { id: 'transit', label: 'Public Transit / Metro' },
  { id: 'driving', label: 'Driving' },
  { id: 'walking', label: 'Walking' },
  { id: 'bicycling', label: 'Cycling' },
];

export function formatVenueCoordinates(lat: number, lng: number): string {
  const latHemisphere = lat >= 0 ? 'N' : 'S';
  const lngHemisphere = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(6)}° ${latHemisphere}, ${Math.abs(lng).toFixed(6)}° ${lngHemisphere}`;
}

/**
 * Constructs a zero-cost cross-platform Google Maps Directions URL (`api=1`).
 * Never requires an API key or billing account.
 */
export function buildGoogleMapsDirectionsUrl(params: {
  readonly destinationLat: number;
  readonly destinationLng: number;
  readonly origin?: string;
  readonly travelMode?: VenueTravelMode;
}): string {
  const query = new URLSearchParams({
    api: '1',
    destination: `${params.destinationLat},${params.destinationLng}`,
  });

  const cleanOrigin = params.origin?.trim().slice(0, 140);
  if (cleanOrigin) {
    query.set('origin', cleanOrigin);
  }
  if (params.travelMode) {
    query.set('travelmode', params.travelMode);
  }

  return `https://www.google.com/maps/dir/?${query.toString()}`;
}

/**
 * Builds a Maps Embed API v1 `place` URL ($0 unlimited usage) with mandatory attribution.
 * Returns null unless an API key is configured.
 */
export function buildMapsEmbedPlaceUrl(params: {
  readonly apiKey: string | undefined;
  readonly query: string;
  readonly lat: number;
  readonly lng: number;
  readonly zoom?: number;
  readonly maptype?: VenueEmbedMapType;
}): string | null {
  const cleanKey = params.apiKey?.trim();
  if (!cleanKey) return null;

  const query = new URLSearchParams({
    key: cleanKey,
    q: params.query.trim(),
    center: `${params.lat},${params.lng}`,
    zoom: String(params.zoom ?? 16),
    maptype: params.maptype ?? 'roadmap',
    language: 'en',
    region: 'IN',
    solution_id: GMP_ATTRIBUTION_ID,
  });

  return `https://www.google.com/maps/embed/v1/place?${query.toString()}`;
}

/**
 * Builds a Maps Embed API v1 `directions` URL ($0 unlimited usage) with mandatory attribution.
 * Returns null when no API key is configured or origin is empty.
 */
export function buildMapsEmbedDirectionsUrl(params: {
  readonly apiKey: string | undefined;
  readonly origin: string;
  readonly destination: string;
  readonly mode?: VenueTravelMode;
  readonly maptype?: VenueEmbedMapType;
}): string | null {
  const cleanKey = params.apiKey?.trim();
  const cleanOrigin = params.origin.trim().slice(0, 140);
  if (!cleanKey || !cleanOrigin) return null;

  const query = new URLSearchParams({
    key: cleanKey,
    origin: cleanOrigin,
    destination: params.destination.trim(),
    mode: params.mode ?? 'transit',
    units: 'metric',
    maptype: params.maptype ?? 'roadmap',
    language: 'en',
    region: 'IN',
    solution_id: GMP_ATTRIBUTION_ID,
  });

  return `https://www.google.com/maps/embed/v1/directions?${query.toString()}`;
}
