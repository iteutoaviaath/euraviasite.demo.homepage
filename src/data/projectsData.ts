/**
 * Κείμενα, εικόνες και IDs της σελίδας /projects.
 * Κάθε export αντιστοιχεί σε ένα section του pages/ProjectsPage.
 */
import hermesFlight from "@/assets/img/hermes_vii_flight.jpg";
import quadImg from "@/assets/img/quad_dusk.jpg";

/** Τα id των ενοτήτων της σελίδας /projects. */
export const PROJECTS_SECTION_IDS = {
  hermes: "hermes",
  quad: "quad",
} as const;

/** Ένα UAV (μία κάρτα στη gallery). */
export type Uav = {
  id: string;
  name: string;
  year: string;
  /** Διαγωνισμός / συμμετοχή. */
  event: string;
  result: string;
  /** Αν λείπει, η κάρτα δείχνει σκούρο πλαίσιο με το όνομα. */
  image?: string;
  imageAlt?: string;
  description: string;
  /** true → τονίζεται (πορτοκαλί κουκκίδα στο timeline), π.χ. για βάθρο. */
  highlight?: boolean;
  /** Το κουμπί "Meet ..." στο παράθυρο λεπτομερειών. */
  meetLink?: { label: string; href: string };
};

/** Μία gallery (HERMES ή THE QUAD). */
export type UavSection = {
  id: string;
  kicker: string;
  title: string;
  text: string;
  items: Uav[];
};

/** Προσωρινό κείμενο για όσα UAV δεν έχουν ακόμα περιγραφή. */
const DESCRIPTION_TBD = "Η περιγραφή έρχεται σύντομα.";

/* ---------- SEO / <head> ---------- */
export const projectsMeta = {
  title: "Projects — EUROAVIA Athens",
  description: "Τα projects της EUROAVIA Athens: η οικογένεια UAV HERMES και το αυτόνομο quadcopter.",
};

/* ---------- Εισαγωγή ---------- */
export const projectsIntro = {
  backHomeLabel: "← Αρχική",
  title: "Projects",
  text: "Σχεδιάζουμε, κατασκευάζουμε και πετάμε UAV σε διεθνείς διαγωνισμούς.",
  jumpLinks: [
    { label: "HERMES", targetId: PROJECTS_SECTION_IDS.hermes },
    { label: "THE QUAD", targetId: PROJECTS_SECTION_IDS.quad },
  ],
};


/* ---------- HERMES (από το νεότερο στο παλιότερο) ---------- */
export const hermesSection: UavSection = {
  id: PROJECTS_SECTION_IDS.hermes,
  kicker: "Fixed-wing UAV · 2011 → σήμερα",
  title: "HERMES",
  text: "Από το 2011 σχεδιάζουμε μια οικογένεια ηλεκτρικών UAV. Κάθε γενιά χτίζει πάνω στην προηγούμενη.",
  items: [
    {
      id: "hermes-viii",
      name: "HERMES VIII",
      year: "2026",
      event: "Air Cargo Challenge · Stuttgart",
      result: "17η θέση",
      description: DESCRIPTION_TBD,
      meetLink: { label: "Meet HERMES VIII", href: "#" },
    },
    {
      id: "hermes-vii",
      name: "HERMES VII",
      year: "2025",
      event: "New Flying Competition · Hamburg",
      result: "3η θέση 🏆",
      highlight: true,
      image: hermesFlight,
      imageAlt: "Ο HERMES VII σε πτήση",
      description:
        "Ηλεκτρικό μη επανδρωμένο αεροσκάφος υψηλής απόδοσης, σχεδιασμένο για μέγιστο ωφέλιμο φορτίο.",
      meetLink: { label: "Meet HERMES VII", href: "#" },
    },
    {
      id: "hermes-vi",
      name: "HERMES VI",
      year: "2024",
      event: "Air Cargo Challenge · Aachen",
      result: "14η θέση",
      description: DESCRIPTION_TBD,
      meetLink: { label: "Meet HERMES VI", href: "#" },
    },
    {
      id: "hermes-v",
      name: "HERMES V",
      year: "2022",
      event: "Air Cargo Challenge · Munich",
      result: "Νέες τεχνικές σχεδίασης",
      description: DESCRIPTION_TBD,
      meetLink: { label: "Meet HERMES V", href: "#" },
    },
    {
      id: "hermes-iii",
      name: "HERMES III",
      year: "2017",
      event: "Air Cargo Challenge · Zagreb",
      result: "14η θέση",
      description: DESCRIPTION_TBD,
      meetLink: { label: "Meet HERMES III", href: "#" },
    },
    {
      id: "hermes-ii",
      name: "HERMES II",
      year: "2013",
      event: "Air Cargo Challenge · Covilhã",
      result: "9η θέση",
      description: DESCRIPTION_TBD,
      meetLink: { label: "Meet HERMES II", href: "#" },
    },
    {
      id: "hermes-i",
      name: "HERMES I",
      year: "2011",
      event: "Air Cargo Challenge · Stuttgart",
      result: "10η θέση",
      description: DESCRIPTION_TBD,
      meetLink: { label: "Meet HERMES I", href: "#" },
    },
  ],
};

/* ---------- THE QUAD ---------- */
export const quadSection: UavSection = {
  id: PROJECTS_SECTION_IDS.quad,
  kicker: "Autonomous drone · 2026",
  title: "THE QUAD",
  text: "Ένα αυτόνομο quadcopter με computer vision και αυτόματο έλεγχο, που ολοκληρώνει αποστολές χωρίς πιλότο.",
  items: [
    {
      id: "the-quad",
      name: "THE QUAD",
      year: "2026",
      event: "Στόχος · IMAV 2027",
      result: "Σε εξέλιξη",
      image: quadImg,
      imageAlt: "Το quadcopter σε πτήση",
      description:
        "Αυτόνομο quadcopter με computer vision, SLAM και LiDAR. Χωρίς πιλότο. Χωρίς τηλεχειριστήριο.",
      meetLink: { label: "Meet THE QUAD", href: "#" },
    },
  ],
};