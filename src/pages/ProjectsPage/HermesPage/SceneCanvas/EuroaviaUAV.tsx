import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Bvh, Float, Html, useGLTF } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

import hermesModelUrl from "@/assets/models/hermes8.glb?url";
import { HERMES3D_SECTIONS, hermes3dLabels } from "@/data/hermes3dData";
import { useIsMobile } from "../hooks/useIsMobile";

import { debugState } from "./debugState";
import { AvionicsHarness } from "./avionicsHarness";
import { AVIONICS_PARTS } from "./avionicsLayout";
import { isLabelVisible } from "./isLabelVisible";

gsap.registerPlugin(ScrollTrigger);

// =========================================================================
// ΤΟ ΜΟΝΤΕΛΟ: HERMES VIII από το SolidWorks (STEP → GLB, συμπίεση meshopt)
// Μονάδες: μέτρα, Y προς τα πάνω, μύτη προς +Z, εκπέτασμα 2.46 m.
// Κόμβοι: Fuselage, CanCover, Cans/Can_1..6, WingPosX, WingNegX, Motor, Prop
// =========================================================================
const MODEL_SCALE = 2.2; // ώστε να "γεμίζει" τη σκηνή όπως το παλιό μοντέλο

// =========================================================================
// ΣΥΝΤΕΤΑΓΜΕΝΕΣ ΚΑΜΕΡΑΣ (SLOTS) — βρες νέες με ?debug=true&step=N
// =========================================================================
type CamSlot = {
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
};
type CamSet = Record<
  "hero" | "exploded" | "wing" | "body" | "avionics" | "payload" | "outro",
  CamSlot
>;

const DESKTOP_CAM: CamSet = {
  hero: { position: { x: 3.4, y: 1.6, z: 5.8 }, target: { x: -1.4, y: -0.2, z: 0.2 } },
  exploded: { position: { x: 4.6, y: 3.6, z: 6.8 }, target: { x: -0.5, y: 0.25, z: 0 } },
  wing: { position: { x: 1.3, y: 1.4, z: 3.7 }, target: { x: 2.3, y: 0.38, z: 0.3 } },
  body: { position: { x: -2.4, y: 1.7, z: -4.6 }, target: { x: 0.5, y: 0.15, z: -1.2 } },
  // Ηλεκτρολογικά: κοντινό στη μύτη (ESC, FC, μοτέρ), με τη μύτη στο δεξί μισό της οθόνης
  avionics: { position: { x: -1.5, y: 1.5, z: 3.9 }, target: { x: -0.75, y: 0.0, z: 1.55 } },
  // Νέο βήμα φορτίου: όλο το αεροσκάφος από πάνω
  payload: { position: { x: -1.6, y: 7.6, z: -2.4 }, target: { x: -1.6, y: 0, z: 0.2 } },
  outro: { position: { x: 3.6, y: 2.4, z: 6.4 }, target: { x: 0, y: 1.2, z: 0.2 } },
};

// Στο κινητό (κάθετη οθόνη) η κάμερα απομακρύνεται κατά μήκος της ίδιας γραμμής
const pullBack = (slot: CamSlot, k: number, dropTarget = 0): CamSlot => ({
  position: {
    x: slot.target.x * 0.3 + (slot.position.x - slot.target.x) * k,
    y: slot.target.y + (slot.position.y - slot.target.y) * k,
    z: slot.target.z + (slot.position.z - slot.target.z) * k,
  },
  target: { x: slot.target.x * 0.3, y: slot.target.y - dropTarget, z: slot.target.z },
});

const CAM_COORDS: { desktop: CamSet; mobile: CamSet } = {
  desktop: DESKTOP_CAM,
  mobile: {
    hero: pullBack(DESKTOP_CAM.hero, 2.0, 1.4),
    exploded: pullBack(DESKTOP_CAM.exploded, 1.9, 1.2),
    wing: { position: { x: 1.2, y: 3.4, z: 5.4 }, target: { x: 2.6, y: -0.6, z: 0.4 } },
    body: pullBack(DESKTOP_CAM.body, 1.8, 0.9),
    avionics: pullBack(DESKTOP_CAM.avionics, 1.9, 0.9),
    payload: { position: { x: 0, y: 14.5, z: -3.2 }, target: { x: 0, y: 0, z: 1.2 } },
    outro: pullBack(DESKTOP_CAM.outro, 2.0, 1.4),
  },
};

