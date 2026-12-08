import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { copyTextSafely } from '../../src/lib/links';
import {
  createSubmissionId,
  submitRegistration,
} from '../../src/lib/registration-client';
import type { RegistrationPayload } from '../../src/lib/validation/registration';

const SAMPLE_PAYLOAD: RegistrationPayload = {
  submissionId: '77777777-7777-4777-8777-777777777777',
  mode: 'attendance',
  fullName: 'Client Test Attendee',
  phone: '+919000000008',
  guestCount: 2,
  consent: true,
  website: '',
};

describe('Registration browser client & safe clipboard helper', () => {
  it('generates valid UUID v4 tokens via createSubmissionId', () => {
    const id = createSubmissionId();
    assert.match(
      id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it('maps 201, 200, 202, 409, 422, 429 Retry-After, 503, and network errors cleanly', async () => {
    const origFetch = globalThis.fetch;
    let mode: '201' | '200' | '202' | '409' | '422' | '429' | '503' | 'throw' = '201';

    globalThis.fetch = (async () => {
      if (mode === 'throw') throw new Error('offline');
      if (mode === '201') {
        return new Response(
          JSON.stringify({ status: 'received', registrationId: 'reg-1' }),
          { status: 201 },
        );
      }
      if (mode === '200') {
        return new Response(
          JSON.stringify({ status: 'already_received', registrationId: 'reg-1' }),
          { status: 200 },
        );
      }
      if (mode === '202') {
        return new Response(
          JSON.stringify({
            status: 'unconfirmed',
            submissionId: SAMPLE_PAYLOAD.submissionId,
            message: 'Pending confirmation.',
          }),
          { status: 202 },
        );
      }
      if (mode === '409') {
        return new Response(JSON.stringify({ message: 'Conflict' }), { status: 409 });
      }
      if (mode === '422') {
        return new Response(
          JSON.stringify({
            message: 'Check fields',
            fieldErrors: { phone: 'Invalid phone' },
          }),
          { status: 422 },
        );
      }
      if (mode === '429') {
        return new Response(JSON.stringify({ message: 'Slow down' }), {
          status: 429,
          headers: { 'retry-after': '45' },
        });
      }
      return new Response(JSON.stringify({ message: 'Unavailable' }), { status: 503 });
    }) as typeof fetch;

    try {
      mode = '201';
      assert.deepEqual(await submitRegistration(SAMPLE_PAYLOAD), {
        kind: 'received',
        registrationId: 'reg-1',
      });

      mode = '200';
      assert.deepEqual(await submitRegistration(SAMPLE_PAYLOAD), {
        kind: 'already_received',
        registrationId: 'reg-1',
      });

      mode = '202';
      const unconf = await submitRegistration(SAMPLE_PAYLOAD);
      assert.equal(unconf.kind, 'unconfirmed');
      if (unconf.kind === 'unconfirmed') {
        assert.equal(unconf.submissionId, SAMPLE_PAYLOAD.submissionId);
      }

      mode = '409';
      assert.equal((await submitRegistration(SAMPLE_PAYLOAD)).kind, 'conflict');

      mode = '422';
      const valErr = await submitRegistration(SAMPLE_PAYLOAD);
      assert.equal(valErr.kind, 'validation_error');
      if (valErr.kind === 'validation_error') {
        assert.equal(valErr.fieldErrors?.phone, 'Invalid phone');
      }

      mode = '429';
      const rate = await submitRegistration(SAMPLE_PAYLOAD);
      assert.equal(rate.kind, 'rate_limited');
      if (rate.kind === 'rate_limited') {
        assert.equal(rate.retryAfterSeconds, 45);
      }

      mode = '503';
      assert.equal((await submitRegistration(SAMPLE_PAYLOAD)).kind, 'unavailable');

      mode = 'throw';
      const netErr = await submitRegistration(SAMPLE_PAYLOAD);
      assert.equal(netErr.kind, 'unconfirmed');
      if (netErr.kind === 'unconfirmed') {
        assert.equal(netErr.submissionId, SAMPLE_PAYLOAD.submissionId);
      }
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it('copyTextSafely returns false gracefully when navigator clipboard is unavailable', async () => {
    const result = await copyTextSafely('M5VX+MXX');
    assert.equal(result, false);
  });
});
