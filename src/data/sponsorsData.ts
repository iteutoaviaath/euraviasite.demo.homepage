/**
 * Κείμενα, λογότυπα και IDs της σελίδας /sponsors.
 *
 * Η ιδέα: οι χορηγοί είναι οι "επιβάτες" της πτήσης μας. Κάθε κατηγορία είναι μια ζώνη
 * της καμπίνας, από το Stratosphere (πάνω από το αεροπλάνο) μέχρι τους Supporters.
 *
 * ➜ Νέος χορηγός: πρόσθεσέ τον στη λίστα `sponsors` της κατηγορίας του.
 * ➜ Χωρίς επαληθευμένο site: άφησε `url: ""` — η κάρτα δείχνει "Website σύντομα".
 * ➜ `contribution` άδειο → η κάρτα δείχνει "Θα συμπληρωθεί σύντομα".
 */
import { Armchair, Home, Mail, Send } from "lucide-react";

import aegean from "@/assets/img/sponsors/aegean.png";
import alexiosVavvas from "@/assets/img/sponsors/alexios_vavvas.png";
import apella from "@/assets/img/sponsors/apella.png";
import athensAirport from "@/assets/img/sponsors/athens_airport.png";
import athensFlyingWeek from "@/assets/img/sponsors/athens_flying_week.png";
import avek from "@/assets/img/sponsors/avek.png";
import axionEnergy from "@/assets/img/sponsors/axion_energy.png";
import cBass from "@/assets/img/sponsors/c_bass.png";
import cncSolutions from "@/assets/img/sponsors/cnc_solutions.png";
import easn from "@/assets/img/sponsors/easn.png";
import easyComposites from "@/assets/img/sponsors/easy_composites.png";
import fibermax from "@/assets/img/sponsors/fibermax.png";
import grobotronics from "@/assets/img/sponsors/grobotronics.png";
import inasco from "@/assets/img/sponsors/inasco.png";
import latsis from "@/assets/img/sponsors/latsis_en.png";
import nuevo from "@/assets/img/sponsors/nuevo.png";
import polymaker from "@/assets/img/sponsors/polymaker.png";
import raycap from "@/assets/img/sponsors/raycap.png";
import rcInnovations from "@/assets/img/sponsors/rc_innovations.png";
import semac from "@/assets/img/sponsors/semac.png";
import sevenHellas from "@/assets/img/sponsors/seven_hellas.png";
import stop from "@/assets/img/sponsors/stop.png";
import xlg from "@/assets/img/sponsors/xlg.png";

import { SECTION_IDS, type NavItem } from "./siteData";

/* ---------- IDs ---------- */
export const SPONSORS_SECTION_IDS = {
  cabin: "cabin",
  become: "become-a-sponsor",
} as const;

/** Τα links του liquid glass island σε αυτή τη σελίδα. */
export const SPONSORS_ISLAND_ITEMS: NavItem[] = [
  { id: "home", label: { en: "HOME", gr: "ΑΡΧΙΚΗ" }, href: `/#${SECTION_IDS.top}`, icon: Home },
  {
    id: SPONSORS_SECTION_IDS.cabin,
    label: { en: "CABIN", gr: "ΚΑΜΠΙΝΑ" },
    href: `#${SPONSORS_SECTION_IDS.cabin}`,
    icon: Armchair,
  },
  {
    id: SPONSORS_SECTION_IDS.become,
    label: { en: "BECOME A SPONSOR", gr: "ΓΙΝΕ ΧΟΡΗΓΟΣ" },
    href: `#${SPONSORS_SECTION_IDS.become}`,
    icon: Send,
  },
  {
    id: SECTION_IDS.contact,
    label: { en: "CONTACT", gr: "ΕΠΙΚΟΙΝΩΝΙΑ" },
    href: `#${SECTION_IDS.contact}`,
    icon: Mail,
  },
];

/* ---------- SEO / <head> ---------- */
export const sponsorsMeta = {
  title: "Sponsorships — EUROAVIA Athens",
  description:
    "Οι χορηγοί και οι υποστηρικτές της EUROAVIA Athens — και πώς μπορείς να γίνεις κι εσύ μέρος της πτήσης.",
};

