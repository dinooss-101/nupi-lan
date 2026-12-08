import { EVENT_CONFIG } from '../src/config/event';
import {
  SECURITY_HEADERS,
  createBurstRateLimiter,
  register,
} from '../server/registration/handler';
import { GoogleSheetsRegistrationStore } from '../server/registration/store';

const apiRateLimiter = createBurstRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
});

export async function POST(request: Request): Promise<Response> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;
  const privateKeyPem = process.env.GOOGLE_SHEETS_PRIVATE_KEY;

  if (!spreadsheetId || !clientEmail || !privateKeyPem) {
    return new Response(
      JSON.stringify({
        code: 'REGISTRATION_NOT_CONFIGURED',
        message: 'Registration service is not configured.',
      }),
      {
        status: 503,
        headers: SECURITY_HEADERS,
      },
    );
  }

  const store = new GoogleSheetsRegistrationStore({
    spreadsheetId,
    clientEmail,
    privateKeyPem,
  });

  const registrationMode =
    process.env.REGISTRATION_MODE === 'native'
      ? 'native'
      : process.env.REGISTRATION_MODE === 'google-form'
        ? 'google-form'
        : 'disabled';

  return register(request, {
    store,
    config: EVENT_CONFIG,
    rateLimiter: apiRateLimiter,
    env: {
      registrationOpen: process.env.REGISTRATION_OPEN === 'true',
      registrationMode,
      registrationCloseAt: process.env.REGISTRATION_CLOSE_AT ?? null,
      allowedOrigin: process.env.ALLOWED_ORIGIN ?? null,
      turnstileSecretKey: process.env.TURNSTILE_SECRET_KEY ?? null,
    },
  });
}
