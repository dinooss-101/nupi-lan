export type ProgrammePhase = 'ceremony' | 'sports' | 'closing';

export interface ProgrammeItem {
  readonly timeIST: string;
  readonly displayTimeIST: string;
  readonly id: string;
  readonly label: string;
  readonly phase: ProgrammePhase;
  readonly note?: string;
}

export interface CompetitionCategory {
  readonly id:
    | 'women-marathon-18-u40'
    | 'women-marathon-over40'
    | 'men-marathon-open'
    | 'women-tug-of-war';
  readonly label: string;
  readonly timeDisplayIST: string;
  readonly printedRule: string;
  readonly proposedMinAgeInclusive?: number;
  readonly proposedMaxAgeExclusive?: number;
  readonly proposedMinAgeExclusive?: number;
  readonly minimumAge: number | null;
  readonly teamSize: number | null;
  readonly registrationEnabled: boolean;
  readonly ruleApproved: boolean;
  readonly clarificationPending: string;
}

export interface PublicationGateItem {
  readonly key: keyof PublicationGates;
  readonly label: string;
  readonly status: 'pending' | 'approved';
  readonly detail: string;
}

export interface PublicationGates {
  readonly archiveRightsApproved: boolean;
  readonly captionVerificationApproved: boolean;
  readonly age40Resolved: boolean;
  readonly ageReferenceDateApproved: boolean;
  readonly hostEligibilityApproved: boolean;
  readonly contactApproved: boolean;
  readonly venuePinApproved: boolean;
  readonly privacyApproved: boolean;
}

export interface EventConfig {
  readonly eventId: 'delhi-nupi-lan-2026';
  readonly title: string;
  readonly tagline: string;
  readonly date: string;
  readonly displayDate: string;
  readonly timeZone: 'Asia/Kolkata';
  readonly startAt: string;
  readonly lastProgrammeStartAt: string;
  readonly endAt: string | null;
  readonly anniversary: number;
  readonly venue: {
    readonly name: string;
    readonly address: string;
    readonly plusCode: string;
    readonly coordinates: {
      readonly lat: number;
      readonly lng: number;
    };
    readonly confirmed: boolean;
    readonly mapsUrl: string | null;
  };
  readonly organiser: {
    readonly shortName: string;
    readonly fullName: string;
  };
  readonly poweredBy: readonly {
    readonly shortName: string;
    readonly fullName: string;
  }[];
  readonly designCredit: string;
  readonly refreshmentsAcknowledgment: {
    readonly sponsorName: string;
    readonly text: string;
    readonly approved: boolean;
  };
  readonly registration: {
    readonly open: boolean;
    readonly mode: 'disabled' | 'native' | 'google-form';
    readonly closeAt: string | null;
    readonly fallbackFormUrl: string | null;
    readonly privacyApproved: boolean;
    readonly consentVersion: string | null;
    readonly minorsAllowed: boolean;
    readonly guestCountMax: number | null;
  };
  readonly contacts: {
    readonly approved: boolean;
    /** Never exposed publicly until committee verifies ownership & consent */
    readonly publicNumbers: readonly string[];
    readonly whatsappNumber: string | null;
  };
  readonly competitions: readonly CompetitionCategory[];
  readonly programme: readonly ProgrammeItem[];
  readonly publicationGates: PublicationGates;
}

/**
 * Canonical typed event configuration governed by event.seed.json
 * and the supplied printed programme (assets/reference/programme.webp).
 * Unapproved contacts, prizes, venue pin, and sponsor lines are strictly withheld.
 */
