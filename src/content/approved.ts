import approvedSnapshot from './approved.snapshot.json';

export interface HistoricalSource {
  readonly label: string;
  readonly publisher: string;
  readonly url: string;
}

export interface HistoricalSceneAsset {
  readonly id: string;
  readonly caption: string;
  readonly yearLabel: string;
  readonly src: string;
  readonly originalPath: string;
  readonly width: number;
  readonly height: number;
  readonly attribution: string;
}

export interface PortraitRecord {
  readonly id: string;
  readonly displayName: string;
  readonly src: string;
  readonly originalAsset: string;
  readonly width: number;
  readonly height: number;
  readonly attribution: string;
  readonly publicationApproved: boolean;
  readonly captionCorrectionRequestedByCommittee?: boolean;
  readonly originalCaptionName?: string;
}

export const BRAND_ASSETS = {
  heroMural: {
    src: '/assets/aistudio/women_of_resolve_manipuri_harvest_mural_e60c7639.png',
    originalPath: 'assets/hero/women_of_resolve_manipuri_harvest_mural.png',
    width: 1448,
    height: 1086,
    alt: 'Commemorative illustration titled Women of Resolve: Manipuri Harvest Mural, depicting Manipuri women standing in solidarity with raised arm and woven rice baskets.',
    caption:
      'Commemorative illustration: Women of Resolve, Manipuri Harvest Mural. Original commissioned artwork; not an archival photograph.',
  },
  logos: {
    nupi: {
      src: '/assets/aistudio/nupi_023c45f2.webp',
      originalPath: 'assets/branding/nupi.webp',
      width: 1080,
      height: 1081,
      alt: 'Ningols United Progressive Initiative (NUPI Delhi) official emblem',
    },
    dmcc: {
      src: '/assets/aistudio/dmcc_473df180.webp',
      originalPath: 'assets/branding/dmcc.webp',
      width: 1000,
      height: 1000,
      alt: 'Delhi Meetei Co-ordinating Committee (DMCC) official emblem',
    },
    msad: {
      src: '/assets/aistudio/msad_0e14238c.webp',
      originalPath: 'assets/branding/msad.webp',
      width: 1080,
      height: 1356,
      alt: "Manipur Students' Association Delhi (MSAD) official emblem",
    },
  },
} as const;

export const APPROVED_EDITORIAL_COPY = {
  heroEyebrow: '4th Delhi Nupi Lan Observation',
  heroHeading: 'Their courage lives in us.',
  heroDescription: approvedSnapshot.heroDescription,
  historyEyebrow: 'The History',
  historyHeading: 'Two movements. One enduring legacy.',
  historyIntro: approvedSnapshot.historyIntro,
  history1904Title: 'The First Nupi Lan',
  history1904Body: approvedSnapshot.history1904Body,
  history1939Title: 'The Second Nupi Lan',
  history1939Body: approvedSnapshot.history1939Body,
  memorialEyebrow: 'The Imas',
  memorialHeading: 'The women who stood.',
  memorialIntro: approvedSnapshot.memorialIntro,
  memorialAttribution:
    'Archival photographs: E-Pao, Nupi Lan gallery (2016); captions as supplied, with committee-requested corrections. Showing 23 available archival records, not an exhaustive roll of participants.',
  programmeEyebrow: 'The Programme',
  programmeHeading: 'A day of remembrance.',
  programmeIntro: 'Ceremony, community sports and recognition.',
  participationEyebrow: 'Participate',
  participationHeading: 'Be part of the legacy.',
  participationIntro: approvedSnapshot.participationIntro,
  venueEyebrow: 'The Venue',
  venueHeading: 'Join us in Delhi.',
  venueDescription: approvedSnapshot.venueDescription,
  closingMessage: approvedSnapshot.closingMessage,
} as const;

export const HISTORICAL_SOURCES: readonly HistoricalSource[] =
  approvedSnapshot.historicalSources;

export const HISTORICAL_SCENES: readonly HistoricalSceneAsset[] = [
  {
    id: 'history-telegraph-office',
    caption: 'Women agitators at Telegraph Office, 12 December 1939',
    yearLabel: '12 Dec 1939',
    src: '/assets/aistudio/Nupilan_20161211_26_477318aa.webp',
    originalPath: 'assets/history/Nupilan_20161211_26.webp',
    width: 850,
    height: 566,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery); reproduction permission pending',
  },
  {
    id: 'history-state-durbar',
    caption: 'Women agitators with the president of Manipur State Durbar, 12 December 1939',
    yearLabel: '12 Dec 1939',
    src: '/assets/aistudio/Nupilan_20161211_28_e0d46df0.webp',
    originalPath: 'assets/history/Nupilan_20161211_28.webp',
    width: 850,
    height: 566,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery); reproduction permission pending',
  },
  {
    id: 'history-cheirap-court',
    caption: 'Women crowd at Cheirap Court',
    yearLabel: 'Archive plate',
    src: '/assets/aistudio/Nupilan_20161211_29_069e1329.webp',
    originalPath: 'assets/history/Nupilan_20161211_29.webp',
    width: 850,
    height: 566,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery); reproduction permission pending',
  },
  {
    id: 'history-imphal-police',
    caption: 'Crowd at Imphal Police Station',
    yearLabel: 'Archive plate',
    src: '/assets/aistudio/Nupilan_20161211_30_c1488dac.webp',
    originalPath: 'assets/history/Nupilan_20161211_30.webp',
    width: 850,
    height: 566,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery); reproduction permission pending',
  },
];

