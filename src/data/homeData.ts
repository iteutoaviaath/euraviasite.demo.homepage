/**
 * Όλα τα κείμενα, οι λεζάντες και οι εικόνες της αρχικής σελίδας.
 * Κάθε export αντιστοιχεί σε ένα section του pages/HomePage.
 */
import { Award, Cpu, Eye, Plane, Radar, ScanSearch, Users, type LucideIcon } from "lucide-react";

import hermes8Img from "@/assets/img/hermes_8.webp";
import hermesGlider from "@/assets/img/hermes_glider.jpg";
import quadImg from "@/assets/img/quad_dusk.jpg";
import euroaviaLogo from "@/assets/img/euroavia_international_logo.svg";
import teamImg from "@/assets/img/team_acc.webp";
import nfcImg from "@/assets/img/nfc_hamburg.jpg";
import workshopImg from "@/assets/img/workshop.webp";
import rocketsImg from "@/assets/img/events_rockets.jpg";
import conferenceImg from "@/assets/img/conference.jpg";
import Aegean_Airlines2020 from "@/assets/img/Aegean_Airlines2020.png";
import athens_airport from "@/assets/img/athens_airport.jpg";
import avek from "@/assets/img/avekpng.png";
import succit from "@/assets/img/succit.png";
import stopPng from "@/assets/img/stop.png";
import axion_energy from "@/assets/img/axion_energy.jpg";
import cnc_training from "@/assets/img/cnc_training.png";
import airbus from "@/assets/img/AIRBUS.png";
import heroVideo from "@/assets/img/team-hero.mp4";
import heroVideoWebM from "@/assets/img/team-hero.webm";
import heroPoster from "@/assets/img/hero-poster.webp";

import { SECTION_IDS } from "./siteData";

/** Κείμενο με ένα τονισμένο κομμάτι: before + highlight + after. */
export type HighlightedText = { before?: string; highlight: string; after?: string };

/** "thrust" = πορτοκαλί, "plasma" = γαλάζιο. */
export type Theme = "thrust" | "plasma";

/* ---------- SEO / <head> ---------- */
export const homeMeta = {
  title: "EUROAVIA Athens — Σχεδιάζουμε UAV & αυτόνομα drones",
  description:
    "Ο Σύλλογος Αεροδιαστημικής του ΕΜΠ. Σχεδιάζουμε, κατασκευάζουμε και πετάμε μη επανδρωμένα αεροσκάφη: το HERMES VIII και ένα αυτόνομο quadcopter για διεθνείς διαγωνισμούς.",
  ogTitle: "EUROAVIA Athens — UAV & αυτόνομα drones",
  ogDescription: "HERMES VIII, The Quad Project και 20 χρόνια διεθνών διαγωνισμών αεροναυπηγικής.",
};

/* ---------- Hero Canvas (βίντεο) ---------- */
export const heroCanvasData = {
  id: SECTION_IDS.top,
  videoMp4: heroVideo,
  videoWebM: heroVideoWebM,
  poster: heroPoster,
  posterAlt: "EUROAVIA Athens Team",
  kicker: "EUROAVIA ATHENS",
  title: "Designing the Future of Flight",
};

/* ---------- Hero ---------- */
export const heroData = {
  id: SECTION_IDS.top,
  projectsId: SECTION_IDS.projects,
  kicker: "Mission control · Season 2026",
  title: { before: "We design ", highlight: "anything that flies" } satisfies HighlightedText,
  organization: "Σύλλογος Αεροδιαστημικής του Εθνικού Μετσόβιου Πολυτεχνείου",
  subtitle: "Σχεδιάζουμε, κατασκευάζουμε και πετάμε μη επανδρωμένα αεροσκάφη (UAV).",
  crafts: [
    {
      name: "HERMES VIII",
      tag: "Fixed-wing UAV",
      stat: "Air Cargo Challenge 2026",
      img: hermes8Img,
      // Το αεροπλάνο είναι στο κάτω μέρος της φωτό → εστίαση χαμηλά, ώστε να φαίνεται σε μεγάλα παράθυρα
      imgPosition: "50% 100%",
      desc: "Ηλεκτρικό μη επανδρωμένο αεροσκάφος υψηλής απόδοσης, σχεδιασμένο για μέγιστο ωφέλιμο φορτίο.",
      targetId: SECTION_IDS.hermes,
      theme: "thrust",
    },
    {
      name: "THE QUAD",
      tag: "Autonomous drone · NEW",
      stat: "Στόχος · IMAV 2027",
      img: quadImg,
      desc: "Αυτόνομο quadcopter με computer vision, SLAM και LiDAR. Χωρίς πιλότο. Χωρίς τηλεχειριστήριο.",
      targetId: SECTION_IDS.quad,
      theme: "plasma",
    },
  ] satisfies {
    name: string;
    tag: string;
    stat: string;
    img: string;
    /** Ποιο σημείο της φωτό μένει ορατό όταν κόβεται (CSS object-position). Default: κέντρο. */
    imgPosition?: string;
    desc: string;
    targetId: string;
    theme: Theme;
  }[],
};

