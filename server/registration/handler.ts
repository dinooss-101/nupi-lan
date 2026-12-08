import crypto from 'node:crypto';
import type { EventConfig } from '../../src/config/event';
import {
  RegistrationPayloadSchema,
  evaluateCompetitionEligibility,
  normalizeIndianPhone,
} from '../../src/lib/validation/registration';
import {
  buildCanonicalRow,
  computeCanonicalFingerprint,
  type RegistrationStore,
  type StoredRegistration,
} from './store';

const MAX_BODY_BYTES = 8192;

export const SECURITY_HEADERS: Record<string, string> = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
};

export interface RegistrationEnv {
  readonly registrationOpen: boolean;
  readonly registrationMode: 'disabled' | 'native' | 'google-form';
  readonly registrationCloseAt?: string | null;
  readonly allowedOrigin?: string | null;
  readonly turnstileSecretKey?: string | null;
}

export interface RateLimiter {
  check(request: Request): Promise<{ allowed: boolean; retryAfterSeconds?: number }>;
}

const MAX_RATE_LIMIT_BUCKETS = 10_000;

const submissionLocksByStore = new WeakMap<
  RegistrationStore,
  Map<string, Promise<void>>
>();

async function withSubmissionLock<T>(
  store: RegistrationStore,
  submissionId: string,
  fn: () => Promise<T>,
): Promise<T> {
  let storeLocks = submissionLocksByStore.get(store);
  if (!storeLocks) {
    storeLocks = new Map<string, Promise<void>>();
    submissionLocksByStore.set(store, storeLocks);
  }

  const prev = storeLocks.get(submissionId) ?? Promise.resolve();
  let releaseCurrent: () => void = () => {};
  const next = new Promise<void>((resolve) => {
    releaseCurrent = resolve;
  });
  const chained = prev.then(() => next);
  storeLocks.set(submissionId, chained);

  await prev;
  try {
    return await fn();
  } finally {
    releaseCurrent();
    if (storeLocks.get(submissionId) === chained) {
      storeLocks.delete(submissionId);
    }
  }
}

/**
 * Simple in-memory burst rate limiter keyed only on platform-verified client IP
 * headers (never spoofable X-Forwarded-For), defaulting to an instance-wide bucket.
 */
export function createBurstRateLimiter(options: {
  readonly windowMs: number;
  readonly maxRequests: number;
}): RateLimiter {
  const buckets = new Map<string, { count: number; resetAtMs: number }>();

  return {
    async check(request: Request) {
      const now = Date.now();
      for (const [bucketKey, bucket] of buckets) {
        if (now >= bucket.resetAtMs) {
          buckets.delete(bucketKey);
        }
      }

      const key =
        request.headers.get('cf-connecting-ip') ??
        request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ??
        'instance-default';

      const current = buckets.get(key);
      if (!current) {
        if (buckets.size >= MAX_RATE_LIMIT_BUCKETS) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey !== undefined) {
            buckets.delete(oldestKey);
          }
        }
        buckets.set(key, { count: 1, resetAtMs: now + options.windowMs });
        return { allowed: true };
      }

      if (current.count >= options.maxRequests) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((current.resetAtMs - now) / 1000),
        );
        return { allowed: false, retryAfterSeconds };
      }

      current.count += 1;
      return { allowed: true };
    },
  };
}

export interface RegisterDeps {
  readonly store: RegistrationStore;
  readonly config: EventConfig;
  readonly env: RegistrationEnv;
  readonly rateLimiter?: RateLimiter;
  readonly verifyTurnstile?: (token: string, secretKey: string) => Promise<boolean>;
  readonly now?: () => Date;
  readonly generateId?: () => string;
}

function jsonResponse(
  status: number,
  body: Record<string, unknown>,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

async function defaultVerifyTurnstile(
  token: string,
  secretKey: string,
): Promise<boolean> {
  const res = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
      signal: AbortSignal.timeout(5000),
    },
  );
  if (!res.ok) {
    throw new Error(`Turnstile verification HTTP ${res.status}`);
  }
  const body = (await res.json()) as { success?: boolean };
  return body.success === true;
}

