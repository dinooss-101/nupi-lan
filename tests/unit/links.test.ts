import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EVENT_CONFIG } from '../../src/config/event';
import {
  buildCalendarIcs,
  buildShareMessage,
  buildWhatsAppShareUrl,
  getApprovedFallbackFormUrl,
  getApprovedMapsDirectionsUrl,
  getApprovedWhatsAppContactUrl,
  isSafeHttpsUrl,
} from '../../src/lib/links';

describe('Link, Calendar (.ics), and Share helpers', () => {
  it('allows confirmed Maps URL, blocks unsafe/unapproved URLs, and withholds unapproved WhatsApp contacts', () => {
    assert.equal(
      getApprovedMapsDirectionsUrl(EVENT_CONFIG),
      'https://maps.app.goo.gl/jMRM7NmNkiN83x5H9',
    );
    assert.equal(getApprovedWhatsAppContactUrl(EVENT_CONFIG), null);

    const unconfirmed = {
      ...EVENT_CONFIG,
      venue: {
        ...EVENT_CONFIG.venue,
        confirmed: false,
      },
    };
    assert.equal(getApprovedMapsDirectionsUrl(unconfirmed), null);

    const unapprovedEvilPin = {
      ...EVENT_CONFIG,
      venue: {
        ...EVENT_CONFIG.venue,
        confirmed: true,
        mapsUrl: 'javascript:alert(1)',
      },
    };
    assert.equal(getApprovedMapsDirectionsUrl(unapprovedEvilPin), null);
    assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  });

  it('generates valid IST RFC 5545 calendar file with confirmed GEO and omitting unconfirmed DTEND', () => {
    const ics = buildCalendarIcs(EVENT_CONFIG);
    assert.ok(ics.includes('TZID:Asia/Kolkata'));
    assert.ok(ics.includes('DTSTART;TZID=Asia/Kolkata:20261212T100000'));
    assert.ok(ics.includes('GEO:28.694249;77.1999983'));
    assert.ok(ics.includes('URL:https://maps.app.goo.gl/jMRM7NmNkiN83x5H9'));
    assert.equal(ics.includes('DTEND'), false);
    assert.ok(ics.includes('4th Delhi Nupi Lan Observation'));
  });

  it('builds safe share payload and WhatsApp URL with #programme anchor and zero PII', () => {
    const payload = buildShareMessage(EVENT_CONFIG, 'https://nupilan.example.org/#visit');
    assert.equal(payload.url, 'https://nupilan.example.org/#programme');
    const waUrl = buildWhatsAppShareUrl(payload.text);
    assert.ok(waUrl.startsWith('https://wa.me/?text='));
    assert.ok(waUrl.includes('10%3A00%20AM%20IST'));
  });

  it('allows approved Google Form fallback URL only when open in google-form mode', () => {
    assert.equal(getApprovedFallbackFormUrl(EVENT_CONFIG), null);

    assert.equal(
      getApprovedFallbackFormUrl({
        ...EVENT_CONFIG,
        registration: {
          ...EVENT_CONFIG.registration,
          open: true,
          mode: 'native',
          fallbackFormUrl: 'https://docs.google.com/forms/d/e/example/viewform',
        },
      }),
      null,
    );

    assert.equal(
      getApprovedFallbackFormUrl({
        ...EVENT_CONFIG,
        registration: {
          ...EVENT_CONFIG.registration,
          open: true,
          mode: 'google-form',
          fallbackFormUrl: 'https://evil.example/forms/123',
        },
      }),
      null,
    );

    assert.equal(
      getApprovedFallbackFormUrl({
        ...EVENT_CONFIG,
        registration: {
          ...EVENT_CONFIG.registration,
          open: true,
          mode: 'google-form',
          fallbackFormUrl: 'https://docs.google.com/forms/d/e/example/viewform',
        },
      }),
      'https://docs.google.com/forms/d/e/example/viewform',
    );

    assert.equal(
      getApprovedFallbackFormUrl({
        ...EVENT_CONFIG,
        registration: {
          ...EVENT_CONFIG.registration,
          open: true,
          mode: 'google-form',
          fallbackFormUrl: 'https://forms.gle/ExampleFormId',
        },
      }),
      'https://forms.gle/ExampleFormId',
    );
  });
});