/* ---------- Εισαγωγή ---------- */
export const sponsorsIntro = {
  kicker: "Flight EA-26 · Athens → The Sky",
  title: "Sponsorships",
  text: "Κάθε πτήση χρειάζεται επιβάτες που πιστεύουν στον προορισμό. Οι χορηγοί μας κάθονται στην καμπίνα μαζί μας — από το Stratosphere μέχρι το Boarding.",
  ctaLabel: "Γίνε χορηγός",
  /** Ετικέτες του χάρτη καμπίνας. */
  mapLabel: "Seat map",
  mapHint: "Πάτα μια ζώνη για να πας στους επιβάτες της.",
  noseLabel: "NOSE",
  tailLabel: "TAIL",
};

/* ---------- Κατηγορίες & χορηγοί ---------- */
export type Sponsor = {
  id: string;
  name: string;
  /** Λευκό λογότυπο σε διάφανο φόντο (src/assets/img/sponsors). */
  logo?: string;
  /** Επίσημη ιστοσελίδα. Άδειο → χωρίς link μέχρι να δοθεί επαληθευμένο URL. */
  url: string;
  /** Λίγα λόγια για τον χορηγό. */
  description: string;
  /** Από πότε συνεργαζόμαστε (π.χ. "03/2024"). */
  since: string;
  /** Τι προσέφερε στην ομάδα — μία γραμμή ανά προσφορά. */
  contribution: string[];
};

export type SponsorTier = {
  id: string;
  /** Κωδικός ζώνης στην καμπίνα (εμφανίζεται σαν "ZONE 0"). */
  zone: string;
  name: string;
  /** Μία φράση κάτω από τον τίτλο της κατηγορίας. */
  tagline: string;
  /** Χρώμα της κατηγορίας (CSS). */
  color: string;
  /**
   * Μέγεθος καρτών: "lg" = μία κάρτα ανά γραμμή, "md" = δύο, "sm" = μικρές κάρτες σε πλέγμα.
   * Όσο πιο ψηλά η κατηγορία, τόσο πιο μεγάλη η κάρτα.
   */
  size: "lg" | "md" | "sm";
  sponsors: Sponsor[];
};

/** Προσωρινή ημερομηνία μέχρι να επιβεβαιωθεί πότε ξεκίνησε η κάθε συνεργασία. */
const SINCE_TBD = "01/01";

