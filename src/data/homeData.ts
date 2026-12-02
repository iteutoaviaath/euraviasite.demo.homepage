/**
 * Όλα τα κείμενα, οι λεζάντες και οι εικόνες της αρχικής σελίδας.
 * Κάθε export αντιστοιχεί σε ένα section του pages/HomePage.
 */
import {
  Award,
  Cpu,
  Eye,
  Globe,
  Navigation,
  Radar,
  ScanSearch,
  Target,
  Telescope,
  Users,
  type LucideIcon,
} from "lucide-react";

import hermesFlight from "@/assets/img/hermes_vii_flight.jpg";
import hermesGlider from "@/assets/img/hermes_glider.jpg";
import quadImg from "@/assets/img/quad_dusk.jpg";
import teamImg from "@/assets/img/team_acc.jpg";
import nfcImg from "@/assets/img/nfc_hamburg.jpg";
import workshopImg from "@/assets/img/workshop.jpg";
import rocketsImg from "@/assets/img/events_rockets.jpg";
import conferenceImg from "@/assets/img/conference.jpg";
import s1 from "@/assets/img/sponsor_1.png";
import s2 from "@/assets/img/sponsor_2.jpg";
import s3 from "@/assets/img/sponsor_3.jpg";
import s4 from "@/assets/img/sponsor_4.jpg";
import s5 from "@/assets/img/sponsor_5.jpg";
import s6 from "@/assets/img/sponsor_6.jpg";
import s7 from "@/assets/img/sponsor_7.jpg";
import s11 from "@/assets/img/sponsor_11.jpg";

import { SECTION_IDS, contact } from "./siteData";

/** Κείμενο με ένα τονισμένο κομμάτι: before + highlight + after. */
export type HighlightedText = { before?: string; highlight: string; after?: string };

/** "thrust" = πορτοκαλί, "plasma" = γαλάζιο. */
export type Theme = "thrust" | "plasma";

/* ---------- SEO / <head> ---------- */
export const homeMeta = {
  title: "EUROAVIA Athens — Σχεδιάζουμε UAV & αυτόνομα drones",
  description:
    "Η φοιτητική ομάδα αεροδιαστημικής του ΕΜΠ. Κατασκευάζουμε το HERMES VII και ένα αυτόνομο quadcopter για διεθνείς διαγωνισμούς.",
  ogTitle: "EUROAVIA Athens — UAV & αυτόνομα drones",
  ogDescription: "HERMES VII, The Quad Project και 20 χρόνια διεθνών διαγωνισμών αεροναυπηγικής.",
};

/* ---------- Hero ---------- */
export const heroData = {
  id: SECTION_IDS.top,
  projectsId: SECTION_IDS.projects,
  kicker: "Mission control · Season 2026",
  title: { before: "We design ", highlight: "anything that flies" } satisfies HighlightedText,
  subtitle:
    "Η ομάδα αεροδιαστημικής του ΕΜΠ. Σχεδιάζουμε, κατασκευάζουμε και πετάμε UAV σε διεθνείς διαγωνισμούς από το 2006.",
  projectLabel: "Current project",
  crafts: [
    {
      name: "HERMES VII",
      tag: "Fixed-wing UAV",
      stat: "3η θέση · NFC Hamburg 2025",
      img: hermesFlight,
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
  ] satisfies { name: string; tag: string; stat: string; img: string; desc: string; targetId: string; theme: Theme }[],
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
    "Μη κερδοσκοπικός, εθελοντικός οργανισμός. Μέλος της EUROAVIA International με 40+ παραρτήματα σε όλη την Ευρώπη.",
  pillars: [
    { icon: Target, title: "Αποστολή", text: "Προώθηση της έρευνας στα αεροπορικά συστήματα." },
    { icon: Telescope, title: "Όραμα", text: "Περισσότερες εφαρμογές που αξιοποιούν συστήματα UAV." },
    { icon: Users, title: "Στόχος", text: "Διαμορφώνουμε την επόμενη γενιά μηχανικών αεροδιαστημικής." },
  ] satisfies { icon: LucideIcon; title: string; text: string }[],
  image: teamImg,
  imageAlt: "Η ομάδα στο Air Cargo Challenge",
  international: {
    icon: Globe,
    kicker: "EUROAVIA International",
    title: "Μέρος ενός ευρωπαϊκού δικτύου από το 1959",
    text: "Η EUROAVIA είναι η Ευρωπαϊκή Ένωση Φοιτητών Αεροδιαστημικής: ένας μη κερδοσκοπικός, εθελοντικός οργανισμός που ενώνει φοιτητές με πάθος για την αεροδιαστημική σε περισσότερα από 40 παραρτήματα σε όλη την Ευρώπη. Μέσα από διεθνή συνέδρια, workshops, ανταλλαγές και διαγωνισμούς, γεφυρώνει τα πανεπιστήμια με τη βιομηχανία και φέρνει κοντά την επόμενη γενιά μηχανικών.",
    stats: [
      { value: "1959", label: "Ίδρυση" },
      { value: "40+", label: "Παραρτήματα" },
    ],
  },
};

/* ---------- The Quad ---------- */
export const quadData = {
  id: SECTION_IDS.quad,
  kicker: "New in 2026 · The Quad Project",
  title: { before: "Ένα ", highlight: "αυτόνομο", after: " quadcopter" } satisfies HighlightedText,
  subtitle:
    "Χρησιμοποιώντας computer vision, αλγορίθμους αυτόνομης πλοήγησης και αυτόματο έλεγχο, δημιουργούμε ένα drone που ολοκληρώνει έξυπνες αποστολές χωρίς καμία παρέμβαση πιλότου.",
  image: quadImg,
  imageAlt: "Το quadcopter σε πτήση",
  recLabel: "● REC · AUTONOMOUS",
  tagline: { before: "No pilot. No remote. ", highlight: "No interference." } satisfies HighlightedText,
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
    { number: "01", title: "Perception", text: "Stereo κάμερες, 3D LiDAR και laser rangefinder σε ένα ζωντανό μοντέλο του κόσμου." },
    { number: "02", title: "Navigation", text: "SLAM και path planning — ακόμη και χωρίς GPS, σε εσωτερικούς χώρους." },
    { number: "03", title: "Control", text: "Ο flight controller κλείνει τον βρόχο εκατοντάδες φορές το δευτερόλεπτο." },
  ],
};

