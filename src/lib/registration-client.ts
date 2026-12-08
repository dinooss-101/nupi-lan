import type { RegistrationPayload } from './validation/registration';

export type RegistrationSubmissionResult =
  | {
      readonly kind: 'received';
      readonly registrationId: string;
    }
  | {
      readonly kind: 'already_received';
      readonly registrationId: string;
    }
  | {
      readonly kind: 'unconfirmed';
      readonly submissionId: string;
      readonly message: string;
    }
  | {
      readonly kind: 'validation_error';
      readonly message: string;
      readonly fieldErrors?: Record<string, string>;
    }
  | {
      readonly kind: 'conflict';
      readonly message: string;
    }
  | {
      readonly kind: 'rate_limited';
      readonly message: string;
      readonly retryAfterSeconds?: number;
    }
  | {
      readonly kind: 'unavailable';
      readonly message: string;
    };

export function createSubmissionId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  // Cryptographically strong RFC 4122 v4 fallback without Math.random
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export async function submitRegistration(
  payload: RegistrationPayload,
  endpoint: string = '/api/register',
): Promise<RegistrationSubmissionResult> {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => ({}))) as {
      status?: string;
      registrationId?: string;
      submissionId?: string;
      message?: string;
      fieldErrors?: Record<string, string>;
    };

    if (response.status === 201 && data.status === 'received' && data.registrationId) {
      return {
        kind: 'received',
        registrationId: data.registrationId,
      };
    }

    if (
      response.status === 200 &&
      data.status === 'already_received' &&
      data.registrationId
    ) {
      return {
        kind: 'already_received',
        registrationId: data.registrationId,
      };
    }

    if (response.status === 202) {
      return {
        kind: 'unconfirmed',
        submissionId: data.submissionId ?? payload.submissionId,
        message:
          data.message ??
          'Your request could not be confirmed yet. Keep this screen open and retry once without resetting.',
      };
    }

    if (response.status === 409) {
      return {
        kind: 'conflict',
        message:
          data.message ??
          'This submission token was already used with different details.',
      };
    }

    if (response.status === 422 || response.status === 400) {
      return {
        kind: 'validation_error',
        message:
          data.message ?? 'Please check the highlighted registration fields.',
        fieldErrors: data.fieldErrors,
      };
    }

    if (response.status === 429) {
      const retryHeader = response.headers.get('retry-after');
      return {
        kind: 'rate_limited',
        message:
          data.message ?? 'Too many requests. Please wait before trying again.',
        retryAfterSeconds: retryHeader ? Number.parseInt(retryHeader, 10) : undefined,
      };
    }

    return {
      kind: 'unavailable',
      message:
        data.message ??
        'Online registration is currently unavailable. Please check the committee notices below.',
    };
  } catch {
    return {
      kind: 'unconfirmed',
      submissionId: payload.submissionId,
      message:
        'Network connection interrupted before confirmation was received. Retry with the same submission token to avoid duplicate records.',
    };
  }
}
