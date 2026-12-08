import fs from 'node:fs';
import path from 'node:path';
import type { HistoricalSource } from '../../src/content/approved';
import { GoogleServiceAccountTokenClient } from './auth';

export const REQUIRED_DOC_SECTIONS = [
  'HERO_DESCRIPTION',
  'HISTORY_INTRO',
  'HISTORY_1904',
  'HISTORY_1939',
  'MEMORIAL_INTRO',
  'PARTICIPATION_INTRO',
  'VENUE_DESCRIPTION',
  'CLOSING_MESSAGE',
  'HISTORICAL_SOURCES',
] as const;

export type DocSectionId = (typeof REQUIRED_DOC_SECTIONS)[number];

export interface ApprovedContentSnapshot {
  readonly heroDescription: string;
  readonly historyIntro: string;
  readonly history1904Body: string;
  readonly history1939Body: string;
  readonly memorialIntro: string;
  readonly participationIntro: string;
  readonly venueDescription: string;
  readonly closingMessage: string;
  readonly historicalSources: readonly HistoricalSource[];
}

export interface GoogleDocStructuralElement {
  readonly paragraph?: {
    readonly paragraphStyle?: {
      readonly namedStyleType?: string;
    };
    readonly elements?: readonly {
      readonly textRun?: {
        readonly content?: string;
      };
    }[];
  };
}

export interface GoogleDocumentPayload {
  readonly documentId?: string;
  readonly revisionId?: string;
  readonly body?: {
    readonly content?: readonly GoogleDocStructuralElement[];
  };
}

export class DocsSyncError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DocsSyncError';
  }
}

export const DEFAULT_ALLOWED_SOURCE_HOSTS: readonly string[] = [
  'www.e-pao.net',
  'e-pao.net',
  'www.imphaltimes.com',
  'imphaltimes.com',
];

const HTML_OR_SCRIPT_PATTERN = /<\/?[a-z][^>]*>|<\s*script\b/i;

