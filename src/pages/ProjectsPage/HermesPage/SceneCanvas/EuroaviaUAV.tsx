import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Float, Html } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

import { hermes3dLabels } from "@/data/hermes3dData";
import { useIsMobile } from "../hooks/useIsMobile";

import { debugState } from "./debugState";
import { isLabelVisible } from "./isLabelVisible";

gsap.registerPlugin(ScrollTrigger);

// =========================================================================
// ΣΥΝΤΕΤΑΓΜΕΝΕΣ ΚΑΜΕΡΑΣ ΓΙΑ DESKTOP & MOBILE (SLOTS)
// =========================================================================
const CAM_COORDS = {
  desktop: {
    step1: {
      position: { x: 3.2, y: 2.4, z: 6.5 },
      target: { x: 0, y: 0.3, z: 0 },
    },
    step2: {
      position: { x: 0, y: 1.4, z: 3.2 },
      target: { x: -3.87, y: 0.14, z: 1.1 },
    },
    step3: {
      position: { x: 3.86, y: 3.16, z: 2.62 },
      target: { x: -1.86, y: 0.23, z: -1.08 },
    },
    step4: {
      position: { x: 1.29, y: 1.3, z: 1.49 },
      target: { x: 0, y: -0.23, z: 0.15 },
    },
    step5: {
      position: { x: 0, y: 1.4, z: 6.2 },
      target: { x: 0, y: 0, z: 0 },
    },
  },
  mobile: {
    step1: {
      position: { x: 6.8, y: 2.95, z: 4.88 },
      target: { x: 1.24, y: -1.15, z: 0.5 },
    },
    step2: {
      position: { x: -0.07, y: 2.78, z: 3.16 },
      target: { x: -1.24, y: 0.01, z: 0.76 },
    },
    step3: {
      position: { x: 2.45, y: 1.93, z: 3.44 },
      target: { x: -0.24, y: 0, z: -0.54 },
    },
    step4: {
      position: { x: 1.29, y: 1.3, z: 1.49 },
      target: { x: 0, y: -0.23, z: 0.15 },
    },
    step5: {
      position: { x: 0, y: 1.55, z: 6.87 },
      target: { x: 0, y: 0, z: 0 },
    },
  },
};

// =========================================================================
// ΧΡΩΜΑΤΑ: μαύρο σώμα, μωβ λεπτομέρειες (ακροπτερύγια, στεφάνη μύτης, άκρες έλικα, spinner)
// =========================================================================
const COLORS = {
  skin: "#1c2027",
  wing: "#1f232a",
  panel: "#262a32",
  tip: "#2b3039",
  slot: "#050608",
  hinge: "#5b6472",
  gear: "#3f4652",
  tyre: "#0a0a0c",
  propGrey: "#1d2027",
  purple: "#9333ea",
  purpleDark: "#581c87",
  number: "#e5e7eb",
};

// =========================================================================
// ΚΟΙΝΕΣ ΔΙΑΣΤΑΣΕΙΣ ΠΤΕΡΥΓΑΣ: ευθεία πτέρυγα μεγάλου λόγου επιμήκους
// =========================================================================
const WING_CONFIG = {
  span: 3.1,
  tipLength: 0.1,
  rootChord: 0.72,
  tipChord: 0.52,
  thickness: 0.08,
  sweep: 0.03,
  dihedral: 0.08,
};

// Αεροτομή: χείλος προσβολής (LE) στο x = -halfRoot, χείλος εκφυγής (TE) στο x = +halfRoot
function buildAirfoilShape(rootChord: number, thickness: number) {
  const shape = new THREE.Shape();
  const halfRoot = rootChord / 2;

  shape.moveTo(-halfRoot, 0);
  shape.bezierCurveTo(
    -halfRoot * 0.4,
    thickness * 1.1,
    halfRoot * 0.3,
    thickness * 0.7,
    halfRoot,
    0,
  );
  shape.bezierCurveTo(
    halfRoot * 0.3,
    -thickness * 0.35,
    -halfRoot * 0.4,
    -thickness * 0.45,
    -halfRoot,
    0,
  );
  return shape;
}

// Πάνω επιφάνεια της αεροτομής: ύψος y σε θέση χορδής px (για γραμμές πηδαλίων κ.λπ.)
function airfoilUpperY(rootChord: number, thickness: number, px: number) {
  const pts = buildAirfoilShape(rootChord, thickness).getPoints(40).slice(0, 41);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]!;
    const b = pts[i + 1]!;
    if (px >= a.x && px <= b.x) {
      const t = (px - a.x) / Math.max(b.x - a.x, 1e-6);
      return THREE.MathUtils.lerp(a.y, b.y, t);
    }
  }
  return 0;
}

// Αντιστρέφει τη φορά των τριγώνων (χρειάζεται μετά από καθρέφτισμα scale(-1))
function flipWinding(geom: THREE.BufferGeometry) {
  const g = geom.index ? geom.toNonIndexed() : geom;
  Object.values(g.attributes).forEach((attr) => {
    const n = attr.itemSize;
    for (let i = 0; i < attr.count; i += 3) {
      for (let k = 0; k < n; k++) {
        const a = attr.array[(i + 1) * n + k]!;
        attr.array[(i + 1) * n + k] = attr.array[(i + 2) * n + k]!;
        attr.array[(i + 2) * n + k] = a;
      }
    }
    attr.needsUpdate = true;
  });
  return g;
}