// Μετατοπίσεις exploded view (σε μέτρα μοντέλου, πριν το MODEL_SCALE)
// (το καπάκι και τα κουτάκια ΔΕΝ ανοίγουν εδώ: μόνο στο βήμα φορτίου)
const EXPLODE = {
  wing: { x: 0.55, y: 0.09 },
  motor: { z: 0.18 },
  prop: { z: 0.34 },
};
// Βήμα φορτίου (Air Cargo Challenge): το καπάκι ανοίγει και τα κουτάκια βγαίνουν ένα-ένα
const PAYLOAD = {
  coverOpen: -2.4, // rad: το καπάκι ανοίγει σαν πόρτα γύρω από τη δεξιά του ακμή (~137°)
  canLift: 0.36,
  canSpread: 0.05,
};

// =========================================================================
// ΧΡΩΜΑΤΑ: μαύρο σώμα με σκούρες μπλε λεπτομέρειες (όπως το πραγματικό σκάφος)
// =========================================================================
const COLORS = {
  body: new THREE.Color("#101319"),
  blue: new THREE.Color("#1d4ed8"),
  canBody: "#b9c4d6",
  motor: "#2b313c",
};

// X-RAY "blueprint": φωτεινές γραμμές σκελετού στο μπλε του πλέγματος
const XRAY = {
  lineColor: "#1e40af", // ίδιο μπλε με τις κύριες γραμμές του πλέγματος (sectionColor στο SceneCanvas)
  lineBoost: 1.8, // πόσο "ανάβει" (neon) χωρίς να αλλάξει απόχρωση
  edgeAngle: 28, // μοίρες: ακμή πιο απότομη από αυτή = γραμμή σκελετού
  shellOpacity: 0.06, // κελύφη σχεδόν αόρατα
  canOpacity: 0.35, // τα κουτάκια μένουν να φαίνονται λίγο
};

// Βήμα ηλεκτρολογικών: το κέλυφος γίνεται διάφανο για να φαίνεται η καλωδίωση
const AVIONICS = {
  step: 4,
  shellOpacity: 0.1,
  canOpacity: 0.25,
  lineOpacity: 0.35, // οι γραμμές του σκελετού, πιο αχνές από το X-RAY
};

// Ακολούθηση ποντικιού: "ζώνη ηρεμίας" γύρω από το αεροσκάφος (μονάδες σκηνής) και
// πόσα δευτερόλεπτα μετά την έξοδο από αυτήν ξαναρχίζει να ακολουθεί
const FOLLOW_MARGIN = 0.25;
const FOLLOW_RESUME_DELAY = 0.6;
// Πόσο γυρίζει (rad) προς το ποντίκι και πόσο γρήγορα
const FOLLOW = {
  yaw: Math.PI / 24, // δεξιά-αριστερά: ±7.5°
  pitch: Math.PI / 60, // πάνω-κάτω: ±3° (μεγαλύτερο το "ξαπλώνει" στην κόψη)
  speed: 2.5,
};

// =========================================================================
// ΝΕΚΡΕΣ ΖΩΝΕΣ: περιοχές του καμβά όπου ο κέρσορας αγνοείται εντελώς
// (το αεροσκάφος μένει ακίνητο εκεί που είναι και δεν ανάβει X-RAY).
// Τιμές σε κλάσματα του καμβά: x 0 = αριστερά → 1 = δεξιά, y 0 = πάνω → 1 = κάτω.
// steps (προαιρετικό): σε ποια βήματα ισχύει (0 = πρώτη κάρτα). Χωρίς steps = σε όλα.
// Για να τις δεις πάνω στη σελίδα: άνοιξε τη σελίδα με ?deadzones στο τέλος του URL.
// =========================================================================
type DeadZone = { x0: number; y0: number; x1: number; y1: number; steps?: number[] };
const DEAD_ZONES: DeadZone[] = [
  // Πρώτο βήμα: η λωρίδα πάνω από το αεροσκάφος (κάτω από το μενού)
  { x0: 0.4, y0: 0.12, x1: 1, y1: 0.36, steps: [0] },
];

// Είναι το σημείο (σε κλάσματα του καμβά) μέσα σε νεκρή ζώνη για αυτό το βήμα;
const inDeadZone = (u: number, v: number, step: number) =>
  DEAD_ZONES.some(
    (z) => (!z.steps || z.steps.includes(step)) && u >= z.x0 && u <= z.x1 && v >= z.y0 && v <= z.y1,
  );

// Ένα βήμα scroll ανά κάρτα (σήμερα 7). Κάθε βήμα = 2 μονάδες χρόνου στο timeline.
const STEP_COUNT = HERMES3D_SECTIONS.length;

