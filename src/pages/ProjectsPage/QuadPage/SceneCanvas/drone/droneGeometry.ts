import * as THREE from "three";

import type { Obstacle } from "./autopilot";

// =========================================================================
// ΔΙΑΣΤΑΣΕΙΣ QUADCOPTER (σε μονάδες σκηνής, ~μέτρα)
// =========================================================================
export const DRONE_CONFIG = {
  bodyWidth: 0.5,
  bodyHeight: 0.1,
  bodyLength: 0.72,
  armStart: 0.17,
  motorRadius: 0.55, // απόσταση κέντρου -> άξονα μοτέρ
  guardRadius: 0.22,
  propLength: 0.19,
};

// Τα 4 χέρια σε διάταξη X. angle: 0 = μπροστά (+z), θετικό = προς +x.
export type ArmDef = { id: string; angle: number; spin: number; front: boolean };

export const ARMS: ArmDef[] = [
  { id: "FL", angle: Math.PI / 4, spin: 1, front: true },
  { id: "FR", angle: -Math.PI / 4, spin: -1, front: true },
  { id: "RL", angle: (3 * Math.PI) / 4, spin: -1, front: false },
  { id: "RR", angle: (-3 * Math.PI) / 4, spin: 1, front: false },
];

// =========================================================================
// ΠΤΕΡΥΓΙΟ ΕΛΙΚΑ (ίδια λογική με το αεροπλανάκι, σε μικρότερη κλίμακα)
// Επιστρέφει πτερύγιο κατά μήκος του +z, επίπεδο στο xz.
// =========================================================================
export function createPropBladeGeometry({
  length = 0.19,
  rootWidth = 0.028,
  midWidth = 0.042,
  tipWidth = 0.014,
  thickness = 0.008,
}: {
  length?: number;
  rootWidth?: number;
  midWidth?: number;
  tipWidth?: number;
  thickness?: number;
} = {}) {
  const shape = new THREE.Shape();
  shape.moveTo(-rootWidth / 2, 0);
  shape.quadraticCurveTo(0, thickness, rootWidth / 2, 0);
  shape.quadraticCurveTo(0, -thickness * 0.7, -rootWidth / 2, 0);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: thickness * 0.15,
    bevelSize: thickness * 0.15,
    bevelSegments: 1,
    curveSegments: 8,
  });

  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(z / length, 0, 1);

    const midBoost = Math.sin(t * Math.PI) * (midWidth - rootWidth);
    const endTaper = THREE.MathUtils.lerp(0, tipWidth - rootWidth, t * t);
    const widthScale = Math.max(0.25, (rootWidth + midBoost + endTaper) / rootWidth);

    // Συστροφή (twist) του πτερυγίου γύρω από τον άξονά του
    const twist = 0.35 - t * 0.25;
    const sx = x * widthScale;
    const sy = y * (1 - t * 0.4);
    pos.setX(i, sx * Math.cos(twist) - sy * Math.sin(twist));
    pos.setY(i, sx * Math.sin(twist) + sy * Math.cos(twist));
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

// =========================================================================
// ΔΟΚΟΣ ΧΕΡΙΟΥ: κουτί που λεπταίνει προς το μοτέρ (κατά μήκος +z)
// =========================================================================
export function createArmGeometry({
  start = DRONE_CONFIG.armStart,
  end = DRONE_CONFIG.motorRadius,
  rootWidth = 0.06,
  tipWidth = 0.038,
  height = 0.028,
}: { start?: number; end?: number; rootWidth?: number; tipWidth?: number; height?: number } = {}) {
  const geom = new THREE.BoxGeometry(1, height, end - start, 1, 1, 6);
  geom.translate(0, 0, (start + end) / 2);
  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getZ(i) - start) / (end - start);
    pos.setX(i, Math.sign(pos.getX(i)) * THREE.MathUtils.lerp(rootWidth, tipWidth, t) * 0.5);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

// Ακτίνα αισθητήρα: λεπτός κύλινδρος από 0 έως 1 κατά μήκος του +z (scale.z = απόσταση)
export function createBeamGeometry(radius = 0.0045) {
  const g = new THREE.CylinderGeometry(radius, radius, 1, 6, 1, true);
  g.translate(0, 0.5, 0);
  g.rotateX(Math.PI / 2);
  return g;
}

// Κώνος πεδίου όρασης: κορυφή στο 0, βάση στο z = 1
export function createFovConeGeometry(halfAngle = 0.2) {
  const g = new THREE.ConeGeometry(Math.tan(halfAngle), 1, 20, 1, true);
  g.translate(0, -0.5, 0);
  g.rotateX(-Math.PI / 2);
  return g;
}

// "Βεντάλια" σάρωσης του LiDAR (οριζόντιος κυκλικός τομέας)
export function createScanFanGeometry(inner = 0.08, outer = 1.6, arc = 0.55) {
  const g = new THREE.RingGeometry(inner, outer, 32, 1, -Math.PI / 2 - arc / 2, arc);
  g.rotateX(-Math.PI / 2);
  return g;
}

// Αριθμός "20" ως υφή καμβά (χωρίς εξωτερική γραμματοσειρά / CDN)
export function createNumberTexture(text = "20") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '700 128px "JetBrains Mono", "Inter", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#090d16";
  ctx.strokeText(text, 128, 84);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, 128, 84);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Περίγραμμα "ζώνης ασφαλείας" γύρω από εμπόδιο (ό,τι βλέπει ο planner)
export function createSafetyOutline(o: Obstacle, inflate: number, y = 0.02) {
  const pts: THREE.Vector3[] = [];
  if (o.type === "pillar") {
    const r = o.r + inflate;
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r));
    }
  } else {
    const hx = o.w / 2;
    const hz = o.d / 2;
    const corners: [number, number, number][] = [
      [hx, hz, 0],
      [-hx, hz, Math.PI / 2],
      [-hx, -hz, Math.PI],
      [hx, -hz, (3 * Math.PI) / 2],
    ];
    corners.forEach(([cx, cz, a0]) => {
      for (let i = 0; i <= 12; i++) {
        const a = a0 + (i / 12) * (Math.PI / 2);
        pts.push(new THREE.Vector3(cx + Math.cos(a) * inflate, y, cz + Math.sin(a) * inflate));
      }
    });
    pts.push(pts[0]!.clone());
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}