/* ---------- HERMES ---------- */
export const hermesData = {
  id: SECTION_IDS.hermes,
  kicker: "Fixed-wing · HERMES series",
  title: { before: "Η γενιά ", highlight: "HERMES" } satisfies HighlightedText,
  subtitle:
    "Από το 2011 σχεδιάζουμε μια οικογένεια ηλεκτρικών UAV. Το HERMES VII έφερε την 3η θέση στο New Flying Competition του Αμβούργου — η πιο περήφανη στιγμή μας.",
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
      { label: "Τι είναι:", text: "Ευρωπαϊκός διαγωνισμός αεροναυπηγικής κάθε δύο χρόνια." },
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
  kicker: "Latest news",
  title: "Τα νέα μας",
  items: [
    { img: nfcImg, date: "2025", tag: "Διαγωνισμοί", title: "3η θέση στο New Flying Competition με το HERMES VII" },
    { img: quadImg, date: "2026", tag: "Projects", title: "Ξεκινά το The Quad Project: το πρώτο μας αυτόνομο drone" },
    { img: teamImg, date: "2026", tag: "Διαγωνισμοί", title: "Στο Air Cargo Challenge της Στουτγάρδης με το HERMES VIII" },
    { img: workshopImg, date: "2026", tag: "Δράσεις", title: "Νέα workshops σχεδίασης και κατασκευής UAV" },
    { img: conferenceImg, date: "2026", tag: "Χορηγίες", title: "Ανοίγουν τα πακέτα χορηγίας για τη σεζόν 2026–27" },
    { img: rocketsImg, date: "2027", tag: "Στόχοι", title: "Προς το BMFA Payload Challenge και το IMAV 2027" },
  ],
};

/* ---------- Future goals ---------- */
export const futureData = {
  kicker: "Next destination · 2026–27",
  title: "Επόμενοι στόχοι",
  goals: [
    {
      icon: Navigation,
      theme: "thrust",
      title: "BMFA Payload Challenge 2027",
      text: { before: "Με νέο αεροσκάφος: το ", highlight: "HERMES IX", after: "." },
    },
    {
      icon: Cpu,
      theme: "plasma",
      title: "IMAV Contest & Conference",
      text: { before: "Με το ", highlight: "αυτόνομο quadcopter", after: "." },
    },
  ] satisfies { icon: LucideIcon; theme: Theme; title: string; text: HighlightedText }[],
};

/* ---------- Sponsors ---------- */
export const sponsorsData = {
  id: SECTION_IDS.sponsors,
  kicker: "Supported by",
  title: "Πετάμε χάρη στους χορηγούς μας",
  subtitle: "Κάθε χρόνο, οι στόχοι μας επιτυγχάνονται μόνο με τη στήριξη των υποστηρικτών μας.",
  /** Βάλε το όνομα κάθε χορηγού στο alt — βοηθά προσβασιμότητα και SEO. */
  logos: [s2, s3, s1, s6, s4, s5, s7, s11].map((src) => ({ src, alt: "Χορηγός" })),
  tierLabel: "Tier",
  tiers: [
    { name: "Boarding", price: "< 500 €" },
    { name: "Premium", price: "500 € +" },
    { name: "Business", price: "1.500 € +" },
    { name: "First Class", price: "3.000 € +" },
    { name: "Stratosphere", price: "7.000 € +" },
  ],
  cta: { label: "Γίνε χορηγός", email: contact.email },
};