/* ---------- Stats ---------- */
export const statsData: { value: string; label: string }[] = [
  { value: "1959", label: "Ίδρυση EUROAVIA" },
  { value: "2006", label: "Ίδρυση Athens LG" },
  { value: "53", label: "Ενεργά μέλη" },
  { value: "40+", label: "Συνεργαζόμενα παραρτήματα" },
];

/* ---------- About ---------- */
export const aboutData = {
  id: SECTION_IDS.about,
  kicker: "Who we are",
  title: "Η Ευρωπαϊκή Ένωση Φοιτητών Αεροδιαστημικής στο ΕΜΠ",
  subtitle:
    "Είμαστε το τοπικό παράρτημα του πανευρωπαϊκού συλλόγου αεροδιαστημικής EUROAVIA, με έδρα το ΕΜΠ, και 100 ενεργά μέλη με διαφορετικό ακαδημαϊκό υπόβαθρο.",
  /** Σύντομα στοιχεία του παραρτήματος (κάρτες κάτω από το κείμενο). */
  facts: [
    { value: "ΕΜΠ", label: "Αθήνα, Ελλάδα" },
    { value: "2006", label: "Ίδρυση" },
    { value: "100", label: "Ενεργά μέλη" },
  ] satisfies { value: string; label: string }[],
  /** Επόμενοι στόχοι της ομάδας (λίστα με τα πορτοκαλί εικονίδια). */
  pillars: [
    {
      icon: Plane,
      title: "BMFA Payload Challenge 2027",
      text: "Με νέο αεροσκάφος: το HERMES IX.",
    },
    {
      icon: Cpu,
      title: "IMAV Contest & Conference",
      text: "Με το αυτόνομο quadcopter.",
    },
    {
      icon: Users,
      title: "Marketing Event",
      text: "Παρουσιάζουμε την ομάδα και τα project μας σε χορηγούς και συνεργάτες.",
    },
  ] satisfies { icon: LucideIcon; title: string; text: string }[],
  image: teamImg,
  imageAlt: "Η ομάδα στο Air Cargo Challenge",
  international: {
    /** Σήμα της EUROAVIA (χωρίς την υπογραφή «Athens» του παραρτήματος). */
    logo: euroaviaLogo,
    logoAlt: "EUROAVIA International",
    kicker: "EUROAVIA International",
    title: "Μέρος ενός ευρωπαϊκού δικτύου από το 1959",
    text: "Η EUROAVIA είναι η Ευρωπαϊκή Ένωση Φοιτητών Αεροδιαστημικής: ένας μη κερδοσκοπικός, εθελοντικός οργανισμός που ενώνει φοιτητές με πάθος για την αεροδιαστημική σε περισσότερα από 40 παραρτήματα σε όλη την Ευρώπη. Μέσα από διεθνή συνέδρια, workshops, ανταλλαγές και διαγωνισμούς, γεφυρώνει τα πανεπιστήμια με τη βιομηχανία και φέρνει κοντά την επόμενη γενιά μηχανικών.",
    stats: [
      { value: "4000+", label: "Members" },
      { value: "60+", label: "Years" },
      { value: "40+", label: "Affiliated Societies" },
      { value: "16", label: "Countries" },
    ],
  },
};

