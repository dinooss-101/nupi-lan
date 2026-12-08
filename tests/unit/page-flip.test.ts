import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { describe, it } from 'node:test';
import { renderToString } from 'react-dom/server';
import { EVENT_CONFIG } from '../../src/config/event';
import { MotionStage } from '../../src/lib/motion/MotionStage';
import { Programme } from '../../src/sections/Programme';

describe('PageFlip Programme Booklet SSR & 0px geometry contracts', () => {
  it('renders both the interactive Programme Booklet and all 11 IST schedule items on initial SSR frame', () => {
    const html = renderToString(
      createElement(MotionStage, null, createElement(Programme)),
    );
    assert.ok(html.includes('Official Programme Booklet'));
    assert.ok(html.includes('Previous page'));
    assert.ok(html.includes('Next page'));

    for (const item of EVENT_CONFIG.programme) {
      assert.ok(
        html.includes(`data-programme-id="${item.id}"`),
        `Missing SSR schedule row ${item.id}`,
      );
    }
  });

  it('enforces zero-radius classes and straight-line geometry in PageFlip source', () => {
    const src = fs.readFileSync(
      path.join(process.cwd(), 'src/components/ui/page-flip.tsx'),
      'utf8',
    );
    assert.equal(/\brounded-(?:sm|md|lg|xl|2xl|3xl|full|l-sm|r-sm)\b/.test(src), false);
    assert.equal(src.includes('<circle'), false);
    assert.ok(src.includes('min-h-[44px]'));
  });
});
