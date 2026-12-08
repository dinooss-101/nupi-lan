import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { EVENT_CONFIG, RELEASE_GATE_ITEMS } from '../../src/config/event';
import {
  BRAND_ASSETS,
  HISTORICAL_SCENES,
  PORTRAIT_RECORDS,
} from '../../src/content/approved';

const ASSET_DIR = path.join(process.cwd(), 'public/assets/aistudio');

test('EVENT_CONFIG preserves all 11 programme entries verbatim from event.seed.json', () => {
  const seed = JSON.parse(
    fs.readFileSync(path.join(ASSET_DIR, 'event.seed_cea99c65.json'), 'utf8'),
  ) as {
    programme: { timeIST: string; id: string; label: string; phase: string }[];
  };

  assert.equal(EVENT_CONFIG.programme.length, 11);
  assert.equal(seed.programme.length, 11);

  for (let i = 0; i < seed.programme.length; i++) {
    assert.equal(EVENT_CONFIG.programme[i].id, seed.programme[i].id);
    assert.equal(EVENT_CONFIG.programme[i].timeIST, seed.programme[i].timeIST);
    assert.equal(EVENT_CONFIG.programme[i].label, seed.programme[i].label);
    assert.equal(EVENT_CONFIG.programme[i].phase, seed.programme[i].phase);
  }

  // Both women's races share 11:00 AM IST slot
  const elevenAmItems = EVENT_CONFIG.programme.filter(
    (item) => item.timeIST === '11:00',
  );
  assert.equal(elevenAmItems.length, 2);
  assert.deepEqual(
    elevenAmItems.map((i) => i.id),
    ['women-marathon-18-u40', 'women-marathon-over40'],
  );
});

test('PORTRAIT_RECORDS maps all 23 portraits verbatim with committee corrections and omits O. Mukhi Devi', () => {
  const seedPortraits = JSON.parse(
    fs.readFileSync(path.join(ASSET_DIR, 'portraits_810d75be.json'), 'utf8'),
  ) as { id: string; displayName: string; asset: string }[];

  assert.equal(PORTRAIT_RECORDS.length, 23);
  assert.equal(seedPortraits.length, 23);

  const ids = new Set(PORTRAIT_RECORDS.map((p) => p.id));
  assert.equal(ids.size, 23);
  assert.equal(ids.has('ima-20'), false);

  for (let i = 0; i < seedPortraits.length; i++) {
    assert.equal(PORTRAIT_RECORDS[i].id, seedPortraits[i].id);
    assert.equal(PORTRAIT_RECORDS[i].displayName, seedPortraits[i].displayName);
    assert.equal(PORTRAIT_RECORDS[i].originalAsset, seedPortraits[i].asset);
  }

  // Confirm committee-requested corrections
  const ima08 = PORTRAIT_RECORDS.find((p) => p.id === 'ima-08');
  const ima16 = PORTRAIT_RECORDS.find((p) => p.id === 'ima-16');
  assert.equal(ima08?.displayName, 'Eigyabok Indumukhi Devi');
  assert.equal(ima16?.displayName, 'Eigyabok Chaonuhal Devi');
});

test('Confirmed venue pin is active while unapproved registration/contact gates remain closed', () => {
  assert.equal(EVENT_CONFIG.registration.open, false);
  assert.equal(EVENT_CONFIG.registration.mode, 'disabled');
  assert.equal(EVENT_CONFIG.venue.confirmed, true);
  assert.equal(
    EVENT_CONFIG.venue.mapsUrl,
    'https://maps.app.goo.gl/jMRM7NmNkiN83x5H9',
  );
  assert.equal(EVENT_CONFIG.publicationGates.venuePinApproved, true);
  assert.equal(EVENT_CONFIG.contacts.approved, false);
  assert.equal(EVENT_CONFIG.contacts.publicNumbers.length, 0);
  assert.equal(EVENT_CONFIG.refreshmentsAcknowledgment.approved, true);
  assert.equal(EVENT_CONFIG.refreshmentsAcknowledgment.sponsorName, 'Wari');
  assert.equal(EVENT_CONFIG.poweredBy.length, 3);
  assert.equal(RELEASE_GATE_ITEMS.length, 8);
  const pendingGates = RELEASE_GATE_ITEMS.filter((item) => item.status === 'pending');
  assert.equal(pendingGates.length, 7);

  // All 4 competitions remain disabled until rules are approved
  assert.equal(EVENT_CONFIG.competitions.length, 4);
  assert.ok(
    EVENT_CONFIG.competitions.every(
      (c) => c.registrationEnabled === false && c.ruleApproved === false,
    ),
  );
});

test('Hero mural, logos, and 4 historical scene assets resolve cleanly on disk', () => {
  assert.equal(HISTORICAL_SCENES.length, 4);
  const paths = [
    BRAND_ASSETS.heroMural.src,
    BRAND_ASSETS.logos.nupi.src,
    BRAND_ASSETS.logos.dmcc.src,
    BRAND_ASSETS.logos.msad.src,
    BRAND_ASSETS.logos.meiteiHeritage.src,
    BRAND_ASSETS.logos.wari.src,
    ...HISTORICAL_SCENES.map((s) => s.src),
  ];

  for (const rel of paths) {
    const diskPath = path.join(process.cwd(), 'public', rel.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Expected file on disk: ${diskPath}`);
  }
});