type PartName = "Fuselage" | "CanCover" | "WingPosX" | "WingNegX" | "Motor" | "Prop";

type EuroaviaUAVProps = {
  xrayMode: boolean;
  setHovered: (hovered: boolean) => void;
  activeStep: number;
  setActiveStep: (step: number) => void;
};

// Μπλε "αυτοκόλλητα" με καθαρό όριο:
// Σε κάθε κορυφή γράφουμε μια τιμή f (θετική = μπλε, αρνητική = μαύρο) που αλλάζει γραμμικά
// με τη θέση. Ο shader αποφασίζει το χρώμα ανά pixel (όχι ανά κορυφή), οπότε το όριο βγαίνει
// ίσιο και κοφτό αντί για ξεθώριασμα πάνω στα τρίγωνα.
function paintMask(mesh: THREE.Mesh, signed: (p: THREE.Vector3) => number) {
  const geom = mesh.geometry;
  const pos = geom.getAttribute("position");
  const values = new Float32Array(pos.count);
  const p = new THREE.Vector3();
  // Οι θέσεις είναι συμπιεσμένες (quantized): μετατροπή σε μέτρα μέσω του matrixWorld
  mesh.updateWorldMatrix(true, false);
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
    values[i] = signed(p);
  }
  geom.setAttribute("paint", new THREE.BufferAttribute(values, 1));
}

// Προσθέτει στο υλικό το "αυτοκόλλητο": μπλε όπου paint > 0, με λεπτό anti-aliasing στο όριο
function addStickerShader(material: THREE.MeshStandardMaterial, stickerColor: THREE.Color) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms["uSticker"] = { value: stickerColor };
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute float paint;\nvarying float vPaint;",
      )
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPaint = paint;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform vec3 uSticker;\nvarying float vPaint;",
      )
      .replace(
        "#include <color_fragment>",
        [
          "#include <color_fragment>",
          "float stickerEdge = max(fwidth(vPaint), 1e-5);",
          "diffuseColor.rgb = mix(diffuseColor.rgb, uSticker, smoothstep(-stickerEdge, stickerEdge, vPaint));",
        ].join("\n"),
      );
  };
}

function HudLabel({
  position,
  visible,
  title,
  text,
  distanceFactor = 6,
}: {
  position: [number, number, number];
  visible: boolean;
  title: string;
  text: string;
  distanceFactor?: number;
}) {
  return (
    <Html position={position} center distanceFactor={distanceFactor}>
      <div
        className={`hud-label ${visible ? "active-hud" : ""}`}
        style={{
          opacity: visible ? 1 : 0,
          pointerEvents: visible ? "auto" : "none",
          transition: "opacity 0.4s ease-in-out",
        }}
      >
        <strong>{title}</strong>
        <span>{text}</span>
      </div>
    </Html>
  );
}