// Εξώθηση αεροτομής κατά το εκπέτασμα. Το LE κοιτάει ΠΑΝΤΑ προς τη μύτη (+z)
// και στις δύο πτέρυγες (η αριστερή είναι καθρέφτισμα της δεξιάς).
function extrudeAirfoil(shape: THREE.Shape, depth: number, bevel: number, direction: number) {
  let geom: THREE.BufferGeometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geom.rotateY(Math.PI / 2); // εκπέτασμα -> +x, LE -> +z
  if (direction === -1) {
    geom.scale(-1, 1, 1);
    geom = flipWinding(geom);
  }
  return geom;
}

// Taper + sweep + dihedral ανάλογα με την απόσταση από τη ρίζα
type Planform = {
  span: number;
  rootChord: number;
  tipChord: number;
  sweep: number;
  dihedral: number;
};

function applyPlanform(
  geom: THREE.BufferGeometry,
  { span, rootChord, tipChord, sweep, dihedral }: Planform,
) {
  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(Math.abs(x) / Math.max(span, 0.0001), 0, 1);
    const taper = THREE.MathUtils.lerp(1, tipChord / Math.max(rootChord, 0.0001), t);
    pos.setZ(i, z * taper - t * sweep);
    pos.setY(i, y * taper + t * dihedral);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/** Παράμετροι πτέρυγας/ουραίου (όλες προαιρετικές — έχουν προεπιλογές). */
type SurfaceParams = {
  span?: number;
  tipLength?: number;
  rootChord?: number;
  tipChord?: number;
  thickness?: number;
  sweep?: number;
  dihedral?: number;
  direction?: number;
  ribFractions?: number[];
};

// =========================================================================
// LIGHTWEIGHT AIRFOIL / TAIL SURFACE GEOMETRY HELPER
// =========================================================================
function createAirfoilSurfaceGeometry({
  span = 3.1,
  rootChord = 0.75,
  tipChord = 0.45,
  thickness = 0.08,
  sweep = 0.12,
  dihedral = 0.12,
  direction = -1,
}: SurfaceParams) {
  const geom = extrudeAirfoil(
    buildAirfoilShape(rootChord, thickness),
    span,
    thickness * 0.12,
    direction,
  );
  return applyPlanform(geom, { span, rootChord, tipChord, sweep, dihedral });
}

// =========================================================================
// ΑΚΡΟΠΤΕΡΥΓΙΟ ΠΟΥ ΑΚΟΛΟΥΘΕΙ TAPER, SWEEP & DIHEDRAL
// =========================================================================
function createWingtipGeometry({
  span = 3.1,
  tipLength = 0.1,
  rootChord = 0.75,
  tipChord = 0.45,
  thickness = 0.08,
  sweep = 0.12,
  dihedral = 0.12,
  direction = -1,
}: SurfaceParams) {
  const geom = extrudeAirfoil(
    buildAirfoilShape(rootChord, thickness * 0.96),
    tipLength,
    thickness * 0.08,
    direction,
  );
  geom.translate(direction * (span - tipLength * 0.15), 0, 0);
  return applyPlanform(geom, { span, rootChord, tipChord, sweep, dihedral });
}

// Μετατροπή σημείου αεροτομής (px, py) σε θέση πάνω στην πτέρυγα σε ποσοστό εκπετάσματος t
type WingFrame = Planform & { direction: number };

function wingPoint(
  { span, rootChord, tipChord, sweep, dihedral, direction }: WingFrame,
  px: number,
  py: number,
  t: number,
  inset = 1,
): [number, number, number] {
  const taper = THREE.MathUtils.lerp(1, tipChord / Math.max(rootChord, 0.0001), t);
  return [direction * t * span, py * taper * inset + t * dihedral, -px * taper * inset - t * sweep];
}

// =========================================================================
// ΑΥΤΟΜΑΤΟΠΟΙΗΜΕΝΑ ΕΣΩΤΕΡΙΚΑ RIBS & CARBON SPAR
// =========================================================================
function createWingRibsGeometry({
  span = 3.1,
  rootChord = 0.75,
  tipChord = 0.45,
  thickness = 0.08,
  sweep = 0.12,
  dihedral = 0.12,
  direction = -1,
  ribFractions = [0.15, 0.3, 0.45, 0.6, 0.75, 0.88],
}: SurfaceParams) {
  const cfg = { span, rootChord, tipChord, sweep, dihedral, direction };
  const profilePoints = buildAirfoilShape(rootChord, thickness).getPoints(20);
  const vertices: number[] = [];

  ribFractions.forEach((t) => {
    for (let i = 0; i < profilePoints.length - 1; i++) {
      const p = profilePoints[i]!;
      const q = profilePoints[i + 1]!;
      const a = wingPoint(cfg, p.x, p.y, t, 0.96);
      const b = wingPoint(cfg, q.x, q.y, t, 0.96);
      vertices.push(...a, ...b);
    }
  });

  // Κύρια δοκός (spar) στο ~30% της χορδής
  const sparPx = -rootChord * 0.2;
  vertices.push(...wingPoint(cfg, sparPx, 0, 0.02, 0.96), ...wingPoint(cfg, sparPx, 0, 0.94, 0.96));

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  return geom;
}

// =========================================================================
// ΓΡΑΜΜΕΣ ΠΗΔΑΛΙΩΝ (flap + aileron) ΠΑΝΩ ΣΤΗΝ ΠΤΕΡΥΓΑ
// =========================================================================
function createControlSurfaceLines({
  span,
  rootChord,
  tipChord,
  thickness,
  sweep,
  dihedral,
  direction,
}: WingFrame & { thickness: number }) {
  const cfg = { span, rootChord, tipChord, sweep, dihedral, direction };
  const half = rootChord / 2;
  const hingePx = half * 0.42; // ~71% της χορδής
  const teX = half * 0.98;
  const lift = 0.004;
  const upper = (px: number) => airfoilUpperY(rootChord, thickness, px) + lift;
  const v: number[] = [];
  const seg = (px1: number, t1: number, px2: number, t2: number) => {
    v.push(...wingPoint(cfg, px1, upper(px1), t1), ...wingPoint(cfg, px2, upper(px2), t2));
  };

  // flap: 8% -> 48%, aileron: 52% -> 92% του εκπετάσματος
  (
    [
      [0.08, 0.48],
      [0.52, 0.92],
    ] as const
  ).forEach(([a, b]) => {
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const t1 = a + ((b - a) * i) / steps;
      const t2 = a + ((b - a) * (i + 1)) / steps;
      seg(hingePx, t1, hingePx, t2);
    }
    seg(hingePx, a, teX, a);
    seg(hingePx, b, teX, b);
  });

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  return geom;
}