export const SPONSOR_TIERS: SponsorTier[] = [
  {
    id: "stratosphere",
    zone: "0",
    name: "Stratosphere Partners",
    tagline: "Πάνω από τα σύννεφα — οι συνεργάτες που κρατούν όλη την πτήση στον αέρα.",
    color: "var(--plasma)",
    size: "lg",
    sponsors: [
      {
        id: "avek",
        name: "AVEK",
        logo: avek,
        url: "https://avek.gr/",
        description: "Ελληνική εταιρεία και βασικός συνεργάτης της ομάδας.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "axion-energy",
        name: "Axion Energy",
        logo: axionEnergy,
        url: "https://www.axionenergysa.gr",
        description:
          "Τεχνική εταιρεία κατασκευών και ανάπτυξης (Technical-Constructions & Development SA).",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "latsis-foundation",
        name: "John S. Latsis Public Benefit Foundation",
        logo: latsis,
        url: "https://www.latsis-foundation.org/eng",
        description:
          "Κοινωφελές Ίδρυμα Ιωάννη Σ. Λάτση — στηρίζει μη κερδοσκοπικές πρωτοβουλίες σε παιδεία, πολιτισμό και κοινωνία.",
        since: SINCE_TBD,
        contribution: [],
      },
    ],
  },
  {
    id: "first-class",
    zone: "1",
    name: "First Class Partners",
    tagline: "Η πρώτη σειρά της καμπίνας — περιμένει τους πρώτους της επιβάτες.",
    color: "oklch(0.83 0.12 85)",
    size: "md",
    sponsors: [],
  },
  {
    id: "business",
    zone: "2",
    name: "Business Partners",
    tagline: "Συνεργάτες που φέρνουν τεχνογνωσία και πόρους σε κάθε project.",
    color: "var(--thrust)",
    size: "md",
    sponsors: [
      {
        id: "apella",
        name: "APELLA",
        logo: apella,
        url: "",
        description:
          "Ελληνική εταιρεία συντήρησης αεροσκαφών και αεροπορικών υπηρεσιών (Aviation Products & Services).",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "nuevo",
        name: "Nuevo",
        logo: nuevo,
        url: "",
        description: "Nuevo — empowering evolution.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "raycap",
        name: "Raycap",
        logo: raycap,
        url: "https://www.raycap.com/",
        description:
          "Διεθνής κατασκευαστής λύσεων προστασίας από υπερτάσεις και εξοπλισμού τηλεπικοινωνιών.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "semac",
        name: "SEMAC Group",
        logo: semac,
        url: "http://www.semac.gr/",
        description: "Ελληνικός όμιλος βιομηχανικού αυτοματισμού και εξοπλισμού.",
        since: SINCE_TBD,
        contribution: [],
      },
    ],
  },
  {
    id: "premium",
    zone: "3",
    name: "Premium Partners",
    tagline: "Συνεργάτες από τον χώρο της αεροπορίας που μας ανοίγουν τον δρόμο προς τον διάδρομο.",
    color: "oklch(0.75 0.14 300)",
    size: "md",
    sponsors: [
      {
        id: "athens-airport",
        name: "Athens International Airport",
        logo: athensAirport,
        url: "https://www.aia.gr/",
        description: "Ο Διεθνής Αερολιμένας Αθηνών «Ελευθέριος Βενιζέλος».",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "c-bass",
        name: "C-BASS",
        logo: cBass,
        url: "",
        description: "C-BASS — empowering aviation.",
        since: SINCE_TBD,
        contribution: [],
      },
    ],
  },
  {
    id: "boarding",
    zone: "4",
    name: "Boarding Partners",
    tagline: "Όσοι μας βοήθησαν να επιβιβαστούμε στην επόμενη πτήση.",
    color: "oklch(0.85 0.02 250)",
    size: "md",
    sponsors: [
      {
        id: "aegean",
        name: "Aegean Airlines",
        logo: aegean,
        url: "https://en.aegeanair.com",
        description: "Η μεγαλύτερη ελληνική αεροπορική εταιρεία.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "alexios-vavvas",
        name: "Alexios Vavvas",
        logo: alexiosVavvas,
        url: "",
        description: "Ιδιώτης υποστηρικτής της ομάδας.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "fibermax",
        name: "Fibermax",
        logo: fibermax,
        url: "",
        description: "Προμηθευτής προηγμένων σύνθετων υλικών (ίνες άνθρακα, υφάσματα).",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "stop",
        name: "STOP",
        logo: stop,
        url: "https://www.stop.gr/",
        description: "Εξοπλισμός ατομικής προστασίας (Personal Protective Equipment).",
        since: SINCE_TBD,
        contribution: [],
      },
    ],
  },
  {
    id: "supporters",
    zone: "5",
    name: "Supporters",
    tagline: "Κάθε υποστήριξη μετράει — από ένα εργαλείο μέχρι μια ευκαιρία.",
    color: "oklch(0.7 0.03 255)",
    size: "sm",
    sponsors: [
      {
        id: "athens-flying-week",
        name: "Athens Flying Week",
        logo: athensFlyingWeek,
        url: "https://www.athensflyingweek.gr/",
        description: "Η μεγαλύτερη αεροπορική επίδειξη της Ελλάδας.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "cnc-solutions",
        name: "CNC Solutions",
        logo: cncSolutions,
        url: "",
        description: "Μηχανουργείο ακριβείας CNC με πιστοποίηση ISO.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "easn",
        name: "EASN Conference",
        logo: easn,
        url: "https://easn.net/",
        description:
          "European Aeronautics Science Network — ευρωπαϊκό δίκτυο αεροναυπηγικής έρευνας.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "easy-composites",
        name: "Easy Composites",
        logo: easyComposites,
        url: "https://www.easycomposites.co.uk/",
        description: "Προμηθευτής υλικών και εξοπλισμού για σύνθετα υλικά.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "grobotronics",
        name: "Grobotronics",
        logo: grobotronics,
        url: "https://grobotronics.com/",
        description: "Ελληνικό κατάστημα ηλεκτρονικών και ρομποτικής.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "inasco",
        name: "INASCO",
        logo: inasco,
        url: "https://www.inasco.com/",
        description:
          "Ελληνική εταιρεία σύνθετων και μεταλλικών κατασκευών για αεροναυπηγική και διάστημα.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "polymaker",
        name: "Polymaker",
        logo: polymaker,
        url: "https://polymaker.com/",
        description: "Κατασκευαστής υλικών (filament) για 3D εκτύπωση.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "rc-innovations",
        name: "RC Innovations",
        logo: rcInnovations,
        url: "",
        description: "Υποστηρικτής της ομάδας στο χώρο των RC μοντέλων.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "seven-hellas",
        name: "Seven Hellas",
        logo: sevenHellas,
        url: "",
        description: "Υποστηρικτής της ομάδας.",
        since: SINCE_TBD,
        contribution: [],
      },
      {
        id: "xlg",
        name: "XLG",
        logo: xlg,
        url: "",
        description: "Επιγραφές, κατασκευές και ψηφιακές εκτυπώσεις μεγάλου μεγέθους.",
        since: SINCE_TBD,
        contribution: [],
      },
    ],
  },
];