export function EuroaviaUAV({ xrayMode, setHovered, activeStep, setActiveStep }: EuroaviaUAVProps) {
  const rootRef = useRef<THREE.Group>(null);
  const fuselageRef = useRef<THREE.Group>(null);
  const coverRef = useRef<THREE.Group>(null);
  const cansRef = useRef<THREE.Group>(null);
  const wingPosRef = useRef<THREE.Group>(null);
  const wingNegRef = useRef<THREE.Group>(null);
  const motorRef = useRef<THREE.Group>(null);
  const propRef = useRef<THREE.Group>(null);

  const isMobile = useIsMobile(768);
  const { camera, gl, scene: threeScene } = useThree();
  const camTarget = useRef(new THREE.Vector3(0, 0, 0));
  const [isPaused, setIsPaused] = useState(debugState.isDebug);

  // useGLTF(url, draco = false, meshopt = true): χωρίς Draco (θα φόρτωνε decoder από CDN)
  const gltf = useGLTF(hermesModelUrl, false, true);

  // Αντίγραφο της σκηνής + υλικά (ώστε η σελίδα να μπορεί να ξαναφορτωθεί καθαρά)
  const model = useMemo(() => {
    const scene = gltf.scene.clone(true);
    const find = (name: string) => {
      const o = scene.getObjectByName(name);
      if (!o) throw new Error(`Hermes model: λείπει ο κόμβος ${name}`);
      return o;
    };

    const bodyMat = new THREE.MeshStandardMaterial({
      color: COLORS.body,
      metalness: 0.35,
      roughness: 0.22,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    });
    addStickerShader(bodyMat, COLORS.blue);

    const canMat = new THREE.MeshStandardMaterial({
      color: COLORS.canBody,
      metalness: 0.85,
      roughness: 0.28,
      transparent: true,
      opacity: 1,
    });
    const motorMat = new THREE.MeshStandardMaterial({
      color: COLORS.motor,
      metalness: 0.8,
      roughness: 0.3,
      transparent: true,
      opacity: 1,
    });

    const meshes: Record<string, THREE.Mesh> = {};
    scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const m = o as THREE.Mesh;
        m.castShadow = true;
        m.receiveShadow = true;
        meshes[m.name || m.parent?.name || ""] = m;
      }
    });

    // Κέντρο του έλικα (άξονας περιστροφής) σε μέτρα μοντέλου
    scene.updateMatrixWorld(true);
    const propHub = new THREE.Box3().setFromObject(find("Prop")).getCenter(new THREE.Vector3());

    // Μπλε λεπτομέρειες: ακροπτερύγια, άκρες V-ουράς, άκρες έλικα
    scene.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      const m = o as THREE.Mesh;
      const name = m.name;
      if (name.startsWith("Can_")) {
        m.material = canMat;
        return;
      }
      if (name === "Motor") {
        m.material = motorMat;
        return;
      }
      m.material = bodyMat;
      if (name === "WingPosX" || name === "WingNegX") {
        // ακροπτερύγιο: από |x| = 1.10 m και έξω
        paintMask(m, (p) => Math.abs(p.x) - 1.1);
      } else if (name === "Prop") {
        // άκρες έλικα: πέρα από 0.13 m από τον άξονα
        paintMask(m, (p) => Math.hypot(p.x - propHub.x, p.y - propHub.y) - 0.13);
      } else if (name === "Fuselage") {
        // άκρες της V-ουράς (πίσω και έξω)
        paintMask(m, (p) => Math.min(-0.85 - p.z, Math.abs(p.x) - 0.17));
      } else {
        paintMask(m, () => -1);
      }
    });

    const parts = {
      Fuselage: find("Fuselage"),
      CanCover: find("CanCover"),
      WingPosX: find("WingPosX"),
      WingNegX: find("WingNegX"),
      Motor: find("Motor"),
      Prop: find("Prop"),
    } satisfies Record<PartName, THREE.Object3D>;
    const cans = [1, 2, 3, 4, 5, 6].map((i) => find(`Can_${i}`));

    // Θέσεις για τις ετικέτες (κέντρα σε μέτρα μοντέλου)
    const center = (o: THREE.Object3D) =>
      new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());

    return {
      parts,
      cans,
      materials: [bodyMat, canMat, motorMat],
      canMat,
      anchors: {
        wingPos: center(parts.WingPosX),
        wingNeg: center(parts.WingNegX),
      },
      // Μεντεσές του καπακιού: η ακμή του στο +x, στο μέσο ύψος του
      coverHinge: (() => {
        const b = new THREE.Box3().setFromObject(parts.CanCover);
        return new THREE.Vector3(b.max.x, (b.min.y + b.max.y) / 2, 0);
      })(),
    };
  }, [gltf]);

  useEffect(() => () => model.materials.forEach((m) => m.dispose()), [model]);

  // X-RAY: οι ακμές του σκελετού ως φωτεινές μπλε γραμμές (σαν blueprint)
  const neonMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color(XRAY.lineColor).multiplyScalar(XRAY.lineBoost),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  const neonLines = useRef<THREE.LineSegments[]>([]);

  useEffect(() => {
    // Υπολογίζονται λίγο μετά τη φόρτωση, για να μην καθυστερεί η πρώτη εμφάνιση
    const timer = window.setTimeout(() => {
      const meshes: THREE.Mesh[] = [];
      [...Object.values(model.parts), ...model.cans].forEach((o) =>
        o.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) meshes.push(c as THREE.Mesh);
        }),
      );
      neonLines.current = meshes.map((mesh) => {
        const lines = new THREE.LineSegments(
          new THREE.EdgesGeometry(mesh.geometry, XRAY.edgeAngle),
          neonMat,
        );
        lines.visible = false;
        lines.raycast = () => {}; // οι γραμμές δεν μετράνε στο hover
        mesh.add(lines);
        return lines;
      });
    }, 60);

    return () => {
      window.clearTimeout(timer);
      neonLines.current.forEach((l) => {
        l.removeFromParent();
        l.geometry.dispose();
      });
      neonLines.current = [];
    };
  }, [model, neonMat]);

  useEffect(() => () => neonMat.dispose(), [neonMat]);

  // Αντανακλάσεις στο γυαλιστερό μαύρο: "δωμάτιο" που φτιάχνεται τοπικά (χωρίς HDR από CDN)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const previous = threeScene.environment;
    threeScene.environment = env;
    threeScene.environmentIntensity = 0.55;
    return () => {
      threeScene.environment = previous;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, threeScene]);

  useEffect(() => {
    const unsubscribe = debugState.subscribe((status) => setIsPaused(status));
    return unsubscribe;
  }, []);

  // ===================================================================================
  // HOVER → X-RAY
  // Δικός μας έλεγχος αντί για onPointerOver/Out: ο κέρσορας παρακολουθείται σε όλο το
  // παράθυρο (και πάνω από τα διάφανα overlays) και το X-RAY:
  //  - ανάβει αμέσως μόλις ο κέρσορας πέσει πάνω στο αεροσκάφος,
  //  - σβήνει μόνο αν περάσουν 0.3 s χωρίς επαφή (όχι αναβόσβημα σε κενά/ακμές),
  //  - όσο είναι αναμμένο, το αεροσκάφος σταματά να "ακολουθεί" το ποντίκι.
  // Ο έλικας εξαιρείται (γυρίζει συνέχεια κάτω από τον κέρσορα).
  // ===================================================================================
  const raycaster = useMemo(() => {
    const r = new THREE.Raycaster();
    (r as THREE.Raycaster & { firstHitOnly?: boolean }).firstHitOnly = true;
    return r;
  }, []);
  const pointerNdc = useRef(new THREE.Vector2(9, 9)); // 9 = εκτός οθόνης
  const hoverState = useRef({ on: false, lastHit: -1, lastNear: -1, frame: 0 });
  const nearBox = useMemo(() => new THREE.Box3(), []);
  const hoverTargets = useMemo(() => {
    const list: THREE.Object3D[] = [];
    [
      model.parts.Fuselage,
      model.parts.CanCover,
      model.parts.WingPosX,
      model.parts.WingNegX,
      model.parts.Motor,
      ...model.cans,
    ].forEach((o) => o.traverse((c) => (c as THREE.Mesh).isMesh && list.push(c)));
    return list;
  }, [model]);

  useEffect(() => {
    const canvas = gl.domElement;
    const blocked = (target: EventTarget | null) =>
      target instanceof Element &&
      !!target.closest(".card-pop-active, .navbar, .hud-label, a, button");
    const onMove = (e: PointerEvent) => {
      if (blocked(e.target)) {
        pointerNdc.current.set(9, 9);
        return;
      }
      const r = canvas.getBoundingClientRect();
      pointerNdc.current.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1,
      );
    };
    const onLeave = () => pointerNdc.current.set(9, 9);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      setHovered(false);
    };
  }, [gl, setHovered]);

  // Οπτικός έλεγχος των νεκρών ζωνών: μόνο με ?deadzones στο URL (κόκκινα πλαίσια)
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("deadzones")) return;
    const host = gl.domElement.parentElement;
    if (!host) return;
    const boxes = DEAD_ZONES.filter((z) => !z.steps || z.steps.includes(activeStep)).map((z) => {
      const el = document.createElement("div");
      Object.assign(el.style, {
        position: "absolute",
        left: `${z.x0 * 100}%`,
        top: `${z.y0 * 100}%`,
        width: `${(z.x1 - z.x0) * 100}%`,
        height: `${(z.y1 - z.y0) * 100}%`,
        border: "2px dashed #ef4444",
        background: "rgba(239, 68, 68, 0.08)",
        color: "#ef4444",
        font: "12px monospace",
        padding: "4px",
        boxSizing: "border-box",
        pointerEvents: "none",
        zIndex: "50",
      });
      el.textContent = `DEAD ZONE (${z.x0}, ${z.y0}) → (${z.x1}, ${z.y1})`;
      host.appendChild(el);
      return el;
    });
    return () => boxes.forEach((el) => el.remove());
  }, [gl, activeStep]);

  useFrame((state, delta) => {
    if (isPaused) return;

    // Ο έλικας γυρίζει γύρω από τον άξονα της ατράκτου (Z)
    model.parts.Prop.rotation.z += delta * 3.5;

    // Έλεγχος hover κάθε 3 καρέ (το BVH το κάνει φθηνό)
    const hs = hoverState.current;
    // Κέρσορας μέσα σε νεκρή ζώνη: δεν γίνεται τίποτα (ούτε hover ούτε ακολούθηση)
    const ptr = pointerNdc.current;
    // Στο βήμα των ηλεκτρολογικών το κέλυφος είναι ήδη διάφανο: ούτε hover X-RAY ούτε
    // ακολούθηση, ώστε η εικόνα να μένει σταθερή για να διαβάζεται
    const avionicsView = activeStep === AVIONICS.step;
    const dead = avionicsView || inDeadZone((ptr.x + 1) / 2, (1 - ptr.y) / 2, activeStep);
    hs.frame++;
    if (hs.frame % 3 === 0) {
      const p = pointerNdc.current;
      let hit = false;
      let near = false;
      if (!dead && Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1) {
        raycaster.setFromCamera(p, camera);
        hit = raycaster.intersectObjects(hoverTargets, false).length > 0;
        // "Κοντά" στο αεροσκάφος: μέσα σε λίγο φουσκωμένα κουτιά γύρω από κάθε κομμάτι
        near =
          hit ||
          hoverTargets.some((o) =>
            raycaster.ray.intersectsBox(nearBox.setFromObject(o).expandByScalar(FOLLOW_MARGIN)),
          );
      }
      const now = state.clock.elapsedTime;
      if (near) hs.lastNear = now;
      if (hit) {
        hs.lastHit = now;
        if (!hs.on) {
          hs.on = true;
          setHovered(true);
        }
      } else if (hs.on && now - hs.lastHit > 0.3) {
        hs.on = false;
        setHovered(false);
      }
    }

    // Το αεροσκάφος "ακολουθεί" απαλά το ποντίκι μόνο όταν ο κέρσορας είναι μακριά του.
    // Κοντά του παγώνει, αλλιώς κινείται κάτω από τον κέρσορα και το hover ανοιγοκλείνει.
    // Η κλίση (pitch) είναι μικρή: με μεγάλη κλίση, όταν ο κέρσορας πήγαινε ψηλά, το
    // αεροσκάφος σήκωνε τη μύτη, η κάμερα το έβλεπε "στην κόψη" και έμοιαζε να τρελαίνεται.
    const nearPlane = hs.on || state.clock.elapsedTime - hs.lastNear < FOLLOW_RESUME_DELAY;
    if (rootRef.current) {
      const p = pointerNdc.current;
      const onScreen = Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1;
      const root = rootRef.current;
      if (!nearPlane && !dead) {
        // Εκτός οθόνης ή πάνω σε κάρτα/μενού: ήρεμη επιστροφή στην ουδέτερη θέση
        const targetYaw = onScreen ? p.x * FOLLOW.yaw : 0;
        const targetPitch = onScreen ? -p.y * FOLLOW.pitch : 0;
        const k = 1 - Math.exp(-delta * FOLLOW.speed); // ίδια ταχύτητα σε κάθε fps
        root.rotation.y = THREE.MathUtils.lerp(root.rotation.y, targetYaw, k);
        root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, targetPitch, k);
      }
    }

    camera.lookAt(camTarget.current);

    // X-RAY "blueprint": τα κελύφη σχεδόν εξαφανίζονται και ανάβουν οι μπλε ακμές του σκελετού
    // Στο βήμα των ηλεκτρολογικών: το ίδιο εφέ πιο ήπιο, για να φαίνεται η καλωδίωση
    const isCan = (m: THREE.Material) => m === model.canMat;
    model.materials.forEach((m) => {
      const target = xrayMode
        ? isCan(m)
          ? XRAY.canOpacity
          : XRAY.shellOpacity
        : avionicsView
          ? isCan(m)
            ? AVIONICS.canOpacity
            : AVIONICS.shellOpacity
          : 1;
      m.opacity = THREE.MathUtils.lerp(m.opacity, target, 0.08);
      m.depthWrite = !xrayMode && !avionicsView;
    });
    const lineTarget = xrayMode ? 1 : avionicsView ? AVIONICS.lineOpacity : 0;
    neonMat.opacity = THREE.MathUtils.lerp(neonMat.opacity, lineTarget, 0.08);
    const showLines = neonMat.opacity > 0.01;
    neonLines.current.forEach((l) => (l.visible = showLines));
  });

  useLayoutEffect(() => {
    const coords = isMobile ? CAM_COORDS.mobile : CAM_COORDS.desktop;
    const wingPos = wingPosRef.current;
    const wingNeg = wingNegRef.current;
    const cover = coverRef.current;
    const motor = motorRef.current;
    const prop = propRef.current;
    if (!wingPos || !wingNeg || !cover || !motor || !prop) return;

    camera.position.set(coords.hero.position.x, coords.hero.position.y, coords.hero.position.z);
    camTarget.current.set(coords.hero.target.x, coords.hero.target.y, coords.hero.target.z);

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
                  const step = Math.min(STEP_COUNT - 1, Math.floor(self.progress * STEP_COUNT));
                  setActiveStep(step);
                },
              },
            },
      );
      // Κάθε μετάβαση (D = 1.2) γίνεται γύρω από το όριο δύο καρτών και μετά η λήψη "κρατάει"
      // σταθερή για το μεγαλύτερο μέρος της κάρτας. Κάρτα k = χρόνος [2k, 2k + 2].
      const T = {
        exploded: 1.4, // 1: exploded view
        wing: 3.4, // 2: πτέρυγα
        body: 5.4, // 3: άτρακτος & ουρά
        avionics: 7.4, // 4: ηλεκτρολογικά (κοντινό στη μύτη)
        payload: 9.4, // 5: Air Cargo Challenge — από πάνω, ανοίγει η θήκη
        outro: 11.6, // 6: τέλος
      };
      const D = 1.2;
      const out = { duration: D, ease: "power2.out" };
      const io = { duration: D, ease: "power1.inOut" };

      const cam = (slot: CamSlot, at: number, vars = io) => {
        tl.to(camera.position, { ...slot.position, ...vars }, at).to(
          camTarget.current,
          { ...slot.target, ...vars },
          at,
        );
      };

      // Step 1: exploded view (πτέρυγες, κινητήρας, έλικας — η θήκη μένει κλειστή)
      tl.to(wingPos.position, { x: EXPLODE.wing.x, y: EXPLODE.wing.y, ...out }, T.exploded)
        .to(wingNeg.position, { x: -EXPLODE.wing.x, y: EXPLODE.wing.y, ...out }, T.exploded)
        .to(motor.position, { z: EXPLODE.motor.z, ...out }, T.exploded)
        .to(prop.position, { z: EXPLODE.prop.z, ...out }, T.exploded);
      cam(coords.exploded, T.exploded);

      // Step 2: πτέρυγα
      cam(coords.wing, T.wing);
      // Step 3: άτρακτος & ουρά
      cam(coords.body, T.body);
      // Step 4: ηλεκτρολογικά — το αεροσκάφος ξαναγίνεται ολόκληρο (για να "κλείνουν" τα
      // καλώδια προς τα servo των πτερύγων) και η κάμερα πάει κοντά στη μύτη
      tl.to(wingPos.position, { x: 0, y: 0, ...io }, T.avionics)
        .to(wingNeg.position, { x: 0, y: 0, ...io }, T.avionics)
        .to(motor.position, { z: 0, ...io }, T.avionics)
        .to(prop.position, { z: 0, ...io }, T.avionics);
      cam(coords.avionics, T.avionics);

      // Step 5: φορτίο — η κάμερα πάει από πάνω,
      // μετά το καπάκι ανοίγει σαν πόρτα και τα κουτάκια βγαίνουν ένα-ένα
      cam(coords.payload, T.payload);
      // Τα κουτάκια έχουν δική τους αρχική θέση (από τη συμπίεση του μοντέλου), γι' αυτό
      // ανεβαίνουν ΣΧΕΤΙΚΑ με αυτήν και επιστρέφουν ακριβώς εκεί — όχι στο y = 0.
      const canBaseY = model.cans.map((can) => can.position.y);
      const open = T.payload + 1.0;
      tl.to(cover.rotation, { z: PAYLOAD.coverOpen, duration: 0.8, ease: "power2.inOut" }, open);
      model.cans.forEach((can, i) => {
        tl.to(
          can.position,
          {
            // κλιμακωτό ύψος μέσα σε κάθε τριάδα
            y: (canBaseY[i] ?? 0) + PAYLOAD.canLift + (i % 3) * PAYLOAD.canSpread,
            duration: 0.6,
            ease: "power2.out",
          },
          open + 0.2 + i * 0.08,
        );
      });

      // Step 6: τέλος — η θήκη κλείνει, η κάμερα στη λήψη κλεισίματος
      tl.to(cover.rotation, { z: 0, ...io }, T.outro);
      model.cans.forEach((can, i) => tl.to(can.position, { y: canBaseY[i] ?? 0, ...io }, T.outro));
      cam(coords.outro, T.outro);

      // Συνολική διάρκεια = κάρτες × 2
      tl.to({}, { duration: 0.01 }, STEP_COUNT * 2 - 0.01);

      if (debugState.isDebug) {
        tl.pause();
        tl.seek(activeStep === 0 ? 0 : activeStep * 2 + 1);
      }
    });

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, setActiveStep, isMobile, model]);

  const { anchors } = model;
  const s = MODEL_SCALE;
  const part = (obj: THREE.Object3D, children?: ReactNode) => (
    <>
      <primitive object={obj} />
      {children}
    </>
  );

  return (
    <group ref={rootRef}>
      <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.2}>
        {/* BVH: γρήγορος έλεγχος hover στα λεπτομερή meshes του CAD */}
        <Bvh firstHitOnly>
          <group scale={s}>
            {/* ΑΤΡΑΚΤΟΣ (μαζί με V-ουρά και σκέλη προσγείωσης) */}
            <group ref={fuselageRef}>
              {part(model.parts.Fuselage)}
              <HudLabel
                position={[0, 0.32, -0.75]}
                visible={isLabelVisible(isMobile, activeStep, 3)}
                title={hermes3dLabels.monocoque.title}
                text={hermes3dLabels.monocoque.text}
                distanceFactor={6}
              />
              <HudLabel
                position={[0, 0.42, -1.0]}
                visible={isLabelVisible(isMobile, activeStep, 3) && activeStep === 3}
                title={hermes3dLabels.vTail.title}
                text={hermes3dLabels.vTail.text}
                distanceFactor={6}
              />
            </group>

            {/* ΚΑΠΑΚΙ ΘΗΚΗΣ ΦΟΡΤΙΟΥ */}
            {/* Το εξωτερικό group κάθεται στον μεντεσέ, ώστε η περιστροφή να ανοίγει το καπάκι σαν πόρτα */}
            <group ref={coverRef} position={model.coverHinge}>
              <group position={model.coverHinge.clone().negate()}>
                {part(model.parts.CanCover)}
              </group>
            </group>

            {/* ΦΟΡΤΙΟ: 6 κουτάκια */}
            <group ref={cansRef}>
              {model.cans.map((can) => (
                <primitive key={can.name} object={can} />
              ))}
            </group>

            {/* ΠΤΕΡΥΓΕΣ (το κεντρικό τμήμα μοιράστηκε στις δύο) */}
            <group ref={wingNegRef}>
              {part(model.parts.WingNegX)}
              <HudLabel
                position={[anchors.wingNeg.x * 1.2, 0.18, anchors.wingNeg.z]}
                visible={isLabelVisible(isMobile, activeStep, 1) && activeStep === 1}
                title={hermes3dLabels.portWing.title}
                text={hermes3dLabels.portWing.text}
                distanceFactor={6}
              />
            </group>
            <group ref={wingPosRef}>
              {part(model.parts.WingPosX)}
              <HudLabel
                position={[anchors.wingPos.x * 1.2, 0.18, anchors.wingPos.z]}
                visible={isLabelVisible(isMobile, activeStep, 2)}
                title={hermes3dLabels.starboardWing.title}
                text={hermes3dLabels.starboardWing.text}
                distanceFactor={6}
              />
            </group>

            {/* ΗΛΕΚΤΡΟΛΟΓΙΚΑ: εξαρτήματα + καλωδίωση (βήμα avionics) */}
            <AvionicsHarness visible={activeStep === AVIONICS.step} />
            <HudLabel
              position={[
                AVIONICS_PARTS.fc.at[0],
                AVIONICS_PARTS.fc.at[1] + 0.05,
                AVIONICS_PARTS.fc.at[2],
              ]}
              visible={activeStep === AVIONICS.step}
              title={hermes3dLabels.flightController.title}
              text={hermes3dLabels.flightController.text}
              distanceFactor={4}
            />
            <HudLabel
              position={[
                AVIONICS_PARTS.esc.at[0],
                AVIONICS_PARTS.esc.at[1] + 0.05,
                AVIONICS_PARTS.esc.at[2],
              ]}
              visible={activeStep === AVIONICS.step}
              title={hermes3dLabels.esc.title}
              text={hermes3dLabels.esc.text}
              distanceFactor={4}
            />

            {/* ΚΙΝΗΤΗΡΑΣ & ΕΛΙΚΑΣ */}
            <group ref={motorRef}>{part(model.parts.Motor)}</group>
            {/* Ο έλικας δεν ενεργοποιεί X-RAY: γυρίζει συνέχεια κάτω από τον κέρσορα */}
            <group ref={propRef}>
              <primitive object={model.parts.Prop} />
            </group>
          </group>
        </Bvh>
      </Float>
    </group>
  );
}

useGLTF.preload(hermesModelUrl, false, true);