import assert from 'node:assert/strict';
import { createElement } from 'react';
import { describe, it } from 'node:test';
import { renderToString } from 'react-dom/server';
import { MotionStage } from '../../src/lib/motion/MotionStage';
import { TypingAnimation } from '../../src/components/ui/typing-animation';
import { Hero } from '../../src/sections/Hero';

describe('TypingAnimation SSR & accessibility contracts', () => {
  it('renders first phrase immediately when initialFull is true so no-JS/SSR never blanks heading', () => {
    const html = renderToString(
      createElement(
        MotionStage,
        null,
        createElement(TypingAnimation, {
          words: ['lives in us.', 'unites Delhi.'],
          loop: true,
          initialFull: true,
        }),
      ),
    );
    assert.ok(html.includes('lives in us.'));
    assert.ok(html.includes('|'));
  });

  it('starts empty when initialFull is false', () => {
    const html = renderToString(
      createElement(
        MotionStage,
        null,
        createElement(TypingAnimation, {
          words: ['Design', 'Build'],
          loop: true,
          initialFull: false,
        }),
      ),
    );
    assert.equal(html.includes('Design'), false);
    assert.ok(html.includes('|'));
  });

  it('renders Hero h1 with accessible sr-only text and initial headline phrase', () => {
    const html = renderToString(
      createElement(MotionStage, null, createElement(Hero)),
    );
    assert.ok(html.includes('Their courage'));
    assert.ok(html.includes('lives in us.'));
    assert.ok(html.includes('sr-only'));
  });
});