/** Ετικέτες των καρτών (boarding pass). */
export const boardingPassText = {
  passenger: "Passenger",
  seat: "Seat",
  since: "Partner since",
  zone: "Zone",
  about: "Λίγα λόγια",
  contribution: "Τι προσέφερε",
  contributionTbd: "Θα συμπληρωθεί σύντομα.",
  website: "Website",
  websiteTbd: "Website σύντομα",
  opensNewTab: "(ανοίγει σε νέα καρτέλα)",
  seatsLabel: (n: number) => (n === 1 ? "1 θέση" : `${n} θέσεις`),
  /** Κάρτα για άδεια κατηγορία (π.χ. First Class). */
  emptySeatTitle: "Η θέση είναι ελεύθερη",
  emptySeatText: "Γίνε ο πρώτος μας First Class Partner.",
  emptySeatCta: "Κράτησε τη θέση",
};

/* ---------- Φόρμα "Γίνε χορηγός" (μόνο UI — δεν στέλνει ακόμα) ---------- */
export const becomeSponsorText = {
  kicker: "Check-in",
  title: "Γίνε χορηγός",
  text: "Θέλεις να πετάξεις μαζί μας; Συμπλήρωσε τη φόρμα και η ομάδα marketing θα επικοινωνήσει μαζί σου για να βρούμε την κατάλληλη θέση.",
  fields: {
    company: { label: "Επωνυμία εταιρείας", placeholder: "π.χ. Aerospace Hellas SA" },
    name: { label: "Ονοματεπώνυμο", placeholder: "Το όνομά σου" },
    email: { label: "Email", placeholder: "name@company.com" },
    phone: { label: "Τηλέφωνο", placeholder: "+30 …" },
    website: { label: "Ιστοσελίδα", placeholder: "https://" },
    tier: { label: "Ποια θέση σε ενδιαφέρει;", unsure: "Δεν ξέρω ακόμα" },
    message: {
      label: "Μήνυμα",
      placeholder:
        "Πες μας λίγα λόγια για την εταιρεία σου και πώς θα ήθελες να στηρίξεις την ομάδα.",
    },
  },
  optional: "προαιρετικό",
  submit: "Κράτηση θέσης",
  /** Εμφανίζεται όταν πατηθεί το κουμπί — η φόρμα δεν είναι ακόμα συνδεδεμένη. */
  notActive: "Η φόρμα δεν είναι ακόμη ενεργή. Μέχρι τότε, γράψε μας στο",
  /** Πλευρικό "εισιτήριο" δίπλα στη φόρμα. */
  ticket: {
    flight: "EA-26",
    from: "ATH",
    fromLabel: "Athens",
    to: "SKY",
    toLabel: "The Sky",
    gate: "Gate",
    gateValue: "NTUA",
    boarding: "Boarding",
    boardingValue: "Now",
  },
};
