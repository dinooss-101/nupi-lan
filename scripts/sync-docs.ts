import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import {
  fetchApprovedGoogleDoc,
  syncDocsSnapshotToFile,
  type ApprovedContentSnapshot,
} from '../server/google/docs';

const SNAPSHOT_PATH = path.resolve(
  process.cwd(),
  'src/content/approved.snapshot.json',
);

function printFieldDiff(
  prev: ApprovedContentSnapshot,
  next: ApprovedContentSnapshot,
): void {
  const keys = Object.keys(next) as (keyof ApprovedContentSnapshot)[];
  for (const key of keys) {
    const before = JSON.stringify(prev[key]);
    const after = JSON.stringify(next[key]);
    if (before !== after) {
      console.log(`Changed [${key}]:\n  - ${before}\n  + ${after}`);
    }
  }
}

async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry-run');
  const documentId = process.env.GOOGLE_DOCS_ID;
  const clientEmail = process.env.GOOGLE_DOCS_CLIENT_EMAIL;
  const privateKeyPem = process.env.GOOGLE_DOCS_PRIVATE_KEY;

  if (!documentId || !clientEmail || !privateKeyPem) {
    console.error(
      'content:sync aborted: GOOGLE_DOCS_ID, GOOGLE_DOCS_CLIENT_EMAIL, and GOOGLE_DOCS_PRIVATE_KEY are required. Existing snapshot preserved unchanged.',
    );
    process.exit(1);
  }

  const prevSnapshot = JSON.parse(
    fs.readFileSync(SNAPSHOT_PATH, 'utf8'),
  ) as ApprovedContentSnapshot;

  const doc = await fetchApprovedGoogleDoc({
    documentId,
    clientEmail,
    privateKeyPem,
  });

  const { snapshot, changed } = syncDocsSnapshotToFile({
    doc,
    targetPath: SNAPSHOT_PATH,
    dryRun,
  });

  if (!changed) {
    console.log('Google Docs snapshot is already up to date (0 changes).');
    return;
  }

  printFieldDiff(prevSnapshot, snapshot);
  console.log(
    dryRun
      ? 'Dry-run passed validation; snapshot file not modified.'
      : `Updated ${SNAPSHOT_PATH} cleanly.`,
  );
}

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : 'Unknown Google Docs sync failure.';
  console.error(`content:sync FAILED: ${message}`);
  process.exit(1);
});