/* ---------- The Quad ---------- */
export const quadData = {
  id: SECTION_IDS.quad,
  kicker: "New in 2027 · The Quad Project",
  title: { before: "Ένα ", highlight: "αυτόνομο", after: " quadcopter" } satisfies HighlightedText,
  subtitle:
    "Χρησιμοποιώντας computer vision, αλγορίθμους αυτόνομης πλοήγησης και αυτόματο έλεγχο, δημιουργούμε ένα drone που ολοκληρώνει έξυπνες αποστολές χωρίς καμία παρέμβαση πιλότου.",
  image: quadImg,
  imageAlt: "Το quadcopter σε πτήση",
  recLabel: "● REC · AUTONOMOUS",
  tagline: {
    before: "No pilot. No remote. ",
    highlight: "No interference.",
  } satisfies HighlightedText,
  tasks: [
    {
      icon: ScanSearch,
      title: "Τεχνική επιθεώρηση",
      text: "Πτήση γύρω από γέφυρες, πύργους και ανεμογεννήτριες με λήψη εικόνας που χρειάζεται ο μηχανικός.",
    },
    {
      icon: Radar,
      title: "Αποφυγή εμποδίων",
      text: "Ζωντανός 3D χάρτης του περιβάλλοντος και επανασχεδιασμός διαδρομής εν πτήσει.",
    },
    {
      icon: Eye,
      title: "Ανίχνευση ανθρώπων",
      text: "Αναγνώριση και γεωεντοπισμός ατόμων από αέρος — η βάση κάθε αποστολής έρευνας & διάσωσης.",
    },
  ] satisfies { icon: LucideIcon; title: string; text: string }[],
  steps: [
    {
      number: "01",
      title: "Perception",
      text: "Stereo κάμερες, 3D LiDAR και laser rangefinder σε ένα ζωντανό μοντέλο του κόσμου.",
    },
    {
      number: "02",
      title: "Navigation",
      text: "SLAM και path planning — ακόμη και χωρίς GPS, σε εσωτερικούς χώρους.",
    },
    {
      number: "03",
      title: "Control",
      text: "Ο flight controller κλείνει τον βρόχο εκατοντάδες φορές το δευτερόλεπτο.",
    },
  ],
};

/* ---------- HERMES ---------- */
export const hermesData = {
  id: SECTION_IDS.hermes,
  kicker: "Fixed-wing",
  title: { before: "Η γενιά ", highlight: "HERMES" } satisfies HighlightedText,
  subtitle:
    "Από το 2011 σχεδιάζουμε μια σειρά ηλεκτρικών UAV. Το HERMES VII έφερε την 3η θέση στο New Flying Competition του Αμβούργου — η πιο περήφανη στιγμή μας.",
  mainImage: nfcImg,
  mainImageAlt: "HERMES VII στο NFC Hamburg",
  award: { icon: Award, label: "3η θέση · NFC 2025" },
  awardText:
    "Διαγωνισμός αφιερωμένος στην περιβαλλοντικά φιλική πτήση, με στόχους την απόδοση και τον όγκο φορτίου.",
  secondaryImage: hermesGlider,
  secondaryImageAlt: "HERMES σε πτήση",
  acc: {
    kicker: "Air Cargo Challenge",
    title: "Ο σταθερός μας στόχος",
    points: [
      { label: "Τι είναι:", text: "Διεθνής διαγωνισμός αεροναυπηγικής κάθε δύο χρόνια." },
      { label: "Η αποστολή:", text: "Μέγιστο ωφέλιμο φορτίο σε συγκεκριμένη διαδρομή." },
      { label: "Η εφαρμογή:", text: "Μεταφορά ιατρικού υλικού έκτακτης ανάγκης με ηλεκτρικό UAV." },
    ],
  },
};

/* ---------- History ---------- */
export const historyData = {
  id: SECTION_IDS.history,
  kicker: "Flight log · 2006 → 2026",
  title: "Η τροχιά μας",
  /** highlight: true → τονίζεται με πορτοκαλί (π.χ. βάθρο). */
  items: [
    { year: "2026", event: "ACC · Stuttgart", result: "HERMES VIII — 17η θέση" },
    { year: "2025", event: "NFC · Hamburg", result: "HERMES VII — 3η θέση 🏆", highlight: true },
    { year: "2024", event: "ACC · Aachen", result: "HERMES VI — 14η θέση" },
    { year: "2023", event: "FoWo · Athens", result: "Διοργάνωση διεθνούς event" },
    { year: "2022", event: "ACC · Munich", result: "HERMES V — νέες τεχνικές σχεδίασης" },
    { year: "2019", event: "Satellites Symposium", result: "Διοργάνωση διεθνούς event" },
    { year: "2017", event: "ACC · Zagreb", result: "HERMES III — 14η θέση" },
    { year: "2013", event: "ACC · Covilhã", result: "HERMES II — 9η θέση" },
    { year: "2011", event: "ACC · Stuttgart", result: "HERMES I — 10η θέση" },
    { year: "2006", event: "Ίδρυση", result: "Από φοιτητές του ΕΜΠ" },
  ] satisfies { year: string; event: string; result: string; highlight?: boolean }[],
};

