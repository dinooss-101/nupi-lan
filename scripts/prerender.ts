import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from '../src/App';

const DIST_HTML_PATH = path.resolve(process.cwd(), 'dist/index.html');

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
  console.log(`Prerendered static HTML into ${DIST_HTML_PATH} (${renderedApp.length} chars).`);
}

main();
