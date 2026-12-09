import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { describe, it } from 'node:test';
import { renderToString } from 'react-dom/server';
import { PORTRAIT_RECORDS } from '../../src/content/approved';
import { MotionStage } from '../../src/lib/motion/MotionStage';
import { Memorial } from '../../src/sections/Memorial';

describe('Memorial Imas Carousel SSR & 0px geometry contracts', () => {
  it('renders all 23 Ima portrait records, tribute tile, and accessible carousel controls on SSR', () => {
    const html = renderToString(
      createElement(MotionStage, null, createElement(Memorial)),
    );

    assert.ok(html.includes('The women who stood.'));
    assert.ok(html.includes('aria-roledescription="carousel"'));
    assert.ok(html.includes('Previous archival record'));
    assert.ok(html.includes('Next archival record'));
    assert.ok(html.includes('View all 23 in full grid'));
    assert.ok(html.includes('Known and unknown'));

    for (const portrait of PORTRAIT_RECORDS) {
      assert.ok(
        html.includes(portrait.displayName),
        `Missing portrait ${portrait.displayName}`,
      );
    }
  });

  it('enforces 0px corners, real local portraits (no placeholder URLs), and min-44px targets', () => {
    const carouselSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/components/ui/carousel.tsx'),
      'utf8',
    );
    const memorialSrc = fs.readFileSync(
      path.join(process.cwd(), 'src/sections/Memorial.tsx'),
      'utf8',
    );

    for (const src of [carouselSrc, memorialSrc]) {
      assert.equal(/\brounded-(?:sm|md|lg|xl|2xl|3xl|full)\b/.test(src), false);
      assert.equal(src.includes('picsum.photos'), false);
    }
    assert.ok(carouselSrc.includes('min-h-[44px]'));
    assert.ok(memorialSrc.includes('loop: true'));
    assert.ok(memorialSrc.includes('AutoScroll'));
  });
});