/**
 * All 23 supplied archival portrait records mapped 1:1 from assets/portraits.json.
 * O. Mukhi Devi (slot 20) is intentionally omitted as instructed by CTO Directive §0.
 */
export const PORTRAIT_RECORDS: readonly PortraitRecord[] = [
  {
    id: 'ima-01',
    displayName: 'Sara Bibi',
    src: '/assets/aistudio/Nupilan_20161211_1_15fb6f19.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_1.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-02',
    displayName: 'H. Ibwechaobi Devi',
    src: '/assets/aistudio/Nupilan_20161211_2_a6221bf1.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_2.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-03',
    displayName: 'Sougrakpam Ongbi Lakhi Devi',
    src: '/assets/aistudio/Nupilan_20161211_3_019d458d.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_3.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-04',
    displayName: 'R.K. Sanajaobi Devi',
    src: '/assets/aistudio/Nupilan_20161211_4_cb9a50d6.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_4.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-05',
    displayName: 'Maipakpi Devi',
    src: '/assets/aistudio/Nupilan_20161211_5_582c794d.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_5.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-06',
    displayName: 'Yumnam Tampak Devi',
    src: '/assets/aistudio/Nupilan_20161211_6_9b98c9ad.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_6.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-07',
    displayName: 'Leishangthem Ongbi Ibemhal Devi',
    src: '/assets/aistudio/Nupilan_20161211_7_70a4b096.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_7.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-08',
    displayName: 'Eigyabok Indumukhi Devi',
    src: '/assets/aistudio/Nupilan_20161211_8_3ac50d5c.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_8.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
    captionCorrectionRequestedByCommittee: true,
    originalCaptionName: 'Bamon Indumukhi Devi',
  },
  {
    id: 'ima-09',
    displayName: 'M. Ibemcha Devi',
    src: '/assets/aistudio/Nupilan_20161211_9_403c17ee.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_9.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-10',
    displayName: 'R.K. Sanatombi Devi',
    src: '/assets/aistudio/Nupilan_20161211_10_161f2d68.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_10.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-11',
    displayName: 'Ayekpam Ongbi Rajani Devi',
    src: '/assets/aistudio/Nupilan_20161211_11_400a0c6f.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_11.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-12',
    displayName: 'Laishram Leipaklei Devi',
    src: '/assets/aistudio/Nupilan_20161211_12_d7c96e4a.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_12.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-13',
    displayName: 'Wangkhem Kumari Devi',
    src: '/assets/aistudio/Nupilan_20161211_13_d9743db1.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_13.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-14',
    displayName: 'Laishram Amubi Devi',
    src: '/assets/aistudio/Nupilan_20161211_14_505e20dd.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_14.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-15',
    displayName: 'Khumukcham Ongbi Yaimabi Devi',
    src: '/assets/aistudio/Nupilan_20161211_15_413bc0d9.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_15.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-16',
    displayName: 'Eigyabok Chaonuhal Devi',
    src: '/assets/aistudio/Nupilan_20161211_16_2dcb7f7e.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_16.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
    captionCorrectionRequestedByCommittee: true,
    originalCaptionName: 'Bamon Chaonuhal Devi',
  },
  {
    id: 'ima-17',
    displayName: 'Wahengbam Tongou Devi',
    src: '/assets/aistudio/Nupilan_20161211_17_3ac9eb2b.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_17.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-18',
    displayName: 'Pebam Ongbi Chamu Devi',
    src: '/assets/aistudio/Nupilan_20161211_18_bd330658.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_18.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-19',
    displayName: 'Nongthombam Khongnang Devi',
    src: '/assets/aistudio/Nupilan_20161211_19_a2e53958.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_19.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-21',
    displayName: 'Pukhrambam Ibemhal Devi',
    src: '/assets/aistudio/Nupilan_20161211_21_f20aa3c9.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_21.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-22',
    displayName: 'Tongbram Sabi Devi',
    src: '/assets/aistudio/Nupilan_20161211_22_f2efe7de.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_22.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-23',
    displayName: 'Shamurailatpam Ongbi Chaonuhal Devi',
    src: '/assets/aistudio/Nupilan_20161211_23_0d6844f3.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_23.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
  {
    id: 'ima-24',
    displayName: 'Yengkhom Sabi Devi',
    src: '/assets/aistudio/Nupilan_20161211_24_7c193c99.webp',
    originalAsset: 'assets/archive/Nupilan_20161211_24.webp',
    width: 424,
    height: 637,
    attribution: 'E-Pao, supplied Nupi Lan archive photograph (2016 gallery)',
    publicationApproved: false,
  },
];
