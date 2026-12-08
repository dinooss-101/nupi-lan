import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENT_CONFIG } from '../../src/config/event';
import {
  createBurstRateLimiter,
  register,
} from '../../server/registration/handler';
import {
  InMemoryRegistrationStore,
  type RegistrationStore,
} from '../../server/registration/store';

const VALID_ATTENDANCE_BODY = {
  submissionId: '22222222-2222-4222-8222-222222222222',
  mode: 'attendance',
  fullName: 'Test Attendee',
  phone: '9000000000',
  guestCount: 2,
  consent: true,
  website: '',
};

const OPEN_CONFIG = {
  ...EVENT_CONFIG,
  registration: {
    ...EVENT_CONFIG.registration,
    open: true,
    mode: 'native' as const,
    privacyApproved: true,
    consentVersion: 'v1',
  },
  competitions: EVENT_CONFIG.competitions.map((c) => ({
    ...c,
    registrationEnabled: true,
    ruleApproved: true,
  })),
};

function makeRequest(body: unknown, origin = 'https://nupilan2026.example'): Request {
  return new Request('https://nupilan2026.example/api/register', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

test('REG-04: rejects submissions with 403 and no-store when registration is closed', async () => {
  const store = new InMemoryRegistrationStore();
  const res = await register(makeRequest(VALID_ATTENDANCE_BODY), {
    store,
    config: EVENT_CONFIG,
    env: { registrationOpen: false, registrationMode: 'disabled' },
    now: () => new Date('2026-12-08T10:00:00+05:30'),
  });

  assert.equal(res.status, 403);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(store.rows.length, 0);
});

test('REG-01 & REG-03: creates one canonical 21-col row and handles idempotent retry & mismatch', async () => {
  const store = new InMemoryRegistrationStore();
  const deps = {
    store,
    config: OPEN_CONFIG,
    env: {
      registrationOpen: true,
      registrationMode: 'native' as const,
      allowedOrigin: 'https://nupilan2026.example',
    },
    now: () => new Date('2026-12-08T10:00:00+05:30'),
  };

  const first = await register(makeRequest(VALID_ATTENDANCE_BODY), deps);
  assert.equal(first.status, 201);
  const firstJson = (await first.json()) as { status: string; registrationId: string };
  assert.equal(firstJson.status, 'received');
  assert.ok(firstJson.registrationId);
  assert.equal(store.rows.length, 1);
  assert.equal(store.rows[0].length, 21);
  assert.equal(store.rows[0][6], '+919000000000');

  // Exact retry returns 200 already_received without creating a duplicate row
  const retry = await register(makeRequest(VALID_ATTENDANCE_BODY), deps);
  assert.equal(retry.status, 200);
  const retryJson = (await retry.json()) as { status: string; registrationId: string };
  assert.equal(retryJson.status, 'already_received');
  assert.equal(retryJson.registrationId, firstJson.registrationId);
  assert.equal(store.rows.length, 1);

  // Different payload reusing same submissionId returns 409 conflict
  const conflict = await register(
    makeRequest({ ...VALID_ATTENDANCE_BODY, fullName: 'Changed Name' }),
    deps,
  );
  assert.equal(conflict.status, 409);
  assert.equal(store.rows.length, 1);
});

test('REG-02: rejects oversized JSON (413), honeypot (403), bad origin (403), and invalid fields (422)', async () => {
  const store = new InMemoryRegistrationStore();
  const deps = {
    store,
    config: OPEN_CONFIG,
    env: {
      registrationOpen: true,
      registrationMode: 'native' as const,
      allowedOrigin: 'https://nupilan2026.example',
    },
    now: () => new Date('2026-12-08T10:00:00+05:30'),
  };

  const huge = await register(
    makeRequest(JSON.stringify({ ...VALID_ATTENDANCE_BODY, fullName: 'A'.repeat(9000) })),
    deps,
  );
  assert.equal(huge.status, 413);

  const bot = await register(
    makeRequest({ ...VALID_ATTENDANCE_BODY, website: 'https://spam.example' }),
    deps,
  );
  assert.equal(bot.status, 403);

  const wrongOrigin = await register(
    makeRequest(VALID_ATTENDANCE_BODY, 'https://evil.example'),
    deps,
  );
  assert.equal(wrongOrigin.status, 403);

  const badPhone = await register(
    makeRequest({ ...VALID_ATTENDANCE_BODY, phone: '123' }),
    deps,
  );
  assert.equal(badPhone.status, 422);
});

test('REG-03 & REG-04: returns 202 unconfirmed on ambiguous store outcome without leaking PII', async () => {
  const ambiguousStore = new InMemoryRegistrationStore({ mode: 'ambiguous' });
  const res = await register(makeRequest(VALID_ATTENDANCE_BODY), {
    store: ambiguousStore,
    config: OPEN_CONFIG,
    env: { registrationOpen: true, registrationMode: 'native' },
    now: () => new Date('2026-12-08T10:00:00+05:30'),
  });

  assert.equal(res.status, 202);
  const body = await res.text();
  assert.doesNotMatch(body, /Test Attendee/);
  assert.doesNotMatch(body, /9000000000/);
});

test('Hardened guards: missing Origin (403), guestCountMax config (422), Turnstile, formula sanitization, burst limit (429), and lookup outage (503)', async () => {
  const store = new InMemoryRegistrationStore();
  const cappedConfig = {
    ...OPEN_CONFIG,
    registration: { ...OPEN_CONFIG.registration, guestCountMax: 4 },
  };
  const deps = {
    store,
    config: cappedConfig,
    env: {
      registrationOpen: true,
      registrationMode: 'native' as const,
      allowedOrigin: 'https://nupilan2026.example',
      turnstileSecretKey: 'test-turnstile-secret',
    },
    verifyTurnstile: async (token: string) => token === 'valid-token',
    rateLimiter: createBurstRateLimiter({ windowMs: 60_000, maxRequests: 2 }),
    now: () => new Date('2026-12-08T10:00:00+05:30'),
  };

  // Missing Origin header is rejected even without wrong origin
  const noOriginReq = new Request('https://nupilan2026.example/api/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...VALID_ATTENDANCE_BODY, turnstileToken: 'valid-token' }),
  });
  assert.equal((await register(noOriginReq, deps)).status, 403);

  // Exceeding configured guestCountMax is rejected cleanly
  assert.equal(
    (
      await register(
        makeRequest({
          ...VALID_ATTENDANCE_BODY,
          guestCount: 5,
          turnstileToken: 'valid-token',
        }),
        deps,
      )
    ).status,
    422,
  );

  // Turnstile verification required and enforced (422s above already consumed 1 rate-limit token, wait: rate limit runs before validation!)
  const store2 = new InMemoryRegistrationStore();
  const deps2 = {
    ...deps,
    store: store2,
    rateLimiter: createBurstRateLimiter({ windowMs: 60_000, maxRequests: 5 }),
  };

  assert.equal(
    (await register(makeRequest(VALID_ATTENDANCE_BODY), deps2)).status,
    403,
  );
  assert.equal(
    (
      await register(
        makeRequest({ ...VALID_ATTENDANCE_BODY, turnstileToken: 'bad-token' }),
        deps2,
      )
    ).status,
    403,
  );

  // Formula-leading free-text sanitized on row construction; valid Turnstile passes
  const ok = await register(
    makeRequest({
      ...VALID_ATTENDANCE_BODY,
      fullName: '=CMD()',
      turnstileToken: 'valid-token',
    }),
    deps2,
  );
  assert.equal(ok.status, 201);
  assert.equal(store2.rows[0][5], "'=CMD()");
  assert.equal(store2.rows[0][6], '+919000000000');

  // Burst rate limit triggers 429 on exhausted bucket
  const throttled = createBurstRateLimiter({ windowMs: 60_000, maxRequests: 1 });
  const deps3 = { ...deps, store: new InMemoryRegistrationStore(), rateLimiter: throttled, env: { ...deps.env, turnstileSecretKey: null } };
  assert.equal((await register(makeRequest(VALID_ATTENDANCE_BODY), deps3)).status, 201);
  const limited = await register(makeRequest(VALID_ATTENDANCE_BODY), deps3);
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get('retry-after'));

  // Lookup exception fails closed with 503 STORE_UNAVAILABLE
  const failingStore: RegistrationStore = {
    async findBySubmissionId() {
      throw new Error('Sheets unavailable');
    },
    async appendRow() {
      return { kind: 'appended' };
    },
  };
  const failedLookup = await register(makeRequest(VALID_ATTENDANCE_BODY), {
    store: failingStore,
    config: OPEN_CONFIG,
    env: { registrationOpen: true, registrationMode: 'native' },
  });
  assert.equal(failedLookup.status, 503);
});