export const EVENT_CONFIG: EventConfig = {
  eventId: 'delhi-nupi-lan-2026',
  title: '4th Delhi Nupi Lan Observation',
  tagline: 'Their courage lives in us.',
  date: '2026-12-12',
  displayDate: 'Saturday, 12 December 2026',
  timeZone: 'Asia/Kolkata',
  startAt: '2026-12-12T10:00:00+05:30',
  lastProgrammeStartAt: '2026-12-12T15:00:00+05:30',
  endAt: null,
  anniversary: 87,
  venue: {
    name: 'Polo Ground, Delhi University',
    address: 'M5VX+MXX, Police Ground, Kingsway Camp, GTB Nagar, Delhi, 110009',
    plusCode: 'M5VX+MXX',
    coordinates: {
      lat: 28.694249,
      lng: 77.1999983,
    },
    confirmed: true,
    mapsUrl: 'https://maps.app.goo.gl/jMRM7NmNkiN83x5H9',
  },
  organiser: {
    shortName: 'NUPI Delhi',
    fullName: 'Ningols United Progressive Initiative (NUPI Delhi)',
  },
  poweredBy: [
    {
      shortName: 'DMCC',
      fullName: 'Delhi Meetei Co-ordinating Committee',
    },
    {
      shortName: 'MSAD',
      fullName: "Manipur Students' Association Delhi",
    },
    {
      shortName: 'Meitei Heritage',
      fullName: 'Meitei Heritage',
    },
  ],
  designCredit: 'Designed by DMCC Team',
  refreshmentsAcknowledgment: {
    sponsorName: 'Wari',
    text: 'Refreshments partly sponsored by Wari',
    approved: true,
  },
  registration: {
    open: false,
    mode: 'disabled',
    closeAt: null,
    fallbackFormUrl: null,
    privacyApproved: false,
    consentVersion: null,
    minorsAllowed: false,
    guestCountMax: null,
  },
  contacts: {
    approved: false,
    publicNumbers: [],
    whatsappNumber: null,
  },
  competitions: [
    {
      id: 'women-marathon-18-u40',
      label: 'Mini Marathon for Women (18 yrs – below 40 yrs)',
      timeDisplayIST: '11:00 AM IST',
      printedRule: '18 yrs – below 40 yrs',
      proposedMinAgeInclusive: 18,
      proposedMaxAgeExclusive: 40,
      minimumAge: 18,
      teamSize: null,
      registrationEnabled: false,
      ruleApproved: false,
      clarificationPending:
        'Scheduled at 11:00 AM IST alongside the companion women’s mini marathon. Final reporting, bib allocation, and category placement are confirmed by organisers at check-in.',
    },
    {
      id: 'women-marathon-over40',
      label: 'Mini Marathon for Women (above 40 yrs)',
      timeDisplayIST: '11:00 AM IST',
      printedRule: 'above 40 yrs',
      proposedMinAgeExclusive: 40,
      minimumAge: null,
      teamSize: null,
      registrationEnabled: false,
      ruleApproved: false,
      clarificationPending:
        'Scheduled at 11:00 AM IST alongside the first women’s mini marathon. Final reporting, bib allocation, and category placement are confirmed by organisers at check-in.',
    },
    {
      id: 'men-marathon-open',
      label: 'Male Mini-Marathon (Open)',
      timeDisplayIST: '12:15 PM IST',
      printedRule: 'Open',
      minimumAge: null,
      teamSize: null,
      registrationEnabled: false,
      ruleApproved: false,
      clarificationPending:
        'Open community race starting at 12:15 PM IST. Participant check-in and event-day guidelines are confirmed by organisers prior to race start.',
    },
    {
      id: 'women-tug-of-war',
      label: 'Tug of War for Women',
      timeDisplayIST: '12:45 PM IST',
      printedRule: 'Women',
      minimumAge: null,
      teamSize: null,
      registrationEnabled: false,
      ruleApproved: false,
      clarificationPending:
        'Team competition starting at 12:45 PM IST. Team roster guidelines and court reporting are coordinated by organisers at the ground.',
    },
  ],
  programme: [
    {
      timeIST: '10:00',
      displayTimeIST: '10:00 AM',
      id: 'arrival',
      label: 'Arrival of Guests',
      phase: 'ceremony',
    },
    {
      timeIST: '10:15',
      displayTimeIST: '10:15 AM',
      id: 'welcome',
      label: 'Welcome & Keynote Address',
      phase: 'ceremony',
    },
    {
      timeIST: '10:20',
      displayTimeIST: '10:20 AM',
      id: 'song',
      label: 'Opening Song',
      phase: 'ceremony',
    },
    {
      timeIST: '10:30',
      displayTimeIST: '10:30 AM',
      id: 'tribute',
      label: 'Floral Tribute',
      phase: 'ceremony',
    },
    {
      timeIST: '11:00',
      displayTimeIST: '11:00 AM',
      id: 'women-marathon-18-u40',
      label: 'Mini Marathon for Women (18 yrs – below 40 yrs)',
      phase: 'sports',
    },
    {
      timeIST: '11:00',
      displayTimeIST: '11:00 AM',
      id: 'women-marathon-over40',
      label: 'Mini Marathon for Women (above 40 yrs)',
      phase: 'sports',
    },
    {
      timeIST: '12:15',
      displayTimeIST: '12:15 PM',
      id: 'men-marathon-open',
      label: 'Male Mini-Marathon (Open)',
      phase: 'sports',
    },
    {
      timeIST: '12:45',
      displayTimeIST: '12:45 PM',
      id: 'women-tug-of-war',
      label: 'Tug of War for Women',
      phase: 'sports',
    },
    {
      timeIST: '13:15',
      displayTimeIST: '01:15 PM',
      id: 'guest-speech',
      label: 'Speech by Special Guests',
      phase: 'closing',
    },
    {
      timeIST: '14:00',
      displayTimeIST: '02:00 PM',
      id: 'prizes',
      label: 'Prize Distribution',
      phase: 'closing',
    },
    {
      timeIST: '15:00',
      displayTimeIST: '03:00 PM',
      id: 'thanks',
      label: 'Vote of Thanks',
      phase: 'closing',
      note: 'Scheduled start of closing vote of thanks; event end time not fixed.',
    },
  ],
  publicationGates: {
    archiveRightsApproved: false,
    captionVerificationApproved: false,
    age40Resolved: false,
    ageReferenceDateApproved: false,
    hostEligibilityApproved: false,
    contactApproved: false,
    venuePinApproved: true,
    privacyApproved: false,
  },
};

