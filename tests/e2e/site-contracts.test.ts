import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { describe, it } from 'node:test';
import { EVENT_CONFIG } from '../../src/config/event';
import { PORTRAIT_RECORDS } from '../../src/content/approved';
import { createPreviewApp } from '../../server/preview';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const DIST_HTML = path.join(DIST_DIR, 'index.html');

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

describe('Built artifact & prerender SEO contracts (SEO-01, DATA-01, PERF-01)', () => {
  it('prerenders hero, chronology, 11 programme entries, 23 Imas, and Event JSON-LD in dist/index.html', () => {
    assert.ok(fs.existsSync(DIST_HTML), 'dist/index.html must exist after pnpm build');
    const html = fs.readFileSync(DIST_HTML, 'utf8');

    assert.ok(html.includes('Their courage'), 'Prerendered HTML missing hero headline');
    assert.ok(html.includes('1904'), 'Prerendered HTML missing 1904 movement');
    assert.ok(html.includes('1939'), 'Prerendered HTML missing 1939 movement');

    const decodedHtml = html.replaceAll('&amp;', '&');
    for (const item of EVENT_CONFIG.programme) {
      assert.ok(
        decodedHtml.includes(`data-programme-id="${item.id}"`) &&
          decodedHtml.includes(item.label),
        `Prerendered HTML missing programme row "${item.id}: ${item.label}"`,
      );
    }

    assert.equal(PORTRAIT_RECORDS.length, 23);
    assert.ok(html.includes('Eigyabok Indumukhi Devi'));
    assert.equal(html.includes('O. Mukhi Devi'), false);

    assert.ok(html.includes('M5VX+MXX'));
    assert.ok(html.includes('https://maps.app.goo.gl/jMRM7NmNkiN83x5H9'));
    assert.ok(html.includes('Open Google Maps directions'));
    assert.ok(html.includes('Meitei Heritage'));
    assert.ok(html.includes('Refreshments partly sponsored by Wari'));

    const ldMatch = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    );
    assert.ok(ldMatch, 'Event JSON-LD script missing in dist/index.html');
    const jsonLd = JSON.parse(ldMatch[1]) as {
      '@type': string;
      startDate: string;
      endDate?: string;
      location: {
        hasMap?: string;
        geo?: { '@type': string; latitude: number; longitude: number };
      };
    };
    assert.equal(jsonLd['@type'], 'Event');
    assert.equal(jsonLd.startDate, '2026-12-12T10:00:00+05:30');
    assert.equal(jsonLd.endDate, undefined);
    assert.equal(
      jsonLd.location.hasMap,
      'https://maps.app.goo.gl/jMRM7NmNkiN83x5H9',
    );
    assert.equal(jsonLd.location.geo?.latitude, 28.694249);
    assert.equal(jsonLd.location.geo?.longitude, 77.1999983);
  });

  it('contains zero leaked phone numbers or server secrets across dist/ and meets mobile hero size budget', () => {
    const distFiles = walkFiles(DIST_DIR).filter((f) =>
      /\.(html|js|css|md|json|csv|txt|example)$/i.test(f),
    );
    assert.ok(distFiles.length > 0);

    for (const file of distFiles) {
      const text = fs.readFileSync(file, 'utf8');
      assert.equal(
        /(8586960869|8700607675|9711619497)/.test(text),
        false,
        `Unapproved flyer number found in ${file}`,
      );
      assert.equal(
        /(BEGIN PRIVATE KEY|GOOGLE_SHEETS_PRIVATE_KEY|TURNSTILE_SECRET_KEY)/.test(text),
        false,
        `Server secret identifier leaked in ${file}`,
      );
    }

    const distAistudioFiles = walkFiles(path.join(DIST_DIR, 'assets/aistudio'));
    assert.equal(
      distAistudioFiles.some((f) => /\.(md|json|csv|example|png)$/i.test(f)),
      false,
      'Non-runtime internal documents or unapproved posters must be pruned from dist/assets/aistudio/',
    );

    const mobileHero640 = path.join(ROOT, 'public/assets/optimized/hero_mural_640.webp');
    const mobileHero960 = path.join(ROOT, 'public/assets/optimized/hero_mural_960.webp');
    assert.ok(fs.statSync(mobileHero640).size < 150_000);
    assert.ok(fs.statSync(mobileHero960).size < 350_000);
  });
});

describe('Preview HTTP API round-trip contracts (REG-01..REG-04)', () => {
  async function withServer(
    demoMode: boolean,
    fn: (baseUrl: string) => Promise<void>,
  ): Promise<void> {
    const app = createPreviewApp({ demoMode });
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address() as { port: number };
    const baseUrl = `http://127.0.0.1:${addr.port}`;
    try {
      await fn(baseUrl);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  }

  it('fails closed 503 with security headers when Google Sheets env is missing', async () => {
    const prevId = process.env.GOOGLE_SHEETS_ID;
    delete process.env.GOOGLE_SHEETS_ID;
    try {
      await withServer(false, async (baseUrl) => {
        const res = await fetch(`${baseUrl}/api/register`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: '{}',
        });
        assert.equal(res.status, 503);
        assert.equal(res.headers.get('cache-control'), 'no-store');
        assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
      });
    } finally {
      if (prevId !== undefined) process.env.GOOGLE_SHEETS_ID = prevId;
    }
  });

  it('completes 201 -> 200 idempotent -> 409 conflict -> 422 age-40 gate in demo preview mode', async () => {
    await withServer(true, async (baseUrl) => {
      const submissionId = '11111111-1111-4111-8111-111111111111';
      const payload = {
        submissionId,
        mode: 'competition',
        fullName: 'Example Test Participant',
        phone: '+919000000001',
        competitionId: 'women-marathon-18-u40',
        ageOnEventDay: 28,
        eligibilityConfirmed: true,
        consent: true,
        website: '',
      };

      const first = await fetch(`${baseUrl}/api/register`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      assert.equal(first.status, 201);
      const firstBody = (await first.json()) as { status: string; registrationId: string };
      assert.equal(firstBody.status, 'received');

      const retry = await fetch(`${baseUrl}/api/register`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      assert.equal(retry.status, 200);
      const retryBody = (await retry.json()) as { status: string; registrationId: string };
      assert.equal(retryBody.status, 'already_received');
      assert.equal(retryBody.registrationId, firstBody.registrationId);

      const conflict = await fetch(`${baseUrl}/api/register`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...payload, phone: '+919000000002' }),
      });
      assert.equal(conflict.status, 409);

      const age40 = await fetch(`${baseUrl}/api/register`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          submissionId: '22222222-2222-4222-8222-222222222222',
          ageOnEventDay: 40,
        }),
      });
      assert.equal(age40.status, 422);

      // Oversized body beyond 16 KiB Express parser limit returns clean JSON 413 (not HTML)
      const huge = await fetch(`${baseUrl}/api/register`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...payload, fullName: 'X'.repeat(20_000) }),
      });
      assert.equal(huge.status, 413);
      assert.equal(huge.headers.get('cache-control'), 'no-store');
      const hugeJson = (await huge.json()) as { code: string };
      assert.equal(hugeJson.code, 'PAYLOAD_TOO_LARGE');
    });
  });
});