// =========================================================================
// ΑΤΡΑΚΤΟΣ: "κουτιαστή" διατομή με στρογγυλεμένες γωνίες (superellipse)
// z: θέση κατά μήκος, w/h: πλάτος/ύψος, yc: κέντρο διατομής, n: πόσο τετράγωνη
// =========================================================================
type FuselageSection = { z: number; w: number; h: number; yc: number; n: number };

const FUSELAGE_SECTIONS: FuselageSection[] = [
  { z: 1.62, w: 0.22, h: 0.22, yc: 0.0, n: 2.2 },
  { z: 1.45, w: 0.36, h: 0.36, yc: 0.01, n: 2.6 },
  { z: 1.1, w: 0.52, h: 0.5, yc: 0.03, n: 3.2 },
  { z: 0.6, w: 0.62, h: 0.58, yc: 0.05, n: 4.5 },
  { z: 0.1, w: 0.64, h: 0.6, yc: 0.05, n: 5.0 },
  { z: -0.5, w: 0.58, h: 0.54, yc: 0.06, n: 5.0 },
  { z: -1.1, w: 0.42, h: 0.4, yc: 0.08, n: 4.2 },
  { z: -1.7, w: 0.26, h: 0.26, yc: 0.1, n: 3.0 },
  { z: -2.2, w: 0.16, h: 0.17, yc: 0.11, n: 2.6 },
  { z: -2.5, w: 0.1, h: 0.11, yc: 0.12, n: 2.4 },
];

