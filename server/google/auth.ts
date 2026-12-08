import crypto from 'node:crypto';

interface TokenCache {
  accessToken: string;
  expiresAtMs: number;
}

export interface ServiceAccountAuthConfig {
  readonly clientEmail: string;
  readonly privateKeyPem: string;
  readonly scope: string;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/g, '');
}

/**
 * Mints and caches server-to-server Google OAuth bearer tokens using RS256 JWT assertion.
 */
export class GoogleServiceAccountTokenClient {
  private readonly clientEmail: string;
  private readonly privateKeyPem: string;
  private readonly scope: string;
  private tokenCache: TokenCache | null = null;

  constructor(config: ServiceAccountAuthConfig) {
    this.clientEmail = config.clientEmail;
    this.privateKeyPem = config.privateKeyPem.replace(/\\n/g, '\n');
    this.scope = config.scope;
  }

  async getAccessToken(): Promise<string> {
    const nowMs = Date.now();
    if (this.tokenCache && nowMs < this.tokenCache.expiresAtMs - 60_000) {
      return this.tokenCache.accessToken;
    }

    const iat = Math.floor(nowMs / 1000);
    const exp = iat + 3600;
    const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claim = base64UrlEncode(
      JSON.stringify({
        iss: this.clientEmail,
        scope: this.scope,
        aud: 'https://oauth2.googleapis.com/token',
        iat,
        exp,
      }),
    );

    const unsigned = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(unsigned);
    const signature = base64UrlEncode(signer.sign(this.privateKeyPem));
    const assertion = `${unsigned}.${signature}`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!tokenRes.ok) {
      throw new Error(`OAuth token exchange failed (${tokenRes.status})`);
    }

    const data = (await tokenRes.json()) as {
      access_token: string;
      expires_in: number;
    };
    this.tokenCache = {
      accessToken: data.access_token,
      expiresAtMs: nowMs + data.expires_in * 1000,
    };
    return data.access_token;
  }
}
