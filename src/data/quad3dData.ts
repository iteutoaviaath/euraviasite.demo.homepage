/**
 * Κείμενα της σελίδας /projects/quad (3D mockup του quadcopter).
 * Το navbar, η οθόνη φόρτωσης και τα κουμπιά X-RAY είναι κοινά με το HERMES (data/hermes3dData.ts).
 */

/* ---------- SEO / <head> ---------- */
export const quad3dMeta = {
  title: "THE QUAD 3D — EUROAVIA Athens",
  description:
    "Το αυτόνομο quadcopter της EUROAVIA Athens σε 3D: LiDAR, αισθητήρες απόστασης, αποφυγή εμποδίων σε πραγματικό χρόνο.",
};

/* ---------- Panel τηλεμετρίας (κάτω δεξιά) ---------- */
export const quad3dPanelText = {
  title: "AUTONOMY // SENSOR FEED",
  altitude: "ALT",
  speed: "SPD",
  heading: "HDG",
  hold: "❚❚ HOLD POSITION",
  resume: "▶ RESUME AUTOPILOT",
};

/* ---------- Ετικέτες πάνω στο 3D μοντέλο (HUD) ---------- */
export const quad3dLabels = {
  avionics: {
    title: "FLIGHT CONTROLLER & COMPANION",
    text: "Sensor fusion · VFH planner · 400 Hz",
  },
  canopy: { title: "AERO CANOPY", text: "CFRP shell · quick-release" },
  lidar: { title: "360° LiDAR SCANNER" },
  propulsion: { title: "BRUSHLESS PROPULSION", text: '4× BLDC · 5" props · ducted guards' },
  frame: { title: "CARBON X-FRAME", text: "Quick-release arms · 450 mm" },
  tofArray: { title: "ToF / ULTRASONIC ARRAY" },
  battery: { title: "4S LiPo · 5200 mAh", text: "Hot-swap pack · ~18 min hover" },
};

/* ---------- Οι κάρτες ανά βήμα του scroll ---------- */
export type Quad3dSection = {
  id: string;
  align: "left" | "right" | "center";
  tag: string;
  title: string;
  description: string;
  specs: { label: string; val: string }[];
  /** Η τελευταία κάρτα: έχει κουμπί επιστροφής στην αρχή */
  isOutro?: boolean;
};

export const QUAD3D_SECTIONS: Quad3dSection[] = [
  {
    id: "sec-hero",
    align: "left",
    tag: "01 // EUROAVIA ATHENS NTUA",
    title: "Autonomous Sensing Quadcopter",
    description:
      "Το drone πετάει μόνο του μέσα στην αρένα: το LiDAR χαρτογραφεί τον χώρο, οι αισθητήρες απόστασης μετράνε τα εμπόδια και ο planner διαλέγει κάθε στιγμή την ασφαλέστερη πορεία. Κάνε scroll για να το δεις να προσγειώνεται και να αποδομείται.",
    specs: [
      { label: "FRAME", val: "450 mm X-Quad" },
      { label: "AUW", val: "1.6 kg" },
      { label: "SENSING", val: "LiDAR + 7× ToF" },
      { label: "AUTONOMY", val: "Onboard VFH Planner" },
    ],
  },
  {
    id: "sec-explode",
    align: "right",
    tag: "02 // FULL SYSTEM DECONSTRUCTION",
    title: "Modular Multirotor Architecture",
    description:
      "Το drone επιστρέφει στο κέντρο και αποδομείται στα βασικά του υποσυστήματα: Canopy, 360° LiDAR, συστοιχία αισθητήρων, 4 χέρια προώθησης, Flight Controller, μπαταρία και σκίδια.",
    specs: [
      { label: "SUBSYSTEMS", val: "7 Modular Groups" },
      { label: "CAD PIPELINE", val: "Fusion / Blender / R3F" },
    ],
  },
  {
    id: "sec-sensing",
    align: "left",
    tag: "03 // PERCEPTION & SENSING",
    title: "360° LiDAR & ToF Obstacle Array",
    description:
      "Εστίαση στην αντίληψη: το περιστρεφόμενο LiDAR στέλνει 72 ακτίνες ανά σάρωση και φτιάχνει point cloud του χώρου, ενώ 6 οριζόντιοι αισθητήρες ToF/υπερήχων και 1 προς τα κάτω δίνουν άμεσες μετρήσεις για φρενάρισμα και κράτημα ύψους.",
    specs: [
      { label: "LiDAR RANGE", val: "4.5 m · 360°" },
      { label: "ToF RANGE", val: "2.6 m · ±9° FOV" },
    ],
  },
  {
    id: "sec-propulsion",
    align: "right",
    tag: "04 // PROPULSION & FRAME",
    title: "Brushless Propulsion & Carbon X-Frame",
    description:
      'Εστίαση στην προώθηση: τέσσερα brushless μοτέρ με αντίθετη φορά περιστροφής ανά διαγώνιο, έλικες 5" μέσα σε προστατευτικά και χέρια από ανθρακόνημα με γρήγορη αποσύνδεση.',
    specs: [
      { label: "THRUST / WEIGHT", val: "3.2 : 1" },
      { label: "MAX SPEED", val: "12 m/s" },
    ],
  },
  {
    id: "sec-avionics",
    align: "left",
    tag: "05 // AVIONICS & AUTONOMY STACK",
    title: "Flight Controller & Onboard Planner",
    description:
      "Εστίαση στον πυρήνα: ο Flight Controller ενώνει IMU και αισθητήρες (sensor fusion), ενώ ο companion υπολογιστής τρέχει τον planner αποφυγής εμποδίων. Η μπαταρία LiPo αλλάζει σε δευτερόλεπτα.",
    specs: [
      { label: "CONTROL LOOP", val: "400 Hz" },
      { label: "PLANNER", val: "VFH · 10 Hz" },
    ],
  },
  {
    id: "sec-outro",
    align: "center",
    tag: "06 // AUTONOMOUS FLIGHT",
    title: "Reassembly & Autonomous Mission",
    description:
      "Το drone επανασυναρμολογείται, απογειώνεται και συνεχίζει μόνο του την αποστολή στην αρένα. Δοκίμασε το HOLD POSITION στο panel τηλεμετρίας.",
    specs: [],
    isOutro: true,
  },
];
