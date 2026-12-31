// =========================================================================
// ΗΛΕΚΤΡΟΛΟΓΙΚΑ ΤΟΥ HERMES VIII (βήμα avionics)
// Τα εξαρτήματα και τα καλώδια φαίνονται μέσα από το διάφανο κέλυφος, με τα χρώματα
// του ηλεκτρολογικού διαγράμματος. Παλμοί φωτός δείχνουν προς τα πού πάει το ρεύμα/σήμα.
//
// ΠΡΟΣΟΧΗ: οι θέσεις είναι ΕΚΤΙΜΗΣΕΙΣ μέσα στον ελεύθερο χώρο της ατράκτου.
// Όταν έρθει το STEP με τα ηλεκτρονικά από την ομάδα, αλλάζουν μόνο οι αριθμοί εδώ
// (ή τα κουτιά αντικαθίστανται από τα πραγματικά κομμάτια).
// Μονάδες: μέτρα μοντέλου (ίδιο σύστημα με το GLB): x = εκπέτασμα, y = πάνω, z = προς τη μύτη.
// =========================================================================

export type V3 = [number, number, number];

// Χρώματα όπως στο υπόμνημα του διαγράμματος
export const WIRE_COLORS = {
  positive: "#ef4444", // θετικό τροφοδοσίας (+)
  ground: "#9ca3af", // γείωση (GND / −)
  phase: "#facc15", // 3 φάσεις κινητήρα
  signal: "#f97316", // σήμα ESC · tail servo
  flaps: "#22d3ee", // flaps servo
  aileron: "#4ade80", // πτερύγια (aileron) servo
  rf: "#a855f7", // κεραία (RF)
};

type PartId = "esc" | "escBattery" | "fc" | "fcBattery" | "receiver";

// Εξαρτήματα: θέση (κέντρο) και μέγεθος (τυπικά εξαρτήματα αυτής της κατηγορίας)
export const AVIONICS_PARTS: Record<PartId, { at: V3; size: V3; color: string }> = {
  esc: { at: [0, 0.022, 0.9], size: [0.026, 0.012, 0.06], color: "#1f2937" },
  escBattery: { at: [0, 0.018, 0.79], size: [0.045, 0.032, 0.1], color: "#7f1d1d" },
  fc: { at: [0, 0.015, 0.63], size: [0.044, 0.014, 0.044], color: "#0f172a" },
  fcBattery: { at: [0, 0.03, 0.24], size: [0.035, 0.022, 0.07], color: "#7f1d1d" },
  receiver: { at: [0.03, 0.05, 0.62], size: [0.02, 0.006, 0.03], color: "#3b0764" },
};

// Servo (KST): 2 flaps + 2 πτερύγια στις πτέρυγες, 2 στη V-ουρά
export const SERVO_SIZE: V3 = [0.0235, 0.008, 0.0168];
export const SERVOS: { at: V3; color: string }[] = [
  { at: [-0.34, 0.006, 0.16], color: WIRE_COLORS.flaps },
  { at: [0.34, 0.006, 0.16], color: WIRE_COLORS.flaps },
  { at: [-0.82, 0.012, 0.15], color: WIRE_COLORS.aileron },
  { at: [0.82, 0.012, 0.15], color: WIRE_COLORS.aileron },
  { at: [-0.045, 0.03, -0.85], color: WIRE_COLORS.signal },
  { at: [0.045, 0.03, -0.85], color: WIRE_COLORS.signal },
];

// Καλώδια: σημεία ΑΠΟ την πηγή ΠΡΟΣ τον προορισμό (έτσι κινούνται οι παλμοί).
// Τα καλώδια προς τις πτέρυγες και την ουρά περνούν κάτω από τα κουτάκια (y ≈ −0.007).
const THIN = 0.0022;
const THICK = 0.003;
const side = [-1, 1] as const;