test('Concurrent requests sharing a submissionId serialize cleanly without duplicate rows or 409 bypass', async () => {
  const underlying = new InMemoryRegistrationStore();
  let findCalls = 0;
  const slowStore: RegistrationStore = {
    async findBySubmissionId(submissionId) {
      findCalls += 1;
      await new Promise((resolve) => setTimeout(resolve, 15));
      return underlying.findBySubmissionId(submissionId);
    },
    async appendRow(row, meta) {
      await new Promise((resolve) => setTimeout(resolve, 15));
      return underlying.appendRow(row, meta);
    },
  };

  const deps = {
    store: slowStore,
    config: OPEN_CONFIG,
    env: {
      registrationOpen: true,
      registrationMode: 'native' as const,
      allowedOrigin: 'https://nupilan2026.example',
    },
    now: () => new Date('2026-12-08T10:00:00+05:30'),
  };

  const [same1, same2] = await Promise.all([
    register(makeRequest(VALID_ATTENDANCE_BODY), deps),
    register(makeRequest(VALID_ATTENDANCE_BODY), deps),
  ]);
  assert.deepEqual([same1.status, same2.status], [201, 200]);
  assert.equal(underlying.rows.length, 1);
  assert.equal(findCalls, 2);

  const conflictId = '99999999-9999-4999-8999-999999999999';
  const [okRes, conflictRes] = await Promise.all([
    register(makeRequest({ ...VALID_ATTENDANCE_BODY, submissionId: conflictId }), deps),
    register(
      makeRequest({
        ...VALID_ATTENDANCE_BODY,
        submissionId: conflictId,
        fullName: 'Different Claimant',
      }),
      deps,
    ),
  ]);
  assert.deepEqual([okRes.status, conflictRes.status], [201, 409]);
  assert.equal(underlying.rows.length, 2);
});

test('Rate limiter evicts expired buckets so historical IPs do not grow unboundedly', async () => {
  const limiter = createBurstRateLimiter({ windowMs: 10, maxRequests: 1 });
  const reqIp1 = new Request('https://nupilan2026.example/api/register', {
    method: 'POST',
    headers: { 'cf-connecting-ip': '203.0.113.10' },
  });
  const reqIp2 = new Request('https://nupilan2026.example/api/register', {
    method: 'POST',
    headers: { 'cf-connecting-ip': '203.0.113.11' },
  });

  assert.equal((await limiter.check(reqIp1)).allowed, true);
  assert.equal((await limiter.check(reqIp1)).allowed, false);

  await new Promise((resolve) => setTimeout(resolve, 25));
  assert.equal((await limiter.check(reqIp2)).allowed, true);
  assert.equal((await limiter.check(reqIp1)).allowed, true);
});