const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 *
  (2 * p1 +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

// Ομαλή παρεμβολή της διατομής σε οποιοδήποτε z
function getFuselageSection(z: number): FuselageSection {
  const S = FUSELAGE_SECTIONS;
  // p(k): η διατομή k, "κολλημένη" στα όρια του πίνακα
  const p = (k: number) => S[THREE.MathUtils.clamp(k, 0, S.length - 1)]!;
  const first = p(0);
  const last = p(S.length - 1);
  if (z >= first.z) return { ...first };
  if (z <= last.z) return { ...last };
  let i = 0;
  while (i < S.length - 1 && !(z <= p(i).z && z >= p(i + 1).z)) i++;
  const t = (p(i).z - z) / (p(i).z - p(i + 1).z);
  const out: FuselageSection = { z, w: 0, h: 0, yc: 0, n: 0 };
  (["w", "h", "yc", "n"] as const).forEach((key) => {
    out[key] = catmull(p(i - 1)[key], p(i)[key], p(i + 1)[key], p(i + 2)[key], t);
  });
  return out;
}

function fuselageSurfacePoint(z: number, theta: number, offset = 0) {
  const s = getFuselageSection(z);
  const c = Math.cos(theta);
  const sn = Math.sin(theta);
  const e = 2 / s.n;
  const x = (s.w / 2 + offset) * Math.sign(c) * Math.pow(Math.abs(c), e);
  const y = s.yc + (s.h / 2 + offset) * Math.sign(sn) * Math.pow(Math.abs(sn), e);
  return new THREE.Vector3(x, y, z);
}

function createFuselageGeometry({
  rings = 72,
  radial = 48,
}: { rings?: number; radial?: number } = {}) {
  const zFront = FUSELAGE_SECTIONS[0]!.z;
  const zBack = FUSELAGE_SECTIONS[FUSELAGE_SECTIONS.length - 1]!.z;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const z = THREE.MathUtils.lerp(zFront, zBack, r / rings);
    for (let k = 0; k < radial; k++) {
      const p = fuselageSurfacePoint(z, (k / radial) * Math.PI * 2);
      positions.push(p.x, p.y, p.z);
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let k = 0; k < radial; k++) {
      const a = r * radial + k;
      const b = r * radial + ((k + 1) % radial);
      const c = (r + 1) * radial + k;
      const d = (r + 1) * radial + ((k + 1) % radial);
      indices.push(a, c, b, b, c, d);
    }
  }
  // Καπάκια μπροστά (πίσω από το spinner) και πίσω
  const front = positions.length / 3;
  const sf = getFuselageSection(zFront);
  positions.push(0, sf.yc, zFront + 0.01);
  const back = front + 1;
  const sb = getFuselageSection(zBack);
  positions.push(0, sb.yc, zBack - 0.03);
  const last = rings * radial;
  for (let k = 0; k < radial; k++) {
    indices.push(front, k, (k + 1) % radial);
    indices.push(back, last + ((k + 1) % radial), last + k);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

// Κομμάτι επιφάνειας πάνω στην άτρακτο (καπάκι/hatch, σχισμή αερισμού)
function createFuselagePatchGeometry({
  zStart,
  zEnd,
  thetaCenter = Math.PI / 2,
  arc = 0.8,
  offset = 0.004,
  zSeg = 16,
  aSeg = 16,
}: {
  zStart: number;
  zEnd: number;
  thetaCenter?: number;
  arc?: number;
  offset?: number;
  zSeg?: number;
  aSeg?: number;
}) {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= zSeg; i++) {
    const z = THREE.MathUtils.lerp(zStart, zEnd, i / zSeg);
    for (let j = 0; j <= aSeg; j++) {
      const th = thetaCenter + (j / aSeg - 0.5) * arc;
      const p = fuselageSurfacePoint(z, th, offset);
      positions.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < zSeg; i++) {
    for (let j = 0; j < aSeg; j++) {
      const a = i * (aSeg + 1) + j;
      const b = a + 1;
      const c = a + aSeg + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

// =========================================================================
// ΠΤΕΡΥΓΙΟ ΕΛΙΚΑ με μωβ άκρη (vertex colors)
// =========================================================================
function createPropellerBladeGeometry({
  length = 0.5,
  rootWidth = 0.06,
  midWidth = 0.12,
  tipWidth = 0.05,
  thickness = 0.016,
  tipFraction = 0.16,
}: {
  length?: number;
  rootWidth?: number;
  midWidth?: number;
  tipWidth?: number;
  thickness?: number;
  tipFraction?: number;
}) {
  const shape = new THREE.Shape();
  shape.moveTo(-rootWidth / 2, 0);
  shape.quadraticCurveTo(0, thickness, rootWidth / 2, 0);
  shape.quadraticCurveTo(0, -thickness * 0.7, -rootWidth / 2, 0);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    steps: 24,
    bevelEnabled: true,
    bevelThickness: thickness * 0.15,
    bevelSize: thickness * 0.15,
    bevelSegments: 1,
    curveSegments: 10,
  });

  geom.rotateX(-Math.PI / 2);

  const pos = geom.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const grey = new THREE.Color(COLORS.propGrey);
  const purple = new THREE.Color(COLORS.purple);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const t = THREE.MathUtils.clamp(y / Math.max(length, 0.0001), 0, 1);

    const midBoost = Math.sin(t * Math.PI) * (midWidth - rootWidth);
    const endTaper = THREE.MathUtils.lerp(0, tipWidth - rootWidth, t * t);
    const widthScale = Math.max(
      0.25,
      (rootWidth + midBoost + endTaper) / Math.max(rootWidth, 0.0001),
    );

    const twist = 0.55 - t * 0.35;
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);
    const sx = x * widthScale;
    const sz = z * (1 - t * 0.45);

    pos.setX(i, sx * cosT - sz * sinT);
    pos.setZ(i, sx * sinT + sz * cosT);

    // Στρογγυλεμένη άκρη
    if (t > 0.92) pos.setX(i, pos.getX(i) * (1 - (t - 0.92) * 4));

    const c = t > 1 - tipFraction ? purple : grey;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  pos.needsUpdate = true;
  geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geom.computeVertexNormals();
  return geom;
}

// =========================================================================
// ΣΚΙΔΙΟ ΚΥΡΙΟΥ ΣΚΕΛΟΥΣ: καμπυλωτό ελατήριο (όπως στη φωτογραφία)
// =========================================================================
function createMainGearStrutGeometry(side: number) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.02, -0.14, 0.01),
    new THREE.Vector3(side * 0.07, -0.34, 0.0),
    new THREE.Vector3(side * 0.1, -0.5, -0.02),
  ]);
  return new THREE.TubeGeometry(curve, 24, 0.012, 8, false);
}

// Αριθμός "20" ως υφή καμβά (δεν χρειάζεται γραμματοσειρά από CDN)
function createNumberTexture(text = "20", color = "#1e293b") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.font = '700 132px "Inter", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, 128, 86);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const MAIN_GEAR_SPAN = 0.42; // απόσταση σκελών από τη ρίζα της πτέρυγας
const PROP_BLADES = 3;

type EuroaviaUAVProps = {
  xrayMode: boolean;
  setHovered: (hovered: boolean) => void;
  activeStep: number;
  setActiveStep: (step: number) => void;
};

type MatRef = RefObject<THREE.MeshStandardMaterial | null>;