export const WIRES: { points: V3[]; color: string; radius: number }[] = [
  // Μπαταρία ESC → ESC (+ / −)
  {
    points: [
      [0.008, 0.03, 0.835],
      [0.012, 0.036, 0.855],
      [0.008, 0.025, 0.87],
    ],
    color: WIRE_COLORS.positive,
    radius: THICK,
  },
  {
    points: [
      [-0.008, 0.03, 0.835],
      [-0.012, 0.036, 0.855],
      [-0.008, 0.025, 0.87],
    ],
    color: WIRE_COLORS.ground,
    radius: THICK,
  },
  // ESC → μοτέρ: 3 φάσεις
  ...[-0.006, 0, 0.006].map((dx) => ({
    points: [
      [dx, 0.022, 0.93],
      [dx, 0.026, 0.99],
      [dx, 0.028, 1.035],
    ] as V3[],
    color: WIRE_COLORS.phase,
    radius: THIN,
  })),
  // Μπαταρία FC → FC (+ / −), κάτω από τα κουτάκια 1–3
  ...side.map((s) => ({
    points: [
      [s * 0.014, 0.02, 0.275],
      [s * 0.014, -0.006, 0.32],
      [s * 0.014, -0.006, 0.57],
      [s * 0.012, 0.01, 0.615],
    ] as V3[],
    color: s > 0 ? WIRE_COLORS.positive : WIRE_COLORS.ground,
    radius: THIN,
  })),
  // FC → ESC: σήμα PWM / DShot (δίπλα στη μπαταρία του ESC)
  {
    points: [
      [0.022, 0.015, 0.645],
      [0.03, 0.02, 0.72],
      [0.03, 0.025, 0.84],
      [0.01, 0.024, 0.87],
    ],
    color: WIRE_COLORS.signal,
    radius: THIN,
  },
  // FC → δέκτης → κεραία
  {
    points: [
      [0.015, 0.02, 0.625],
      [0.03, 0.047, 0.62],
    ],
    color: WIRE_COLORS.rf,
    radius: THIN,
  },
  {
    points: [
      [0.03, 0.053, 0.62],
      [0.03, 0.09, 0.62],
      [0.03, 0.12, 0.62],
    ],
    color: WIRE_COLORS.rf,
    radius: 0.0015,
  },
  // FC → servo flaps
  ...side.map((s) => ({
    points: [
      [s * 0.004, 0.008, 0.615],
      [s * 0.004, -0.007, 0.58],
      [s * 0.004, -0.007, 0.3],
      [s * 0.03, -0.004, 0.2],
      [s * 0.2, 0.002, 0.17],
      [s * 0.33, 0.006, 0.16],
    ] as V3[],
    color: WIRE_COLORS.flaps,
    radius: THIN,
  })),
  // FC → servo πτερυγίων
  ...side.map((s) => ({
    points: [
      [s * 0.008, 0.008, 0.615],
      [s * 0.008, -0.007, 0.58],
      [s * 0.008, -0.007, 0.28],
      [s * 0.04, -0.004, 0.19],
      [s * 0.4, 0.004, 0.155],
      [s * 0.81, 0.012, 0.15],
    ] as V3[],
    color: WIRE_COLORS.aileron,
    radius: THIN,
  })),
  // FC → tail servos, κατά μήκος της ατράκτου
  ...side.map((s) => ({
    points: [
      [s * 0.002, 0.008, 0.615],
      [s * 0.002, -0.007, 0.58],
      [s * 0.002, -0.007, -0.1],
      [s * 0.008, 0.0, -0.5],
      [s * 0.012, 0.015, -0.75],
      [s * 0.045, 0.03, -0.85],
    ] as V3[],
    color: WIRE_COLORS.signal,
    radius: THIN,
  })),
];

// Παλμοί: απόσταση μεταξύ τους και ταχύτητα (μέτρα μοντέλου)
export const PULSE = { spacing: 0.25, speed: 0.2 };