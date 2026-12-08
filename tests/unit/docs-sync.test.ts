import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  DocsSyncError,
  parseGoogleDocumentJson,
  syncDocsSnapshotToFile,
  type GoogleDocumentPayload,
} from '../../server/google/docs';

function makeDoc(sections: Record<string, string | string[]>): GoogleDocumentPayload {
  const content: NonNullable<NonNullable<GoogleDocumentPayload['body']>['content']> =
    [];
  const mutableContent = content as {
    paragraph: {
      paragraphStyle?: { namedStyleType: string };
      elements: { textRun: { content: string } }[];
    };
  }[];

  for (const [heading, body] of Object.entries(sections)) {
    mutableContent.push({
      paragraph: {
        paragraphStyle: { namedStyleType: 'HEADING_1' },
        elements: [{ textRun: { content: `${heading}\n` } }],
      },
    });
    const lines = Array.isArray(body) ? body : [body];
    for (const line of lines) {
      mutableContent.push({
        paragraph: {
          paragraphStyle: { namedStyleType: 'NORMAL_TEXT' },
          elements: [{ textRun: { content: `${line}\n` } }],
        },
      });
    }
  }

  return { body: { content: mutableContent } };
}

const VALID_SECTIONS: Record<string, string | string[]> = {
  HERO_DESCRIPTION:
    'Honouring the women of Manipur whose collective courage continues to inspire generations.',
  HISTORY_INTRO:
    "Nupi Lan, meaning Women's War in Meiteilon, commemorates two women-led movements in Manipur during British colonial rule.",
  HISTORY_1904:
    'In 1904, women opposed the reimposition of forced labour under the colonial administration.',
  HISTORY_1939:
    'On 12 December 1939, women mobilised against rice exports and worsening food scarcity.',
  MEMORIAL_INTRO:
    'Remembering the Imas whose courage shaped our history, and all those whose names remain unrecorded.',
  PARTICIPATION_INTRO:
    'Join the gathering or register for a sporting event.',
  VENUE_DESCRIPTION:
    'Join us in Delhi for a day of remembrance and community.',
  CLOSING_MESSAGE: 'Remember. Honour. Continue.',
  HISTORICAL_SOURCES: [
    'https://www.e-pao.net/epSubPageExtractor.asp?src=manipur.History_of_Manipur.Nupi_Lan.Nupi-lan_1939_2',
    'https://www.imphaltimes.com/guest-column/nupi-lan/',
  ],
};

describe('Google Docs content sync parser (DATA-02)', () => {
  it('parses valid template sections into canonical snapshot', () => {
    const parsed = parseGoogleDocumentJson(makeDoc(VALID_SECTIONS));
    assert.equal(parsed.closingMessage, 'Remember. Honour. Continue.');
    assert.equal(parsed.historicalSources.length, 2);
    assert.equal(parsed.historicalSources[0].publisher, 'E-Pao');
  });

  it('rejects unknown Heading 1 sections and preserves existing snapshot on disk', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nupi-docs-sync-'));
    const snapshotPath = path.join(tmpDir, 'approved.snapshot.json');
    const sentinel = '{"closingMessage":"Preserved Baseline"}\n';
    fs.writeFileSync(snapshotPath, sentinel, 'utf8');

    assert.throws(
      () =>
        syncDocsSnapshotToFile({
          doc: makeDoc({ ...VALID_SECTIONS, ROGUE_SECTION: 'Injected text' }),
          targetPath: snapshotPath,
        }),
      DocsSyncError,
    );

    assert.equal(fs.readFileSync(snapshotPath, 'utf8'), sentinel);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('rejects HTML/script injection, oversized paragraphs, and unallowlisted source URLs', () => {
    assert.throws(
      () =>
        parseGoogleDocumentJson(
          makeDoc({
            ...VALID_SECTIONS,
            HERO_DESCRIPTION: 'Unsafe <script>alert(1)</script> copy',
          }),
        ),
      DocsSyncError,
    );

    assert.throws(
      () =>
        parseGoogleDocumentJson(
          makeDoc({
            ...VALID_SECTIONS,
            HISTORY_INTRO: 'x'.repeat(401),
          }),
        ),
      DocsSyncError,
    );

    assert.throws(
      () =>
        parseGoogleDocumentJson(
          makeDoc({
            ...VALID_SECTIONS,
            HISTORICAL_SOURCES: ['https://untrusted.example.com/article'],
          }),
        ),
      DocsSyncError,
    );
  });
});