export async function register(
  request: Request,
  deps: RegisterDeps,
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse(405, {
      code: 'METHOD_NOT_ALLOWED',
      message: 'Only POST requests are accepted.',
    });
  }

  const now = deps.now ? deps.now() : new Date();

  if (
    !deps.config.registration.open ||
    !deps.env.registrationOpen ||
    deps.env.registrationMode !== 'native'
  ) {
    return jsonResponse(403, {
      code: 'REGISTRATION_CLOSED',
      message: 'Online registration is currently closed.',
    });
  }

  const closeAt = deps.env.registrationCloseAt ?? deps.config.registration.closeAt;
  if (closeAt && now.getTime() > new Date(closeAt).getTime()) {
    return jsonResponse(403, {
      code: 'REGISTRATION_CLOSED',
      message: 'The registration window has closed.',
    });
  }

  if (deps.env.allowedOrigin) {
    const requestOrigin = request.headers.get('origin');
    if (requestOrigin !== deps.env.allowedOrigin) {
      return jsonResponse(403, {
        code: 'FORBIDDEN_ORIGIN',
        message: 'Request origin is not permitted.',
      });
    }
  }

  if (deps.rateLimiter) {
    const rate = await deps.rateLimiter.check(request);
    if (!rate.allowed) {
      return jsonResponse(
        429,
        {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please try again shortly.',
        },
        rate.retryAfterSeconds
          ? { 'retry-after': String(rate.retryAfterSeconds) }
          : undefined,
      );
    }
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(400, {
      code: 'INVALID_CONTENT_TYPE',
      message: 'Content-Type must be application/json.',
    });
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
    return jsonResponse(413, {
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request body exceeds the 8 KiB limit.',
    });
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(rawBody);
  } catch {
    return jsonResponse(400, {
      code: 'INVALID_JSON',
      message: 'Malformed JSON body.',
    });
  }

  if (
    typeof rawJson === 'object' &&
    rawJson !== null &&
    'website' in rawJson &&
    typeof (rawJson as Record<string, unknown>).website === 'string' &&
    ((rawJson as Record<string, unknown>).website as string).length > 0
  ) {
    return jsonResponse(403, {
      code: 'REQUEST_REJECTED',
      message: 'Registration request could not be accepted.',
    });
  }

  const parsed = RegistrationPayloadSchema.safeParse(rawJson);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || 'form';
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return jsonResponse(422, {
      code: 'VALIDATION_FAILED',
      message: 'Please check the highlighted registration fields.',
      fieldErrors,
    });
  }

  const payload = parsed.data;
  if (deps.env.turnstileSecretKey) {
    if (!payload.turnstileToken) {
      return jsonResponse(403, {
        code: 'CHALLENGE_REQUIRED',
        message: 'Verification challenge token is required.',
      });
    }
    const verifier = deps.verifyTurnstile ?? defaultVerifyTurnstile;
    let passed = false;
    try {
      passed = await verifier(payload.turnstileToken, deps.env.turnstileSecretKey);
    } catch {
      return jsonResponse(503, {
        code: 'CHALLENGE_UNAVAILABLE',
        message: 'Verification service is temporarily unavailable.',
      });
    }
    if (!passed) {
      return jsonResponse(403, {
        code: 'REQUEST_REJECTED',
        message: 'Verification challenge failed.',
      });
    }
  }

  const guestCountMax = deps.config.registration.guestCountMax ?? 20;
  if (payload.mode === 'attendance' && payload.guestCount > guestCountMax) {
    return jsonResponse(422, {
      code: 'VALIDATION_FAILED',
      message: 'Please check the highlighted registration fields.',
      fieldErrors: {
        guestCount: `Number of attendees cannot exceed ${guestCountMax}.`,
      },
    });
  }

  const normalizedPhone = normalizeIndianPhone(payload.phone);
  if (!normalizedPhone) {
    return jsonResponse(422, {
      code: 'INVALID_PHONE',
      message: 'Enter a valid 10-digit Indian mobile number (+91).',
    });
  }

  let eligibilityState: 'not_required' | 'eligible_declared' = 'not_required';
  if (payload.mode === 'competition') {
    const eligibility = evaluateCompetitionEligibility(payload, deps.config);
    if (!eligibility.ok) {
      return jsonResponse(422, {
        code: eligibility.code,
        message: eligibility.message,
      });
    }
    eligibilityState = eligibility.state;
  }

  const registrationId = deps.generateId
    ? deps.generateId()
    : crypto.randomUUID();
  const createdAtUtc = now.toISOString();
  const consentVersion = deps.config.registration.consentVersion ?? 'v1';

  const row = buildCanonicalRow({
    registrationId,
    createdAtUtc,
    eventId: deps.config.eventId,
    payload,
    normalizedPhone,
    eligibilityState,
    consentVersion,
  });
  const fingerprintHash = computeCanonicalFingerprint(row);

  return withSubmissionLock(deps.store, payload.submissionId, async () => {
    let existing: StoredRegistration | null;
    try {
      existing = await deps.store.findBySubmissionId(payload.submissionId);
    } catch {
      return jsonResponse(503, {
        code: 'STORE_UNAVAILABLE',
        message:
          'Registration storage is temporarily unavailable. Please try again shortly.',
      });
    }

    if (existing) {
      if (existing.fingerprintHash !== fingerprintHash) {
        return jsonResponse(409, {
          code: 'SUBMISSION_CONFLICT',
          message:
            'This submission token was already used with different details.',
        });
      }
      return jsonResponse(200, {
        status: 'already_received',
        registrationId: existing.registrationId,
      });
    }

    const outcome = await deps.store.appendRow(row, {
      registrationId,
      submissionId: payload.submissionId,
      fingerprintHash,
    });

    if (outcome.kind === 'already_exists') {
      if (outcome.existing.fingerprintHash !== fingerprintHash) {
        return jsonResponse(409, {
          code: 'SUBMISSION_CONFLICT',
          message:
            'This submission token was already used with different details.',
        });
      }
      return jsonResponse(200, {
        status: 'already_received',
        registrationId: outcome.existing.registrationId,
      });
    }

    if (outcome.kind === 'ambiguous') {
      return jsonResponse(202, {
        status: 'unconfirmed',
        submissionId: payload.submissionId,
        message:
          'Your submission could not be confirmed yet. Keep this reference and retry without changing details.',
      });
    }

    if (outcome.kind === 'unavailable') {
      return jsonResponse(503, {
        code: 'STORE_UNAVAILABLE',
        message:
          'Registration storage is temporarily unavailable. Please try again shortly.',
      });
    }

    return jsonResponse(201, {
      status: 'received',
      registrationId,
    });
  });
}