export function EuroaviaUAV({ xrayMode, setHovered, activeStep, setActiveStep }: EuroaviaUAVProps) {
  const rootRef = useRef<THREE.Group>(null);
  const fuselageShellRef = useRef<THREE.Group>(null);
  const wingLeftRef = useRef<THREE.Group>(null);
  const wingRightRef = useRef<THREE.Group>(null);
  const tailGroupRef = useRef<THREE.Group>(null);
  const avionicsGroupRef = useRef<THREE.Group>(null);
  const propRef = useRef<THREE.Group>(null);
  const propSpinRef = useRef<THREE.Group>(null);

  const skinMatRef: MatRef = useRef(null);
  const hatchMatRef: MatRef = useRef(null);
  const wingLeftMatRef: MatRef = useRef(null);
  const wingRightMatRef: MatRef = useRef(null);
  const wingLeftTipMatRef: MatRef = useRef(null);
  const wingRightTipMatRef: MatRef = useRef(null);
  const leftRibsMatRef = useRef<THREE.LineBasicMaterial>(null);
  const rightRibsMatRef = useRef<THREE.LineBasicMaterial>(null);
  const tailMatRef: MatRef = useRef(null);
  const tailSurfLeftMatRef: MatRef = useRef(null);
  const tailSurfRightMatRef: MatRef = useRef(null);
  const propMatRef: MatRef = useRef(null);
  const gearMatRef: MatRef = useRef(null);

  const isMobile = useIsMobile(768);

  const { camera } = useThree();
  const camTarget = useRef(new THREE.Vector3(0, 0, 0));

  const [isPaused, setIsPaused] = useState(debugState.isDebug);

  const showLeftHUD = isLabelVisible(isMobile, activeStep, 2) && !(isMobile && activeStep === 1);
  const showRightHUD = isMobile && activeStep === 1;

  const handlePartPointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
  };

  const handlePartPointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
  };

  const hover = { onPointerOver: handlePartPointerOver, onPointerOut: handlePartPointerOut };

  // --- Γεωμετρίες -------------------------------------------------------------
  const geoms = useMemo(() => {
    const vTail = {
      span: 0.92,
      rootChord: 0.38,
      tipChord: 0.22,
      thickness: 0.045,
      sweep: 0.14,
      dihedral: 0.04,
    };
    return {
      fuselage: createFuselageGeometry(),
      hatch: createFuselagePatchGeometry({ zStart: 0.95, zEnd: -0.3, arc: 0.95, offset: 0.004 }),
      slot: createFuselagePatchGeometry({
        zStart: -0.95,
        zEnd: -1.05,
        arc: 0.55,
        offset: 0.006,
        zSeg: 2,
        aSeg: 8,
      }),
      propBlade: createPropellerBladeGeometry({}),
      leftWing: createAirfoilSurfaceGeometry({ ...WING_CONFIG, direction: -1 }),
      rightWing: createAirfoilSurfaceGeometry({ ...WING_CONFIG, direction: 1 }),
      leftWingtip: createWingtipGeometry({ ...WING_CONFIG, direction: -1 }),
      rightWingtip: createWingtipGeometry({ ...WING_CONFIG, direction: 1 }),
      leftRibs: createWingRibsGeometry({ ...WING_CONFIG, direction: -1 }),
      rightRibs: createWingRibsGeometry({ ...WING_CONFIG, direction: 1 }),
      leftHinges: createControlSurfaceLines({ ...WING_CONFIG, direction: -1 }),
      rightHinges: createControlSurfaceLines({ ...WING_CONFIG, direction: 1 }),
      vTailLeft: createAirfoilSurfaceGeometry({ ...vTail, direction: -1 }),
      vTailRight: createAirfoilSurfaceGeometry({ ...vTail, direction: 1 }),
      strutLeft: createMainGearStrutGeometry(-1),
      strutRight: createMainGearStrutGeometry(1),
    };
  }, []);

  const numberTex = useMemo(() => createNumberTexture("20", COLORS.number), []);

  useEffect(() => {
    return () => {
      Object.values(geoms).forEach((g) => g.dispose());
      numberTex.dispose();
    };
  }, [geoms, numberTex]);

  useEffect(() => {
    const unsubscribe = debugState.subscribe((status) => {
      setIsPaused(status);
    });
    return unsubscribe;
  }, []);

  useFrame((state, delta) => {
    if (isPaused) return;

    if (propSpinRef.current) {
      propSpinRef.current.rotation.z += delta * 3.5;
    }

    if (rootRef.current) {
      const targetRotY = (state.pointer.x * Math.PI) / 12;
      const targetRotX = -(state.pointer.y * Math.PI) / 16;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        0.05,
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        0.05,
      );
    }

    camera.lookAt(camTarget.current);

    const targetOpacity = xrayMode ? 0.22 : 0.97;
    [
      skinMatRef,
      hatchMatRef,
      wingLeftMatRef,
      wingRightMatRef,
      wingLeftTipMatRef,
      wingRightTipMatRef,
      tailMatRef,
      tailSurfLeftMatRef,
      tailSurfRightMatRef,
      propMatRef,
      gearMatRef,
    ].forEach((ref) => {
      if (ref.current) {
        ref.current.opacity = THREE.MathUtils.lerp(ref.current.opacity, targetOpacity, 0.08);
        ref.current.wireframe = xrayMode;
        ref.current.depthWrite = !xrayMode;
      }
    });

    const targetRibsOpacity = xrayMode ? 0.95 : 0.0;
    [leftRibsMatRef, rightRibsMatRef].forEach((ref) => {
      if (ref.current) {
        ref.current.opacity = THREE.MathUtils.lerp(ref.current.opacity, targetRibsOpacity, 0.1);
      }
    });
  });

  useLayoutEffect(() => {
    const coords = isMobile ? CAM_COORDS.mobile : CAM_COORDS.desktop;

    const wingLeft = wingLeftRef.current;
    const wingRight = wingRightRef.current;
    const fuselageShell = fuselageShellRef.current;
    const tailGroup = tailGroupRef.current;
    const prop = propRef.current;
    const avionicsGroup = avionicsGroupRef.current;
    if (!wingLeft || !wingRight || !fuselageShell || !tailGroup || !prop || !avionicsGroup) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline(
        debugState.isDebug
          ? {}
          : {
              scrollTrigger: {
                trigger: "#scroll-wrapper",
                start: "top top",
                end: "bottom bottom",
                scrub: 1.2,
                onUpdate: (self) => {
                  const step = Math.min(5, Math.floor(self.progress * 6));
                  setActiveStep(step);
                },
              },
            },
      );

      tl.to(wingLeft.position, { x: -1.6, y: 0.2, duration: 2, ease: "power2.out" }, 0)
        .to(wingRight.position, { x: 1.6, y: 0.2, duration: 2, ease: "power2.out" }, 0)
        .to(fuselageShell.position, { y: 1.4, duration: 2, ease: "power2.out" }, 0)
        .to(tailGroup.position, { z: -1.6, y: 0.5, duration: 2, ease: "power2.out" }, 0)
        .to(prop.position, { z: 2.6, duration: 2, ease: "power2.out" }, 0)
        .to(avionicsGroup.position, { y: -0.2, duration: 2, ease: "power2.out" }, 0)
        .to(camera.position, { ...coords.step1.position, duration: 2 }, 0)
        .to(camTarget.current, { ...coords.step1.target, duration: 2 }, 0)

        .to(camera.position, { ...coords.step2.position, duration: 2, ease: "power1.inOut" }, 2)
        .to(camTarget.current, { ...coords.step2.target, duration: 2, ease: "power1.inOut" }, 2)

        .to(camera.position, { ...coords.step3.position, duration: 2, ease: "power1.inOut" }, 4)
        .to(camTarget.current, { ...coords.step3.target, duration: 2, ease: "power1.inOut" }, 4)

        .to(camera.position, { ...coords.step4.position, duration: 2, ease: "power1.inOut" }, 6)
        .to(camTarget.current, { ...coords.step4.target, duration: 2, ease: "power1.inOut" }, 6)
        .to(avionicsGroup.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 2 }, 6)

        .to(wingLeft.position, { x: 0, y: 0, duration: 2 }, 8)
        .to(wingRight.position, { x: 0, y: 0, duration: 2 }, 8)
        .to(fuselageShell.position, { y: 0, duration: 2 }, 8)
        .to(tailGroup.position, { z: 0, y: 0, duration: 2 }, 8)
        .to(prop.position, { z: 1.68, duration: 2 }, 8)
        .to(avionicsGroup.position, { y: 0, duration: 2 }, 8)
        .to(avionicsGroup.scale, { x: 1, y: 1, z: 1, duration: 2 }, 8)
        .to(camera.position, { ...coords.step5.position, duration: 2 }, 8)
        .to(camTarget.current, { ...coords.step5.target, duration: 2 }, 8);

      if (debugState.isDebug) {
        tl.pause();
        tl.seek(activeStep * 2);
      }
    });

    return () => ctx.revert();
  }, [camera, setActiveStep, isMobile]);

  // Θέσεις που υπολογίζονται από τη γεωμετρία
  const noseGearZ = 1.12;
  const noseBottomY = getFuselageSection(noseGearZ).yc - getFuselageSection(noseGearZ).h / 2;
  const wingRoot: [number, number, number] = [0.32, 0.05, 0.05]; // θέση ρίζας πτέρυγας (x με πρόσημο ανά πλευρά)
  const gearRootY =
    wingRoot[1] + (MAIN_GEAR_SPAN / WING_CONFIG.span) * WING_CONFIG.dihedral - 0.028;
  // Όλοι οι τροχοί ακουμπάνε στο ίδιο επίπεδο (κάτω άκρη κύριων τροχών)
  const groundY = gearRootY - 0.5 - 0.09;
  const noseWheelDrop = noseBottomY - (groundY + 0.07);
  const numberPos = (side: number): [number, number, number] => [
    side * 1.75,
    0.05 + (1.75 / WING_CONFIG.span) * WING_CONFIG.dihedral + 0.05,
    0.05 - (1.75 / WING_CONFIG.span) * WING_CONFIG.sweep,
  ];

  const skinMaterial = (ref: MatRef, color = COLORS.skin) => (
    <meshStandardMaterial
      ref={ref}
      color={color}
      metalness={0.45}
      roughness={0.32}
      transparent
      opacity={0.97}
    />
  );

  const renderMainGear = (side: number, strutGeom: THREE.BufferGeometry) => (
    <group position={[side * (wingRoot[0] + MAIN_GEAR_SPAN), gearRootY, 0.14]}>
      <mesh geometry={strutGeom} castShadow {...hover}>
        <meshStandardMaterial
          ref={side < 0 ? gearMatRef : null}
          color={COLORS.gear}
          metalness={0.8}
          roughness={0.3}
          transparent
          opacity={0.97}
        />
      </mesh>
      {/* Τροχός */}
      <group position={[side * 0.1, -0.5, -0.02]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow {...hover}>
          <cylinderGeometry args={[0.09, 0.09, 0.045, 24]} />
          <meshStandardMaterial color={COLORS.tyre} roughness={0.85} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[side * 0.024, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.01, 16]} />
          <meshStandardMaterial color={COLORS.panel} metalness={0.7} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );

  return (
    <group ref={rootRef}>
      <Float speed={1.4} rotationIntensity={0.1} floatIntensity={0.25}>
        {/* FUSELAGE */}
        <group ref={fuselageShellRef}>
          <mesh geometry={geoms.fuselage} castShadow receiveShadow {...hover}>
            {skinMaterial(skinMatRef)}
          </mesh>

          {/* Καπάκι πρόσβασης (hatch) στη ράχη */}
          <mesh geometry={geoms.hatch} castShadow {...hover}>
            <meshStandardMaterial
              ref={hatchMatRef}
              color={COLORS.panel}
              metalness={0.45}
              roughness={0.4}
              transparent
              opacity={0.97}
              side={THREE.DoubleSide}
              polygonOffset
              polygonOffsetFactor={-2}
            />
          </mesh>

          {/* Σκούρα σχισμή αερισμού στη ράχη */}
          <mesh geometry={geoms.slot}>
            <meshStandardMaterial
              color={COLORS.slot}
              roughness={0.9}
              side={THREE.DoubleSide}
              polygonOffset
              polygonOffsetFactor={-4}
            />
          </mesh>

          {/* Μπροστινή στεφάνη κινητήρα (cowling) */}
          <mesh position={[0, 0, 1.63]} rotation={[Math.PI / 2, 0, 0]} castShadow {...hover}>
            <cylinderGeometry args={[0.085, 0.11, 0.06, 28]} />
            <meshStandardMaterial
              color={COLORS.purple}
              emissive={COLORS.purpleDark}
              emissiveIntensity={0.2}
              metalness={0.25}
              roughness={0.35}
            />
          </mesh>

          {/* Ρινικό σκέλος προσγείωσης */}
          <group position={[0, noseBottomY, noseGearZ]}>
            <mesh position={[0, -noseWheelDrop / 2, 0]} castShadow>
              <cylinderGeometry args={[0.012, 0.012, noseWheelDrop, 10]} />
              <meshStandardMaterial color={COLORS.gear} metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, -noseWheelDrop + 0.075, 0]}>
              <boxGeometry args={[0.07, 0.012, 0.03]} />
              <meshStandardMaterial color={COLORS.gear} metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh
              position={[0, -noseWheelDrop, 0]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
              {...hover}
            >
              <cylinderGeometry args={[0.07, 0.07, 0.04, 22]} />
              <meshStandardMaterial color={COLORS.tyre} roughness={0.85} />
            </mesh>
          </group>

          <Html position={[0, 0.65, 0.4]} center distanceFactor={6}>
            <div
              className={`hud-label ${isLabelVisible(isMobile, activeStep, 3) ? "active-hud" : ""}`}
              style={{
                opacity: isLabelVisible(isMobile, activeStep, 3) ? 1 : 0,
                pointerEvents: isLabelVisible(isMobile, activeStep, 3) ? "auto" : "none",
                transition: "opacity 0.4s ease-in-out",
              }}
            >
              <strong>{hermes3dLabels.monocoque.title}</strong>
              <span>{hermes3dLabels.monocoque.text}</span>
            </div>
          </Html>
        </group>

        {/* AVIONICS */}
        <group ref={avionicsGroupRef}>
          <mesh position={[0, -0.05, 0.2]}>
            <boxGeometry args={[0.42, 0.06, 1.2]} />
            <meshStandardMaterial color="#065f46" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.02, 0.35]}>
            <boxGeometry args={[0.22, 0.05, 0.22]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
          </mesh>

          <Html position={[0.25, 0.55, 0.1]} center distanceFactor={4}>
            <div
              className={`hud-label ${isLabelVisible(isMobile, activeStep, 4) ? "active-hud" : ""}`}
              style={{
                opacity: isLabelVisible(isMobile, activeStep, 4) ? 1 : 0,
                pointerEvents: isLabelVisible(isMobile, activeStep, 4) ? "auto" : "none",
                transition: "opacity 0.4s ease-in-out",
              }}
            >
              <strong>{hermes3dLabels.avionics.title}</strong>
              <span>{hermes3dLabels.avionics.text}</span>
            </div>
          </Html>
        </group>

        {/* LEFT WING */}
        <group ref={wingLeftRef}>
          <group position={[-wingRoot[0], wingRoot[1], wingRoot[2]]}>
            <mesh geometry={geoms.leftWing} castShadow receiveShadow {...hover}>
              {skinMaterial(wingLeftMatRef, COLORS.wing)}
            </mesh>
            <mesh geometry={geoms.leftWingtip} castShadow {...hover}>
              <meshStandardMaterial
                ref={wingLeftTipMatRef}
                color={COLORS.purple}
                emissive={COLORS.purpleDark}
                emissiveIntensity={0.25}
                metalness={0.25}
                roughness={0.35}
                transparent
                opacity={0.97}
              />
            </mesh>
            <lineSegments geometry={geoms.leftHinges}>
              <lineBasicMaterial color={COLORS.hinge} transparent opacity={0.85} />
            </lineSegments>
            <lineSegments geometry={geoms.leftRibs}>
              <lineBasicMaterial ref={leftRibsMatRef} color="#a855f7" transparent opacity={0} />
            </lineSegments>
          </group>

          {renderMainGear(-1, geoms.strutLeft)}

          {/* Αριθμός πάνω στο αριστερό φτερό */}
          <mesh position={numberPos(-1)} rotation={[-Math.PI / 2, 0, -0.12]} renderOrder={2}>
            <planeGeometry args={[0.42, 0.26]} />
            <meshBasicMaterial map={numberTex} transparent depthWrite={false} toneMapped={false} />
          </mesh>
          <Html position={[-2.1, 0.4, 0.1]} center distanceFactor={6}>
            <div
              className={`hud-label ${showLeftHUD ? "active-hud" : ""}`}
              style={{
                opacity: showLeftHUD ? 1 : 0,
                pointerEvents: showLeftHUD ? "auto" : "none",
                transition: "opacity 0.4s ease-in-out",
              }}
            >
              <strong>{hermes3dLabels.portWing.title}</strong>
              <span>{hermes3dLabels.portWing.text}</span>
            </div>
          </Html>
        </group>

        {/* RIGHT WING */}
        <group ref={wingRightRef}>
          <group position={wingRoot}>
            <mesh geometry={geoms.rightWing} castShadow receiveShadow {...hover}>
              {skinMaterial(wingRightMatRef, COLORS.wing)}
            </mesh>
            <mesh geometry={geoms.rightWingtip} castShadow {...hover}>
              <meshStandardMaterial
                ref={wingRightTipMatRef}
                color={COLORS.purple}
                emissive={COLORS.purpleDark}
                emissiveIntensity={0.25}
                metalness={0.25}
                roughness={0.35}
                transparent
                opacity={0.97}
              />
            </mesh>
            <lineSegments geometry={geoms.rightHinges}>
              <lineBasicMaterial color={COLORS.hinge} transparent opacity={0.85} />
            </lineSegments>
            <lineSegments geometry={geoms.rightRibs}>
              <lineBasicMaterial ref={rightRibsMatRef} color="#a855f7" transparent opacity={0} />
            </lineSegments>
          </group>

          {renderMainGear(1, geoms.strutRight)}

          <mesh position={numberPos(1)} rotation={[-Math.PI / 2, 0, 0.12]} renderOrder={2}>
            <planeGeometry args={[0.42, 0.26]} />
            <meshBasicMaterial map={numberTex} transparent depthWrite={false} toneMapped={false} />
          </mesh>
          <Html position={[2.1, 0.4, 0.1]} center distanceFactor={6}>
            <div
              className={`hud-label ${showRightHUD ? "active-hud" : ""}`}
              style={{
                opacity: showRightHUD ? 1 : 0,
                pointerEvents: showRightHUD ? "auto" : "none",
                transition: "opacity 0.4s ease-in-out",
              }}
            >
              <strong>{hermes3dLabels.starboardWing.title}</strong>
              <span>{hermes3dLabels.starboardWing.text}</span>
            </div>
          </Html>
        </group>

        {/* V-TAIL ASSEMBLY */}
        <group ref={tailGroupRef}>
          <mesh position={[0, 0.115, -2.42]} rotation={[Math.PI / 2, 0, 0]} castShadow {...hover}>
            <cylinderGeometry args={[0.045, 0.06, 0.28, 16]} />
            {skinMaterial(tailMatRef)}
          </mesh>

          <group position={[-0.03, 0.13, -2.42]} rotation={[0, 0, -0.55]}>
            <mesh geometry={geoms.vTailLeft} castShadow receiveShadow {...hover}>
              {skinMaterial(tailSurfLeftMatRef, COLORS.wing)}
            </mesh>
          </group>

          <group position={[0.03, 0.13, -2.42]} rotation={[0, 0, 0.55]}>
            <mesh geometry={geoms.vTailRight} castShadow receiveShadow {...hover}>
              {skinMaterial(tailSurfRightMatRef, COLORS.wing)}
            </mesh>
          </group>

          <Html position={[0, 0.95, -2.5]} center distanceFactor={6}>
            <div
              className={`hud-label ${isLabelVisible(isMobile, activeStep, 3) ? "active-hud" : ""}`}
              style={{
                opacity: isLabelVisible(isMobile, activeStep, 3) ? 1 : 0,
                pointerEvents: isLabelVisible(isMobile, activeStep, 3) ? "auto" : "none",
                transition: "opacity 0.4s ease-in-out",
              }}
            >
              <strong>{hermes3dLabels.vTail.title}</strong>
              <span>{hermes3dLabels.vTail.text}</span>
            </div>
          </Html>
        </group>

        {/* PROPULSION SYSTEM: τρίφτερος έλικας με μωβ άκρες */}
        <group position={[0, 0, 1.68]} ref={propRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow {...hover}>
            <cylinderGeometry args={[0.055, 0.065, 0.1, 20]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
          </mesh>
          <group ref={propSpinRef} position={[0, 0, 0.06]}>
            {/* Spinner */}
            <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]} {...hover}>
              <coneGeometry args={[0.07, 0.13, 24]} />
              <meshStandardMaterial
                color={COLORS.purple}
                emissive={COLORS.purpleDark}
                emissiveIntensity={0.2}
                metalness={0.6}
                roughness={0.25}
              />
            </mesh>
            {Array.from({ length: PROP_BLADES }).map((_, i) => (
              <mesh
                key={i}
                geometry={geoms.propBlade}
                rotation={[0, 0, (i / PROP_BLADES) * Math.PI * 2]}
                castShadow
                {...hover}
              >
                <meshStandardMaterial
                  ref={i === 0 ? propMatRef : null}
                  vertexColors
                  metalness={0.4}
                  roughness={0.35}
                  transparent
                  opacity={xrayMode ? 0.22 : 0.97}
                  wireframe={xrayMode}
                />
              </mesh>
            ))}
          </group>
        </group>
      </Float>
    </group>
  );
}