/* ---------- News ---------- */
export const newsData = {
  id: SECTION_IDS.news,
  title: { before: "Τα ", highlight: "νέα", after: " μας" } satisfies HighlightedText,
  items: [
    {
      img: nfcImg,
      date: "2025",
      tag: "Διαγωνισμοί",
      title: "3η θέση στο New Flying Competition με το HERMES VII",
    },
    {
      img: quadImg,
      date: "2026",
      tag: "Projects",
      title: "Ξεκινά το The Quad Project: το πρώτο μας αυτόνομο drone",
    },
    {
      img: teamImg,
      date: "2026",
      tag: "Διαγωνισμοί",
      title: "Στο Air Cargo Challenge της Στουτγάρδης με το HERMES VIII",
    },
    {
      img: workshopImg,
      date: "2026",
      tag: "Δράσεις",
      title: "Νέα workshops σχεδίασης και κατασκευής UAV",
    },
    {
      img: conferenceImg,
      date: "2026",
      tag: "Χορηγίες",
      title: "Ανοίγουν τα πακέτα χορηγίας για τη σεζόν 2026–27",
    },
    {
      img: rocketsImg,
      date: "2027",
      tag: "Στόχοι",
      title: "Προς το BMFA Payload Challenge και το IMAV 2027",
    },
  ],
};

/* ---------- Sponsors ---------- */
export type Sponsor = {
  id: string;
  name: string;
  /** Κρατιέται για τη μελλοντική σελίδα /sponsors. */
  tier: string;
  /**
   * Επίσημη ιστοσελίδα του χορηγού (ανοίγει σε νέα καρτέλα).
   * Άδειο string → το logo εμφανίζεται χωρίς σύνδεσμο μέχρι να δοθεί επαληθευμένο URL.
   */
  url: string;
  description?: string;
  /** Αν λείπει, εμφανίζεται το όνομα του χορηγού σαν κείμενο. */
  logo?: string;
  /** true → εφαρμόζεται το φίλτρο .sponsor-logo--jpg */
  isJpg?: boolean;
};

export const sponsorsMarqueeText = {
  id: SECTION_IDS.sponsors,
  pill: "SPONSORS",
  title: "Supported By",
  /** Κουμπί δεξιά από τον τίτλο → σελίδα /sponsors. */
  viewAll: { label: "All sponsors", href: "/sponsors" },
};

/// Ενιαία λίστα χορηγών (κρατάμε το πεδίο tier για τη μελλοντική σελίδα /sponsors)
export const SPONSORS: Sponsor[] = [
  {
    id: "sponsor-1",
    name: "Aegean Airlines",
    tier: "STRATOSPHERE",
    url: "https://en.aegeanair.com",
    description: "Aegean Airlines",
    logo: Aegean_Airlines2020,
  },
  {
    id: "sponsor-2",
    name: "athens airport",
    tier: "1ST CLASS",
    url: "https://www.aia.gr/",
    description: "athens airport",
    logo: athens_airport,
    isJpg: true,
  },
  {
    id: "sponsor-3",
    name: "Succit",
    tier: "BUSINESS",
    url: "https://www.succit.gr/",
    description: "Succit",
    logo: succit,
    isJpg: true,
  },
  {
    id: "sponsor-4",
    name: "Avek",
    tier: "STRATOSPHERE",
    url: "https://avek.gr/",
    description: "Avek",
    logo: avek,
    isJpg: true,
  },
  {
    id: "sponsor-5",
    name: "axion energy",
    tier: "1ST CLASS",
    url: "https://www.axionenergysa.gr",
    description: "axion energy",
    logo: axion_energy,
    isJpg: true,
  },
  {
    id: "partner-6",
    name: "Stop",
    tier: "PREMIUM",
    url: "https://www.stop.gr/",
    description: "Stop",
    logo: stopPng,
    isJpg: true,
  },
  {
    id: "partner-7",
    name: "cnc_training",
    tier: "BOARDING",
    url: "https://www.cnctraining.gr/",
    description: "cnc_training",
    logo: cnc_training,
    isJpg: true,
  },
  {
    id: "partner-8",
    name: "Airbus",
    tier: "PREMIUM",
    url: "https://www.airbus.com/",
    description: "AIRBUS",
    logo: airbus,
  },
];
