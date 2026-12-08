import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { describe, it } from 'node:test';
import { POST as apiRegisterPost } from '../../api/register';
import { EVENT_CONFIG } from '../../src/config/event';
import { register } from '../../server/registration/handler';
import {
  GoogleSheetsRegistrationStore,
  buildCanonicalRow,
  type CanonicalRegistrationRow,
} from '../../server/registration/store';
import { fetchApprovedGoogleDoc } from '../../server/google/docs';

const { privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
});
const TEST_PEM = privateKey
  .export({ type: 'pkcs8', format: 'pem' })
  .toString();

const OPEN_CONFIG = {
  ...EVENT_CONFIG,
  registration: {
    ...EVENT_CONFIG.registration,
    open: true,
    mode: 'native' as const,
    privacyApproved: true,
    consentVersion: 'v1',
  },
};

function makeAttendanceReq(body: Record<string, unknown>): Request {
  return new Request('https://nupilan.example/api/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('GoogleSheetsRegistrationStore, Docs fetch & api/register hardening', () => {
  it('detects 200 retry and 409 payload mismatch against Sheets rows and maps 429/500/403 append outcomes', async () => {
    const origFetch = globalThis.fetch;
    const savedRows: CanonicalRegistrationRow[] = [];

    globalThis.fetch = (async (input: string | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('https://oauth2.googleapis.com/token')) {
        return new Response(
          JSON.stringify({ access_token: 'mock-access-token', expires_in: 3600 }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      if (url.includes(':append')) {
        const parsed = JSON.parse(String(init?.body ?? '{}')) as {
          values: CanonicalRegistrationRow[];
        };
        if (parsed.values[0]?.[5] === 'Rate Limit Trigger') {
          return new Response('rate limited', { status: 429 });
        }
        if (parsed.values[0]?.[5] === 'Permission Error Trigger') {
          return new Response('forbidden', { status: 403 });
        }
        savedRows.push(parsed.values[0]);
        return new Response(JSON.stringify({ updates: { updatedRows: 1 } }), {
          status: 200,
        });
      }
      if (url.includes('/values/Registrations!B2%3AB')) {
        return new Response(
          JSON.stringify({ values: savedRows.map((r) => [r[1]]) }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      const rowMatch = url.match(/\/values\/Registrations!A(\d+)%3AM\1$/);
      if (rowMatch) {
        const rowNum = Number.parseInt(rowMatch[1], 10);
        const found = savedRows[rowNum - 2];
        return new Response(
          JSON.stringify({ values: found ? [Array.from(found)] : [] }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      throw new Error(`Unexpected fetch URL: ${url}`);
    }) as typeof fetch;

    try {
      const store = new GoogleSheetsRegistrationStore({
        spreadsheetId: 'test-sheet-id',
        clientEmail: 'writer@test.iam.gserviceaccount.com',
        privateKeyPem: TEST_PEM,
      });

      const basePayload = {
        submissionId: '33333333-3333-4333-8333-333333333333',
        mode: 'attendance',
        fullName: 'Mock Participant',
        phone: '+919000000005',
        guestCount: 2,
        consent: true,
        website: '',
      };

      const deps = {
        store,
        config: OPEN_CONFIG,
        env: { registrationOpen: true, registrationMode: 'native' as const },
      };

      // 201 created
      const res201 = await register(makeAttendanceReq(basePayload), deps);
      assert.equal(res201.status, 201);
      const body201 = (await res201.json()) as { registrationId: string };
      assert.equal(savedRows.length, 1);

      // 200 idempotent retry against Sheets columns A:M
      const res200 = await register(makeAttendanceReq(basePayload), deps);
      assert.equal(res200.status, 200);
      assert.equal(
        ((await res200.json()) as { registrationId: string }).registrationId,
        body201.registrationId,
      );

      // 409 conflict caught cleanly against GoogleSheetsRegistrationStore!
      const res409 = await register(
        makeAttendanceReq({ ...basePayload, phone: '+919000000006' }),
        deps,
      );
      assert.equal(res409.status, 409);

      // 429 append -> 202 ambiguous
      const res202 = await register(
        makeAttendanceReq({
          ...basePayload,
          submissionId: '44444444-4444-4444-8444-444444444444',
          fullName: 'Rate Limit Trigger',
        }),
        deps,
      );
      assert.equal(res202.status, 202);

      // 403 append -> 503 unavailable
      const res503 = await register(
        makeAttendanceReq({
          ...basePayload,
          submissionId: '55555555-5555-4555-8555-555555555555',
          fullName: 'Permission Error Trigger',
        }),
        deps,
      );
      assert.equal(res503.status, 503);

      // Verify formula-leading sanitization in buildCanonicalRow directly
      const sanitizedRow = buildCanonicalRow({
        registrationId: 'id-1',
        createdAtUtc: '2026-12-08T00:00:00.000Z',
        eventId: 'delhi-nupi-lan-2026',
        payload: {
          submissionId: '66666666-6666-4666-8666-666666666666',
          mode: 'attendance',
          fullName: '=IMPORTXML("http://evil")',
          phone: '+919000000005',
          guestCount: 1,
          consent: true,
          website: '',
        },
        normalizedPhone: '+919000000005',
        eligibilityState: 'not_required',
        consentVersion: 'v1',
      });
      assert.equal(sanitizedRow[5], "'=IMPORTXML(\"http://evil\")");
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it('api/register early 503 includes security headers and fetchApprovedGoogleDoc surfaces Docs API error', async () => {
    const prevSheetId = process.env.GOOGLE_SHEETS_ID;
    delete process.env.GOOGLE_SHEETS_ID;
    try {
      const early503 = await apiRegisterPost(makeAttendanceReq({}));
      assert.equal(early503.status, 503);
      assert.equal(early503.headers.get('cache-control'), 'no-store');
      assert.equal(early503.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(
        early503.headers.get('referrer-policy'),
        'strict-origin-when-cross-origin',
      );
    } finally {
      if (prevSheetId !== undefined) process.env.GOOGLE_SHEETS_ID = prevSheetId;
    }

    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (input: string | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.startsWith('https://oauth2.googleapis.com/token')) {
        return new Response(
          JSON.stringify({ access_token: 'mock-docs-token', expires_in: 3600 }),
          { status: 200 },
        );
      }
      return new Response('forbidden', { status: 403 });
    }) as typeof fetch;

    try {
      await assert.rejects(
        () =>
          fetchApprovedGoogleDoc({
            documentId: 'doc-123',
            clientEmail: 'reader@test.iam.gserviceaccount.com',
            privateKeyPem: TEST_PEM,
          }),
        /status 403/,
      );
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