export const RELEASE_GATE_ITEMS: readonly PublicationGateItem[] = [
  {
    key: 'age40Resolved',
    label: 'Age 40 category boundary',
    status: EVENT_CONFIG.publicationGates.age40Resolved ? 'approved' : 'pending',
    detail:
      'Clarify assignment for applicants aged exactly 40 between "18 yrs – below 40 yrs" and "above 40 yrs", plus men’s minimum age and tug-of-war team size.',
  },
  {
    key: 'ageReferenceDateApproved',
    label: 'Age calculation date & minor policy',
    status: EVENT_CONFIG.publicationGates.ageReferenceDateApproved ? 'approved' : 'pending',
    detail:
      'Confirm age reference date (proposed: 12 December 2026) and whether minors are permitted online with guardian consent.',
  },
  {
    key: 'venuePinApproved',
    label: 'Exact Delhi venue entrance & map pin',
    status: EVENT_CONFIG.publicationGates.venuePinApproved ? 'approved' : 'pending',
    detail:
      'Confirmed via approved Google Maps venue pin (Polo Ground, Delhi University, M5VX+MXX, Kingsway Camp, GTB Nagar, Delhi 110009).',
  },
  {
    key: 'contactApproved',
    label: 'Public contact numbers & WhatsApp consent',
    status: EVENT_CONFIG.publicationGates.contactApproved ? 'approved' : 'pending',
    detail:
      'Verify ownership, transcription, and public publication consent for the three printed flyer phone numbers before publishing tel/WhatsApp links.',
  },
  {
    key: 'privacyApproved',
    label: 'Privacy notice, retention & Sheet setup',
    status: EVENT_CONFIG.publicationGates.privacyApproved ? 'approved' : 'pending',
    detail:
      'Committee approval of privacy wording, retention schedule (proposed 30 days post-event), owner-controlled private Sheet, and registration deadline.',
  },
  {
    key: 'archiveRightsApproved',
    label: 'Archival reproduction permissions',
    status: EVENT_CONFIG.publicationGates.archiveRightsApproved ? 'approved' : 'pending',
    detail:
      'Confirm public reproduction rights for the 23 archival portraits and 4 historical scene photographs (E-Pao 2016 gallery).',
  },
  {
    key: 'captionVerificationApproved',
    label: 'Archival caption verification',
    status: EVENT_CONFIG.publicationGates.captionVerificationApproved ? 'approved' : 'pending',
    detail:
      'Final committee confirmation of all 23 portrait captions, including the two committee-requested corrections (Eigyabok Indumukhi Devi and Eigyabok Chaonuhal Devi).',
  },
  {
    key: 'hostEligibilityApproved',
    label: 'Hosting, sponsor & competition prize sign-off',
    status: EVENT_CONFIG.publicationGates.hostEligibilityApproved ? 'approved' : 'pending',
    detail:
      'Firebase Spark static Hosting ($0) and Wari refreshments sponsor approved; cash prize publication and registration form URL / Google Sheets endpoint pending.',
  },
];
