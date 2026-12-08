import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { describe, it } from 'node:test';
import { renderToString } from 'react-dom/server';
import { MotionStage } from '../../src/lib/motion/MotionStage';
import { NumberTicker } from '../../src/components/ui/number-ticker';
import { TextAnimate } from '../../src/components/ui/text-animate';
import { BlurFade } from '../../src/components/ui/blur-fade';
import { ArchivalLens } from '../../src/components/ui/lens';
import { StripedPattern } from '../../src/components/ui/striped-pattern';

describe('Editorial MagicUI primitives SSR & 0px geometry contracts', () => {
  it('renders NumberTicker target value on initial SSR frame instead of startValue', () => {
    const html = renderToString(
      createElement(
        MotionStage,
        null,
        createElement(NumberTicker, { value: 1939, startValue: 1923 }),
      ),
    );
    assert.ok(html.includes('1939'));
    assert.equal(html.includes('1923'), false);
  });

  it('renders TextAnimate heading text visibly and preserves accessible sr-only copy', () => {
    const html = renderToString(
      createElement(
        MotionStage,
        null,
        createElement(TextAnimate, {
          as: 'h2',
          children: 'Two movements. One enduring legacy.',
        }),
      ),
    );
    assert.ok(html.includes('Two movements. One enduring legacy.'));
    assert.ok(html.includes('sr-only'));
  });

  it('renders BlurFade, StripedPattern, and ArchivalLens without rounded-* classes', () => {
    const html = renderToString(
      createElement(
        MotionStage,
        null,
        createElement(
          BlurFade,
          null,
          createElement(StripedPattern, { width: 12, height: 12 }),
          createElement(
            ArchivalLens,
            null,
            createElement('img', { src: '/assets/aistudio/Nupilan_20161211_26_477318aa.webp', alt: 'Archive plate' }),
          ),
        ),
      ),
    );
    assert.ok(html.includes('Center loupe'));
    assert.ok(html.includes('min-h-[44px]'));
    assert.equal(/\brounded-(?:sm|md|lg|xl|2xl|3xl|full)\b/.test(html), false);

    const uiDir = path.join(process.cwd(), 'src/components/ui');
    for (const file of ['scroll-progress.tsx', 'number-ticker.tsx', 'blur-fade.tsx', 'text-animate.tsx', 'lens.tsx', 'striped-pattern.tsx', 'typing-animation.tsx']) {
      const content = fs.readFileSync(path.join(uiDir, file), 'utf8');
      assert.equal(/\brounded-(?:sm|md|lg|xl|2xl|3xl|full)\b/.test(content), false, `Found rounded class in ${file}`);
    }
  });
});