function extractParagraphText(el: GoogleDocStructuralElement): string {
  const runs = el.paragraph?.elements ?? [];
  return runs
    .map((run) => run.textRun?.content ?? '')
    .join('')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

function inferSourceMetadata(url: URL): { label: string; publisher: string } {
  const host = url.hostname.toLowerCase();
  if (host.endsWith('e-pao.net')) {
    return {
      label: 'Nupi Lan 1939: Historical Account',
      publisher: 'E-Pao',
    };
  }
  if (host.endsWith('imphaltimes.com')) {
    return {
      label: 'Nupi Lan: Guest Column Archive',
      publisher: 'Imphal Times',
    };
  }
  return {
    label: `Historical Reference (${host})`,
    publisher: host,
  };
}

function assertSafePlainParagraph(
  sectionId: DocSectionId,
  lines: string[],
  maxChars: number,
): string {
  const joined = lines.join(' ').replace(/\s+/g, ' ').trim();
  if (!joined) {
    throw new DocsSyncError(`Section "${sectionId}" cannot be empty.`);
  }
  if (HTML_OR_SCRIPT_PATTERN.test(joined)) {
    throw new DocsSyncError(
      `Section "${sectionId}" contains forbidden HTML or script tags.`,
    );
  }
  if (joined.length > maxChars) {
    throw new DocsSyncError(
      `Section "${sectionId}" exceeds the maximum ${maxChars} characters (got ${joined.length}).`,
    );
  }
  return joined;
}

export function parseGoogleDocumentJson(
  doc: GoogleDocumentPayload,
  options?: { allowedSourceHosts?: readonly string[] },
): ApprovedContentSnapshot {
  const elements = doc.body?.content;
  if (!Array.isArray(elements)) {
    throw new DocsSyncError('Google Doc payload is missing body.content.');
  }

  const allowedHosts = new Set(
    (options?.allowedSourceHosts ?? DEFAULT_ALLOWED_SOURCE_HOSTS).map((h) =>
      h.toLowerCase(),
    ),
  );
  const sectionSet = new Set<string>(REQUIRED_DOC_SECTIONS);
  const collected = new Map<DocSectionId, string[]>();
  let currentSection: DocSectionId | null = null;

  for (const el of elements) {
    if (!el.paragraph) continue;
    const text = extractParagraphText(el);
    if (!text) continue;

    const styleType = el.paragraph.paragraphStyle?.namedStyleType;
    if (styleType === 'HEADING_1') {
      if (!sectionSet.has(text)) {
        throw new DocsSyncError(`Unknown Heading 1 section "${text}".`);
      }
      const key = text as DocSectionId;
      if (collected.has(key)) {
        throw new DocsSyncError(`Duplicate Heading 1 section "${key}".`);
      }
      currentSection = key;
      collected.set(key, []);
      continue;
    }

    if (!currentSection) {
      throw new DocsSyncError(
        'Unexpected body paragraph before any approved Heading 1 section.',
      );
    }

    collected.get(currentSection)!.push(text);
  }

  for (const requiredKey of REQUIRED_DOC_SECTIONS) {
    if (!collected.has(requiredKey)) {
      throw new DocsSyncError(`Missing required Heading 1 section "${requiredKey}".`);
    }
  }

  const sourceLines = collected
    .get('HISTORICAL_SOURCES')!
    .flatMap((line) => line.split(/\r?\n/))
    .map((line) => line.trim())
    .filter(Boolean);

  if (sourceLines.length === 0 || sourceLines.length > 6) {
    throw new DocsSyncError(
      `HISTORICAL_SOURCES must contain 1 to 6 HTTPS URLs (got ${sourceLines.length}).`,
    );
  }

  const historicalSources: HistoricalSource[] = sourceLines.map((rawUrl) => {
    if (HTML_OR_SCRIPT_PATTERN.test(rawUrl)) {
      throw new DocsSyncError('HISTORICAL_SOURCES contains invalid markup.');
    }
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      throw new DocsSyncError(`Invalid source URL "${rawUrl}".`);
    }
    if (parsedUrl.protocol !== 'https:') {
      throw new DocsSyncError(`Source URL must use HTTPS: "${rawUrl}".`);
    }
    if (!allowedHosts.has(parsedUrl.hostname.toLowerCase())) {
      throw new DocsSyncError(
        `Source host "${parsedUrl.hostname}" is not allowlisted for publication.`,
      );
    }
    const meta = inferSourceMetadata(parsedUrl);
    return {
      label: meta.label,
      publisher: meta.publisher,
      url: parsedUrl.toString(),
    };
  });

  return {
    heroDescription: assertSafePlainParagraph(
      'HERO_DESCRIPTION',
      collected.get('HERO_DESCRIPTION')!,
      600,
    ),
    historyIntro: assertSafePlainParagraph(
      'HISTORY_INTRO',
      collected.get('HISTORY_INTRO')!,
      400,
    ),
    history1904Body: assertSafePlainParagraph(
      'HISTORY_1904',
      collected.get('HISTORY_1904')!,
      600,
    ),
    history1939Body: assertSafePlainParagraph(
      'HISTORY_1939',
      collected.get('HISTORY_1939')!,
      600,
    ),
    memorialIntro: assertSafePlainParagraph(
      'MEMORIAL_INTRO',
      collected.get('MEMORIAL_INTRO')!,
      600,
    ),
    participationIntro: assertSafePlainParagraph(
      'PARTICIPATION_INTRO',
      collected.get('PARTICIPATION_INTRO')!,
      600,
    ),
    venueDescription: assertSafePlainParagraph(
      'VENUE_DESCRIPTION',
      collected.get('VENUE_DESCRIPTION')!,
      600,
    ),
    closingMessage: assertSafePlainParagraph(
      'CLOSING_MESSAGE',
      collected.get('CLOSING_MESSAGE')!,
      600,
    ),
    historicalSources,
  };
}

export async function fetchApprovedGoogleDoc(params: {
  documentId: string;
  clientEmail: string;
  privateKeyPem: string;
}): Promise<GoogleDocumentPayload> {
  const auth = new GoogleServiceAccountTokenClient({
    clientEmail: params.clientEmail,
    privateKeyPem: params.privateKeyPem,
    scope: 'https://www.googleapis.com/auth/documents.readonly',
  });
  const token = await auth.getAccessToken();

  const res = await fetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(params.documentId)}`,
    {
      headers: { authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!res.ok) {
    throw new DocsSyncError(
      `Google Docs fetch failed with status ${res.status}. Snapshot preserved unchanged.`,
    );
  }
  return (await res.json()) as GoogleDocumentPayload;
}

/**
 * Validates Doc payload and writes snapshot atomically via temp file + rename.
 * Preserves the existing snapshot untouched if parsing or validation throws.
 */
export function syncDocsSnapshotToFile(params: {
  doc: GoogleDocumentPayload;
  targetPath: string;
  dryRun?: boolean;
  allowedSourceHosts?: readonly string[];
}): { snapshot: ApprovedContentSnapshot; changed: boolean } {
  const snapshot = parseGoogleDocumentJson(params.doc, {
    allowedSourceHosts: params.allowedSourceHosts,
  });

  const serialized = `${JSON.stringify(snapshot, null, 2)}\n`;
  const previousRaw = fs.existsSync(params.targetPath)
    ? fs.readFileSync(params.targetPath, 'utf8')
    : '';
  const changed = previousRaw !== serialized;

  if (!params.dryRun && changed) {
    const dir = path.dirname(params.targetPath);
    fs.mkdirSync(dir, { recursive: true });
    const tmpPath = `${params.targetPath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, params.targetPath);
  }

  return { snapshot, changed };
}
