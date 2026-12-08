import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from '../src/App';
import {
  BRAND_ASSETS,
  HISTORICAL_SCENES,
  PORTRAIT_RECORDS,
} from '../src/content/approved';

const DIST_HTML_PATH = path.resolve(process.cwd(), 'dist/index.html');
const DIST_AISTUDIO_DIR = path.resolve(process.cwd(), 'dist/assets/aistudio');
const DIST_RAW_LOGO_DIR = path.resolve(process.cwd(), 'dist/assets/logo');

/**
 * Keep only the aistudio images directly referenced by approved runtime data
 * so internal directives, seed JSONs with unapproved phone numbers, and
 * unused poster mockups are never shipped inside the public Hosting bundle.
 */
function pruneUnreferencedDistAistudioAssets(): number {
  if (!fs.existsSync(DIST_AISTUDIO_DIR)) return 0;

  const referencedUrls = [
    BRAND_ASSETS.heroMural.src,
    BRAND_ASSETS.logos.nupi.src,
    BRAND_ASSETS.logos.dmcc.src,
    BRAND_ASSETS.logos.msad.src,
    BRAND_ASSETS.logos.meiteiHeritage.src,
    BRAND_ASSETS.logos.wari.src,
    ...HISTORICAL_SCENES.map((scene) => scene.src),
    ...PORTRAIT_RECORDS.map((portrait) => portrait.src),
  ];

  const allowedAistudioFiles = new Set(
    referencedUrls
      .filter((url) => url.startsWith('/assets/aistudio/'))
      .map((url) => path.basename(url)),
  );

  let removedCount = 0;
  for (const entry of fs.readdirSync(DIST_AISTUDIO_DIR, { withFileTypes: true })) {
    if (!entry.isFile() || !allowedAistudioFiles.has(entry.name)) {
      fs.rmSync(path.join(DIST_AISTUDIO_DIR, entry.name), {
        recursive: true,
        force: true,
      });
      removedCount += 1;
    }
  }

  // Raw uploaded logo originals stay in public/assets/logo/ while runtime serves WebP crops
  if (fs.existsSync(DIST_RAW_LOGO_DIR)) {
    fs.rmSync(DIST_RAW_LOGO_DIR, { recursive: true, force: true });
    removedCount += 1;
  }

  return removedCount;
}

function main(): void {
  if (!fs.existsSync(DIST_HTML_PATH)) {
    throw new Error(`Missing built HTML file at ${DIST_HTML_PATH}. Run vite build first.`);
  }

  const html = fs.readFileSync(DIST_HTML_PATH, 'utf8');
  const renderedApp = renderToString(React.createElement(App));

  if (!renderedApp.includes('Their courage') || !renderedApp.includes('Vote of Thanks')) {
    throw new Error('Prerender sanity check failed: rendered HTML missing core heading or programme.');
  }

  let injected = html.replace(
    '<div id="root"></div>',
    () => `<div id="root">${renderedApp}</div>`,
  );
  if (injected === html) {
    throw new Error('Failed to locate <div id="root"></div> mount point in dist/index.html.');
  }

  if (process.env.ALLOW_PUBLIC_INDEXING === 'true') {
    injected = injected.replace(
      '<meta name="robots" content="noindex, nofollow" />',
      '<meta name="robots" content="index, follow" />',
    );
  }

  fs.writeFileSync(DIST_HTML_PATH, injected, 'utf8');
  const prunedCount = pruneUnreferencedDistAistudioAssets();
  console.log(
    `Prerendered static HTML into ${DIST_HTML_PATH} (${renderedApp.length} chars); pruned ${prunedCount} non-runtime files from dist/assets/aistudio.`,
  );
}

main();
