import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EVENT_CONFIG } from '../../src/config/event';
import {
  GMP_ATTRIBUTION_ID,
  buildGoogleMapsDirectionsUrl,
  buildMapsEmbedDirectionsUrl,
  buildMapsEmbedPlaceUrl,
  formatVenueCoordinates,
} from '../../src/lib/maps';

describe('Google Maps URLs & Embed API helpers', () => {
  it('builds universal directions URLs with destination, optional origin, and travelmode', () => {
    const { lat, lng } = EVENT_CONFIG.venue.coordinates;
    const bare = buildGoogleMapsDirectionsUrl({
      destinationLat: lat,
      destinationLng: lng,
      travelMode: 'transit',
    });
    const parsedBare = new URL(bare);
    assert.equal(parsedBare.origin, 'https://www.google.com');
    assert.equal(parsedBare.pathname, '/maps/dir/');
    assert.equal(parsedBare.searchParams.get('api'), '1');
    assert.equal(parsedBare.searchParams.get('destination'), '28.694249,77.1999983');
    assert.equal(parsedBare.searchParams.get('travelmode'), 'transit');
    assert.equal(parsedBare.searchParams.get('origin'), null);

    const withOrigin = buildGoogleMapsDirectionsUrl({
      destinationLat: lat,
      destinationLng: lng,
      origin: 'Vishwavidyalaya Metro Station, Delhi',
      travelMode: 'walking',
    });
    const parsedOrigin = new URL(withOrigin);
    assert.equal(
      parsedOrigin.searchParams.get('origin'),
      'Vishwavidyalaya Metro Station, Delhi',
    );
    assert.equal(parsedOrigin.searchParams.get('travelmode'), 'walking');
  });

  it('builds compliant Maps Embed place & directions URLs with attribution ID and guards missing keys/origins', () => {
    assert.equal(
      buildMapsEmbedPlaceUrl({
        apiKey: '',
        query: 'Polo Ground, Delhi University',
        lat: 28.694249,
        lng: 77.1999983,
      }),
      null,
    );

    const placeUrl = buildMapsEmbedPlaceUrl({
      apiKey: 'test-demo-key',
      query: 'Polo Ground, Delhi University, M5VX+MXX',
      lat: 28.694249,
      lng: 77.1999983,
      maptype: 'satellite',
    });
    assert.ok(placeUrl);
    const parsedPlace = new URL(placeUrl);
    assert.equal(parsedPlace.pathname, '/maps/embed/v1/place');
    assert.equal(parsedPlace.searchParams.get('solution_id'), GMP_ATTRIBUTION_ID);
    assert.equal(parsedPlace.searchParams.get('maptype'), 'satellite');
    assert.ok(placeUrl.includes('%2BMXX'));

    assert.equal(
      buildMapsEmbedDirectionsUrl({
        apiKey: 'test-demo-key',
        origin: '   ',
        destination: '28.694249,77.1999983',
      }),
      null,
    );

    const dirUrl = buildMapsEmbedDirectionsUrl({
      apiKey: 'test-demo-key',
      origin: 'GTB Nagar, Delhi',
      destination: '28.694249,77.1999983',
      mode: 'driving',
    });
    assert.ok(dirUrl);
    const parsedDir = new URL(dirUrl);
    assert.equal(parsedDir.pathname, '/maps/embed/v1/directions');
    assert.equal(parsedDir.searchParams.get('solution_id'), GMP_ATTRIBUTION_ID);
    assert.equal(parsedDir.searchParams.get('mode'), 'driving');
  });

  it('formats venue coordinates readably', () => {
    assert.equal(
      formatVenueCoordinates(28.694249, 77.1999983),
      '28.694249° N, 77.199998° E',
    );
  });
});
