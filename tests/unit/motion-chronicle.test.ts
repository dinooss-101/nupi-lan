import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { isReducedMotionPreferred } from '../../src/lib/motion/preferences';

test('isReducedMotionPreferred returns false safely outside browser DOM', () => {
  assert.equal(isReducedMotionPreferred(), false);
});

test('GSAP is lazy-loaded only inside gsapChronicle seam and throwaway prototype is removed', () => {
  const appSource = fs.readFileSync(
    path.join(process.cwd(), 'src/App.tsx'),
    'utf8',
  );
  assert.doesNotMatch(appSource, /from ['"]gsap['"]/);
  assert.doesNotMatch(appSource, /PrototypeSwitcher/);
  assert.equal(fs.existsSync(path.join(process.cwd(), 'src/prototype')), false);

  const chronicleSource = fs.readFileSync(
    path.join(process.cwd(), 'src/lib/motion/gsapChronicle.ts'),
    'utf8',
  );
  assert.match(chronicleSource, /import\(['"]gsap['"]\)/);
  assert.match(chronicleSource, /import\(['"]gsap\/ScrollTrigger['"]\)/);
  assert.match(chronicleSource, /isReducedMotionPreferred\(\)/);
});

test('package.json scripts enforce pnpm rather than npm', () => {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'),
  ) as { packageManager?: string; scripts: Record<string, string> };

  assert.match(pkg.packageManager ?? '', /^pnpm@/);
  for (const script of Object.values(pkg.scripts)) {
    assert.doesNotMatch(script, /\bnpm\b/);
  }
});
