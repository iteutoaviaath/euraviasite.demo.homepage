/**
 * Κείμενα και εικόνες της σελίδας /projects/hermes (3D mockup "HANGAR 26").
 */
import hangarLogo from "@/assets/img/euroavia_logo_hangar26-preview.png";

/* ---------- SEO / <head> ---------- */
export const hermes3dMeta = {
  title: "HERMES 3D — EUROAVIA Athens",
  description: "Εξερεύνησε το UAV HERMES σε 3D: exploded view, αεροδυναμική, δομή και avionics.",
};

/* ---------- Κείμενα της σελίδας ---------- */
export const hermes3dText = {
  /** Κουμπί επιστροφής μέσα στο navbar */
  back: { label: "Projects", href: "/projects" },
  brand: "EUROAVIA ATHENS // HANGAR 26",
  xray: {
    on: "◉ X-RAY: ON",
    off: "◎ X-RAY",
    /** Κρύβεται στο κινητό */
    offSuffix: " CAD MODE",
  },
  backToTop: "↑ ΕΠΙΣΤΡΟΦΗ ΣΤΗΝ ΑΡΧΗ ΤΟΥ HANGAR",
  loading: {
    logo: hangarLogo,
    logoAlt: "Euroavia Logo",
    text: "HANGAR 26 INITIALIZING...",
  },
};

/* ---------- Ετικέτες πάνω στο 3D μοντέλο (HUD) ---------- */
export const hermes3dLabels = {
  monocoque: { title: "CFRP MONOCOQUE", text: "Vacuum Infused Carbon Shell" },
  flightController: { title: "Flight Controller", text: "κεντρικός υπολογιστής" },
  esc: { title: "ESC", text: "ελεγκτής στροφών" },
  portWing: { title: "PORT HIGH-LIFT WING", text: "Laser-Cut Ribs & Carbon Spar" },
  starboardWing: { title: "STARBOARD HIGH-LIFT WING", text: "Laser-Cut Ribs & Carbon Spar" },
  vTail: { title: "V-TAIL EMPENNAGE", text: "Pitch & Yaw Stabilization" },
};

/* ---------- Οι κάρτες ανά βήμα του scroll ---------- */
export type Hermes3dSection = {
  id: string;
  align: "left" | "right" | "center";
  tag: string;
  title: string;
  description: string;
  specs: { label: string; val: string }[];
  /** Η τελευταία κάρτα: έχει κουμπί επιστροφής στην αρχή */
  isOutro?: boolean;
};

export const HERMES3D_SECTIONS: Hermes3dSection[] = [
  {
    id: "sec-hero",
    align: "left",
    tag: "01 // EUROAVIA ATHENS NTUA",
    title: "Autonomous Cargo UAV Architecture",
    description:
      "Κάνε το πρώτο scroll για να ενεργοποιήσεις το πλήρες Exploded View του αεροσκάφους. Καθώς κατεβαίνεις, η κάμερα θα εστιάζει σε κάθε υποσύστημα της ομάδας.",
    specs: [
      { label: "WINGSPAN", val: "3.20 m" },
      { label: "MTOW", val: "14.5 kg" },
      { label: "COMPETITION", val: "Air Cargo / NFC" },
      { label: "TELEMETRY LINK", val: "Full-Duplex RF" },
    ],
  },
  {
    id: "sec-explode",
    align: "right",
    tag: "02 // FULL SYSTEM DECONSTRUCTION",
    title: "Modular Aerospace Engineering",
    description:
      "Το αεροσκάφος έχει πλέον αποδομηθεί πλήρως στα βασικά του υποσυστήματα: Πτέρυγες, Κέλυφος Ατράκτου (Monocoque), Ουραίο Πτέρωμα, Προωθητικό Σύστημα και Avionics Core.",
    specs: [
      { label: "SUBSYSTEMS", val: "5 Modular Groups" },
      { label: "CAD PIPELINE", val: "AutoCAD / Blender / GLTF" },
    ],
  },
  {
    id: "sec-aero",
    align: "left",
    tag: "03 // AERODYNAMICS DEPARTMENT",
    title: "High-Lift Airfoil & CFD Optimization",
    description:
      "Εστίαση στην πτέρυγα: Σχεδιασμένη με custom αεροτομές χαμηλού αριθμού Reynolds, εσωτερικές αεροτομές (ribs) και winglets μείωσης επαγόμενης οπισθέλκουσας.",
    specs: [
      { label: "L/D RATIO", val: "18.4 : 1" },
      { label: "STALL SPEED", val: "11.2 m/s" },
    ],
  },
  {
    id: "sec-struct",
    align: "right",
    tag: "04 // STRUCTURES & COMPOSITES",
    title: "Carbon-Kevlar Monocoque & Empennage",
    description:
      "Εστίαση στην άτρακτο και την ουρά: Συνδυασμός ανθρακονημάτων (CFRP) και Rohacell foam core για μέγιστη δυσκαμψία σε υψηλές φορτίσεις με ελάχιστο βάρος.",
    specs: [
      { label: "EMPTY WEIGHT", val: "3.8 kg" },
      { label: "LOAD FACTOR", val: "+6G / -3G" },
    ],
  },
  {
    id: "sec-avionics",
    align: "left",
    tag: "05 // AVIONICS, TELEMETRY & DSP",
    title: "Real-Time Flight Data & Ground Station",
    description:
      "Εστίαση στον πυρήνα: Flight Controller, ψηφιακή επεξεργασία σήματος (DSP) και RF τηλεμετρία που στέλνει πακέτα δεδομένων σε πραγματικό χρόνο στον επίγειο σταθμό.",
    specs: [
      { label: "DOWNLINK", val: "433 MHz / LoRa" },
      { label: "AVIONICS BUS", val: "CAN / UART / I2C" },
    ],
  },
  {
    id: "sec-payload",
    align: "right",
    tag: "06 // AIR CARGO CHALLENGE 2025",
    title: "Payload Mission",
    description:
      "Ο Hermes VIII συμμετείχε στον διαγωνισμό Air Cargo Challenge 2025, όπου στόχος ήταν η μεταφορά όσο το δυνατόν περισσότερων κουτιών. Το καπάκι της ατράκτου ανοίγει και αποκαλύπτει τη θήκη φορτίου.",
    specs: [
      { label: "COMPETITION", val: "Air Cargo Challenge 2025" },
      { label: "OBJECTIVE", val: "Max cans carried" },
    ],
  },
  {
    id: "sec-outro",
    align: "center",
    tag: "07 // READY FOR TAKE-OFF",
    title: "Reassembly & Flight Readiness",
    description: "Το αεροσκάφος επανασυναρμολογείται πλήρως και παίρνει θέση απογείωσης.",
    specs: [],
    isOutro: true,
  },
];
