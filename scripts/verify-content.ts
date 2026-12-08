import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { EVENT_CONFIG } from '../src/config/event';
import {
  BRAND_ASSETS,
  HISTORICAL_SCENES,
  PORTRAIT_RECORDS,
} from '../src/content/approved';

const ROOT = process.cwd();
const ASSET_DIR = path.join(ROOT, 'public/assets/aistudio');

function sha256File(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function walkSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkSourceFiles(full));
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const errors: string[] = [];

// 1. Verify all 35 manifest assets exist and match SHA-256
const manifestPath = path.join(ASSET_DIR, 'manifest_297d8479.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
  path: string;
  sha256: string;
}[];

const hashByOriginalPath = new Map<string, string>();
for (const entry of manifest) {
  hashByOriginalPath.set(entry.path, entry.sha256);
  const ext = path.extname(entry.path);
  const base = path.basename(entry.path, ext);
  const filePath = path.join(ASSET_DIR, `${base}_${entry.sha256.slice(0, 8)}${ext}`);
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing manifest asset on disk: ${filePath}`);
  } else if (sha256File(filePath) !== entry.sha256) {
    errors.push(`SHA-256 mismatch for manifest asset: ${entry.path}`);
  }
}

// 2. Verify all 11 programme entries match event.seed.json verbatim
const seedPath = path.join(ASSET_DIR, 'event.seed_cea99c65.json');
const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8')) as {
  programme: { timeIST: string; id: string; label: string; phase: string }[];
};

if (EVENT_CONFIG.programme.length !== 11 || seed.programme.length !== 11) {
  errors.push(
    `Expected exactly 11 programme entries; got config=${EVENT_CONFIG.programme.length}, seed=${seed.programme.length}`,
  );
}

for (let i = 0; i < seed.programme.length; i++) {
  const expected = seed.programme[i];
  const actual = EVENT_CONFIG.programme[i];
  if (
    !actual ||
    actual.id !== expected.id ||
    actual.timeIST !== expected.timeIST ||
    actual.label !== expected.label ||
    actual.phase !== expected.phase
  ) {
    errors.push(`Programme mismatch at index ${i}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

// 3. Verify all 23 portraits match portraits.json and disk hashes
const portraitsPath = path.join(ASSET_DIR, 'portraits_810d75be.json');
const seedPortraits = JSON.parse(fs.readFileSync(portraitsPath, 'utf8')) as {
  id: string;
  displayName: string;
  asset: string;
}[];

if (PORTRAIT_RECORDS.length !== 23 || seedPortraits.length !== 23) {
  errors.push(
    `Expected exactly 23 portraits; got code=${PORTRAIT_RECORDS.length}, seed=${seedPortraits.length}`,
  );
}

for (let i = 0; i < seedPortraits.length; i++) {
  const expected = seedPortraits[i];
  const actual = PORTRAIT_RECORDS[i];
  if (
    !actual ||
    actual.id !== expected.id ||
    actual.displayName !== expected.displayName ||
    actual.originalAsset !== expected.asset
  ) {
    errors.push(`Portrait mismatch at index ${i}: expected ${expected.id}/${expected.displayName}`);
    continue;
  }
  const diskFile = path.join(ROOT, 'public', actual.src.replace(/^\//, ''));
  const expectedHash = hashByOriginalPath.get(expected.asset);
  if (!fs.existsSync(diskFile)) {
    errors.push(`Portrait asset missing on disk: ${diskFile}`);
  } else if (expectedHash && sha256File(diskFile) !== expectedHash) {
    errors.push(`Portrait SHA-256 mismatch: ${actual.id}`);
  }
}

// Verify hero, logos, and 4 historical scenes exist on disk
const checkedPublicAssets = [
  BRAND_ASSETS.heroMural.src,
  BRAND_ASSETS.logos.nupi.src,
  BRAND_ASSETS.logos.dmcc.src,
  BRAND_ASSETS.logos.msad.src,
  BRAND_ASSETS.logos.meiteiHeritage.src,
  BRAND_ASSETS.logos.wari.src,
  ...HISTORICAL_SCENES.map((s) => s.src),
  ...HISTORICAL_SCENES.map((s) => s.croppedSrc),
  ...PORTRAIT_RECORDS.map((p) => p.croppedSrc),
];
for (const assetUrl of checkedPublicAssets) {
  const diskFile = path.join(ROOT, 'public', assetUrl.replace(/^\//, ''));
  if (!fs.existsSync(diskFile)) {
    errors.push(`Public asset missing on disk: ${diskFile}`);
  }
}

// 4. Static audit of src/ for banned rounded classes, unapproved phone numbers, or forbidden runtimes
const srcFiles = walkSourceFiles(path.join(ROOT, 'src'));
const bannedRounded = /\brounded-(?:sm|md|lg|xl|2xl|3xl|full)\b/;
const unapprovedPhones = /(8586960869|8700607675|9711619497)/;
const forbiddenImports = /(@google\/genai|firebase|@supabase)/;

for (const file of srcFiles) {
  const content = fs.readFileSync(file, 'utf8');
  if (bannedRounded.test(content)) {
    errors.push(`Banned rounded-* utility class found in ${path.relative(ROOT, file)}`);
  }
  if (unapprovedPhones.test(content)) {
    errors.push(`Unapproved flyer phone number leaked in ${path.relative(ROOT, file)}`);
  }
  if (forbiddenImports.test(content)) {
    errors.push(`Forbidden runtime dependency imported in ${path.relative(ROOT, file)}`);
  }
}

if (errors.length > 0) {
  console.error('Content verification FAILED:');
  for (const err of errors) {
    console.error(` - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Content verification PASSED: ${manifest.length} manifest SHA-256 hashes, 11 exact programme rows, 23 archival portraits, 4 historical plates, 0 rounded-* violations, 0 unapproved contacts.`,
);
