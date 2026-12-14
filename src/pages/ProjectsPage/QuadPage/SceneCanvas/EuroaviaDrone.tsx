import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Float, Html, RoundedBox } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

import { quad3dLabels } from "@/data/quad3dData";
import { useIsMobile } from "@/pages/ProjectsPage/HermesPage/hooks/useIsMobile";
// Κοινά με τη σελίδα HERMES (ίδια λογική, χωρίς αλλαγές)
import { debugState } from "@/pages/ProjectsPage/HermesPage/SceneCanvas/debugState";
import { isLabelVisible } from "@/pages/ProjectsPage/HermesPage/SceneCanvas/isLabelVisible";
import {
  Autopilot,
  SENSORS,
  SENSOR_RANGE,
  LIDAR_RAYS,
  LIDAR_RANGE,
  BODY_BOTTOM,
  wrapAngle,
} from "./drone/autopilot";
import {
  DRONE_CONFIG,
  ARMS,
  createPropBladeGeometry,
  createArmGeometry,
  createBeamGeometry,
  createFovConeGeometry,
  createScanFanGeometry,
  createNumberTexture,
} from "./drone/droneGeometry";
import { telemetry, subscribePaused } from "./drone/telemetry";

gsap.registerPlugin(ScrollTrigger);

// =========================================================================
// ΣΥΝΤΕΤΑΓΜΕΝΕΣ ΚΑΜΕΡΑΣ (SLOTS) — βρες νέες με ?debug=true&step=N και getCam()
// hero/step5: η κάμερα ακολουθεί επιπλέον το drone όσο πετάει μόνο του.
// =========================================================================
type Vec3 = { x: number; y: number; z: number };
type CamSlot = { position: Vec3; target: Vec3 };
type CamSet = Record<"hero" | "outro" | "step1" | "step2" | "step3" | "step4", CamSlot>;

const DESKTOP_CAM: CamSet = {
  hero: { position: { x: 0, y: 4.6, z: 7.6 }, target: { x: -1.4, y: -0.9, z: 0 } },
  outro: { position: { x: 0, y: 4.8, z: 7.2 }, target: { x: 0, y: 1.9, z: 0 } },
  step1: { position: { x: 2.5, y: 1.55, z: 3.3 }, target: { x: 0, y: 0.1, z: 0 } },
  step2: { position: { x: 1.15, y: 1.25, z: 2.35 }, target: { x: 0, y: 0.38, z: 0.25 } },
  step3: { position: { x: 2.25, y: 0.85, z: 1.75 }, target: { x: 0.62, y: 0.05, z: 0.55 } },
  step4: { position: { x: 0.75, y: 0.8, z: 1.15 }, target: { x: 0, y: 0.02, z: 0 } },
};

// Στο κινητό (κάθετη οθόνη) η κάμερα απλώς απομακρύνεται κατά μήκος της ίδιας γραμμής
const pullBack = (slot: CamSlot, k: number, lift = 0): CamSlot => ({
  position: {
    x: slot.target.x + (slot.position.x - slot.target.x) * k,
    y: slot.target.y + (slot.position.y - slot.target.y) * k + lift,
    z: slot.target.z + (slot.position.z - slot.target.z) * k,
  },
  target: { ...slot.target, y: slot.target.y - lift * 0.35 },
});

const CAM_COORDS: { desktop: CamSet; mobile: CamSet } = {
  desktop: DESKTOP_CAM,
  mobile: {
    hero: { position: { x: 0, y: 7.2, z: 9.6 }, target: { x: 0, y: -1.7, z: 0 } },
    outro: { position: { x: 0, y: 6.4, z: 10.8 }, target: { x: 0, y: -0.2, z: 0 } },
    step1: pullBack(DESKTOP_CAM.step1, 1.75, 0.3),
    step2: pullBack(DESKTOP_CAM.step2, 1.7, 0.2),
    step3: pullBack(DESKTOP_CAM.step3, 1.7, 0.2),
    step4: pullBack(DESKTOP_CAM.step4, 1.8, 0.2),
  },
};

// Πόσο "ανοίγει" κάθε υποσύστημα στο exploded view
const EXPLODE = {
  canopy: { y: 0.32 },
  avionicsScale: 1.6,
  lidar: { y: 0.62 },
  arm: 0.42,
  armLift: 0.08,
  battery: { y: -0.4 },
  gear: { y: -0.72 },
  pod: 0.3,
  gimbal: { y: -0.2, z: 0.32 },
};

const COLOR_SAFE = new THREE.Color("#22d3ee");
const COLOR_WARN = new THREE.Color("#f59e0b");
const COLOR_DANGER = new THREE.Color("#ef4444");
const distanceColor = (d: number, out: THREE.Color) => {
  if (d < 0.7) return out.copy(COLOR_DANGER);
  if (d < 1.4) return out.copy(COLOR_WARN).lerp(COLOR_DANGER, (1.4 - d) / 0.7);
  return out.copy(COLOR_SAFE).lerp(COLOR_WARN, THREE.MathUtils.clamp((2.1 - d) / 0.7, 0, 1));
};

const LIDAR_HISTORY = 10; // πόσες σαρώσεις μένουν στο point cloud

type HudLabelProps = {
  position: [number, number, number];
  visible: boolean;
  title: string;
  subtitle: string;
  distanceFactor?: number;
};

function HudLabel({ position, visible, title, subtitle, distanceFactor = 4 }: HudLabelProps) {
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
        <span>{subtitle}</span>
      </div>
    </Html>
  );
}

type EuroaviaDroneProps = {
  xrayMode: boolean;
  setHovered: (hovered: boolean) => void;
  activeStep: number;
  setActiveStep: (step: number) => void;
};

type LedMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

export function EuroaviaDrone({
  xrayMode,
  setHovered,
  activeStep,
  setActiveStep,
}: EuroaviaDroneProps) {
  // --- Refs: πτήση / κλίση ----------------------------------------------------
  const rootRef = useRef<THREE.Group>(null);
  const flightRef = useRef<THREE.Group>(null);
  const tiltRef = useRef<THREE.Group>(null);

  // --- Refs: υποσυστήματα (exploded view) -------------------------------------
  const canopyRef = useRef<THREE.Group>(null);
  const avionicsRef = useRef<THREE.Group>(null);
  const lidarRef = useRef<THREE.Group>(null);
  const lidarHeadRef = useRef<THREE.Group>(null);
  const batteryRef = useRef<THREE.Group>(null);
  const gearRef = useRef<THREE.Group>(null);
  const gimbalRef = useRef<THREE.Group>(null);
  const armRefs = useRef<(THREE.Group | null)[]>([]);
  const propRefs = useRef<(THREE.Group | null)[]>([]);
  const ledRefs = useRef<(LedMesh | null)[]>([]);
  const podRefs = useRef<(THREE.Group | null)[]>([]);
  const beamRefs = useRef<(THREE.Mesh | null)[]>([]);
  const coneRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hitRefs = useRef<(THREE.Mesh | null)[]>([]);
  const downBeamRef = useRef<THREE.Mesh>(null);
  const downHitRef = useRef<THREE.Mesh>(null);
  const cloudRef = useRef<THREE.Points>(null);
  const fanMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const droneLightRef = useRef<THREE.PointLight>(null);

  const isMobile = useIsMobile(768);
  const { camera } = useThree();

  // Proxy αντικείμενα που κινεί το GSAP (η κάμερα τελικά τοποθετείται στο useFrame)
  const camPos = useRef({ ...DESKTOP_CAM.hero.position });
  const camLook = useRef({ ...DESKTOP_CAM.hero.target });
  const flight = useRef({ w: 1 }); // 1 = αυτόνομη πτήση, 0 = docked στο κέντρο
  const followOffset = useRef(new THREE.Vector3());
  const tmpVec = useMemo(() => new THREE.Vector3(), []);
  const tmpVec2 = useMemo(() => new THREE.Vector3(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const autopilot = useMemo(() => new Autopilot(20), []);
  const wasDocked = useRef(false);
  const sensorVis = useRef(1);

  const [isPaused, setIsPaused] = useState(debugState.isDebug);
  const autopilotHold = useRef(telemetry.paused);

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
  };
  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
  };
  const hoverProps = { onPointerOver: handlePointerOver, onPointerOut: handlePointerOut };

  // --- Γεωμετρίες & υλικά --------------------------------------------------------
  const geoms = useMemo(
    () => ({
      blade: createPropBladeGeometry({ length: DRONE_CONFIG.propLength }),
      arm: createArmGeometry(),
      beam: createBeamGeometry(),
      cone: createFovConeGeometry(0.1),
      fan: createScanFanGeometry(0.09, 1.7, 0.6),
    }),
    [],
  );

  const numberTex = useMemo(() => createNumberTexture("20"), []);

  // Υλικά που αλλάζουν στο X-RAY (όπως στο αεροπλανάκι)
  const mats = useMemo(() => {
    const std = (props: THREE.MeshStandardMaterialParameters) =>
      new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.96, ...props });
    return {
      shell: std({ color: "#1e293b", metalness: 0.7, roughness: 0.25 }),
      carbon: std({ color: "#0f172a", metalness: 0.6, roughness: 0.3 }),
      accent: std({
        color: "#06b6d4",
        emissive: "#155e75",
        emissiveIntensity: 0.25,
        metalness: 0.25,
        roughness: 0.35,
      }),
      prop: std({ color: "#0f172a", metalness: 0.75, roughness: 0.25, side: THREE.DoubleSide }),
      motor: std({ color: "#334155", metalness: 0.85, roughness: 0.2 }),
    };
  }, []);

  // Κάθε αισθητήρας έχει δικά του υλικά ώστε να αλλάζει χρώμα ανεξάρτητα
  const sensorMats = useMemo(
    () =>
      [...SENSORS, { id: "D" }].map(() => ({
        beam: new THREE.MeshBasicMaterial({
          color: "#22d3ee",
          transparent: true,
          opacity: 0.75,
          depthWrite: false,
          toneMapped: false,
        }),
        cone: new THREE.MeshBasicMaterial({
          color: "#22d3ee",
          transparent: true,
          opacity: 0.07,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
        hit: new THREE.MeshBasicMaterial({ color: "#22d3ee", toneMapped: false }),
        lens: new THREE.MeshStandardMaterial({
          color: "#0b1220",
          emissive: "#22d3ee",
          emissiveIntensity: 1.2,
          toneMapped: false,
        }),
      })),
    [],
  );

  // Point cloud του LiDAR (θέσεις σε συντεταγμένες σκηνής)
  const cloud = useMemo(() => {
    const count = LIDAR_RAYS * LIDAR_HISTORY;
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(count * 3).fill(-1000), 3),
    );
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return {
      geom: g,
      slot: 0,
      timer: 0,
      ages: new Float32Array(LIDAR_HISTORY).fill(99),
      baseColors: new Float32Array(count * 3),
    };
  }, []);

  useEffect(
    () => () => {
      Object.values(geoms).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      sensorMats.forEach((s) => Object.values(s).forEach((m) => m.dispose()));
      cloud.geom.dispose();
      numberTex.dispose();
    },
    [geoms, mats, sensorMats, cloud, numberTex],
  );

  useEffect(() => debugState.subscribe((status) => setIsPaused(status)), []);
  useEffect(() => subscribePaused((v) => (autopilotHold.current = v)), []);

  // =========================================================================
  // FRAME LOOP: autopilot -> θέση drone -> αισθητήρες -> κάμερα -> X-RAY
  // =========================================================================
  useFrame((state, delta) => {
    if (isPaused) return;
    const dt = Math.min(delta, 0.05);
    const w = flight.current.w;
    const t = state.clock.elapsedTime;

    // --- 1. Autopilot ---------------------------------------------------------
    if (w > 0.001) {
      wasDocked.current = false;
      autopilot.step(dt, { paused: autopilotHold.current });
    } else if (!wasDocked.current) {
      // Docked: επαναφορά στο κέντρο ώστε η επόμενη απογείωση να ξεκινήσει ομαλά από εδώ
      autopilot.reset();
      wasDocked.current = true;
    } else {
      autopilot.scan(); // οι αισθητήρες μετράνε και όταν είναι docked
    }

    // --- 2. Θέση / προσανατολισμός (blend ανάμεσα σε "home" και πτήση) ----------
    if (flightRef.current) {
      flightRef.current.position.set(autopilot.x * w, autopilot.y * w, autopilot.z * w);
      flightRef.current.rotation.y = wrapAngle(autopilot.yaw) * w;
    }
    if (tiltRef.current) {
      const px = (state.pointer.x * Math.PI) / 12;
      const py = -(state.pointer.y * Math.PI) / 16;
      const targetPitch = autopilot.pitch * w + py * (1 - w);
      const targetRoll = autopilot.roll * w;
      const targetYaw = px * (1 - w);
      tiltRef.current.rotation.x = THREE.MathUtils.lerp(
        tiltRef.current.rotation.x,
        targetPitch,
        0.08,
      );
      tiltRef.current.rotation.z = THREE.MathUtils.lerp(
        tiltRef.current.rotation.z,
        targetRoll,
        0.08,
      );
      tiltRef.current.rotation.y = THREE.MathUtils.lerp(
        tiltRef.current.rotation.y,
        targetYaw,
        0.05,
      );
    }

    // --- 3. Έλικες, LiDAR, LEDs ------------------------------------------------
    const spin = 26 + autopilot.v * 10;
    propRefs.current.forEach((p, i) => {
      if (p) p.rotation.y += ARMS[i]!.spin * spin * dt;
    });
    if (lidarHeadRef.current) lidarHeadRef.current.rotation.y += dt * 7;
    ledRefs.current.forEach((led, i) => {
      if (!led) return;
      const blink = ARMS[i]!.front ? 1 : Math.sin(t * 6 + i) > 0.2 ? 1 : 0.15;
      led.material.emissiveIntensity = 2.2 * blink;
    });
    if (droneLightRef.current) droneLightRef.current.intensity = 0.5 + 1.7 * w;
    if (fanMatRef.current) {
      fanMatRef.current.opacity = THREE.MathUtils.lerp(
        fanMatRef.current.opacity,
        xrayMode ? 0.05 : 0.14,
        0.1,
      );
    }

    // --- 4. Αισθητήρες απόστασης (ακτίνες, κώνοι, σημεία επαφής) -----------------
    // Πλήρης ένταση όταν πετάει ή όταν η κάμερα εστιάζει στους αισθητήρες (step 2)
    const visTarget = activeStep === 2 ? 1 : Math.max(w, 0.22);
    sensorVis.current = THREE.MathUtils.lerp(sensorVis.current, visTarget, 0.08);
    const vis = sensorVis.current;
    SENSORS.forEach((s, i) => {
      const d = autopilot.sensors[s.id] ?? SENSOR_RANGE;
      const m = sensorMats[i]!;
      distanceColor(d, tmpColor);
      m.beam.color.copy(tmpColor);
      m.cone.color.copy(tmpColor);
      m.hit.color.copy(tmpColor);
      m.lens.emissive.copy(tmpColor);
      m.beam.opacity = 0.8 * vis;
      m.cone.opacity = 0.06 * vis;
      beamRefs.current[i]?.scale.set(1, 1, Math.max(d, 0.001));
      coneRefs.current[i]?.scale.setScalar(Math.max(d, 0.001));
      const hit = hitRefs.current[i];
      if (hit) {
        hit.position.z = d;
        hit.visible = d < SENSOR_RANGE - 0.01;
        hit.scale.setScalar(1 + Math.sin(t * 12) * 0.25);
      }
    });
    const downLen = autopilot.down + BODY_BOTTOM - 0.19;
    const dm = sensorMats[SENSORS.length]!;
    distanceColor(Math.max(0, autopilot.down) * 2.2, tmpColor);
    dm.beam.color.copy(tmpColor);
    dm.hit.color.copy(tmpColor);
    dm.lens.emissive.copy(tmpColor);
    dm.beam.opacity = 0.8 * vis;
    if (downBeamRef.current) downBeamRef.current.scale.set(1, 1, Math.max(downLen, 0.001));
    if (downHitRef.current) downHitRef.current.position.z = downLen;

    // --- 5. LiDAR point cloud (μένουν οι τελευταίες σαρώσεις, σβήνουν σταδιακά) ----
    cloud.timer += dt;
    const posAttr = cloud.geom.getAttribute("position") as THREE.BufferAttribute;
    const colAttr = cloud.geom.getAttribute("color") as THREE.BufferAttribute;
    const life = LIDAR_HISTORY * 0.1;
    if (cloud.timer > 0.1 && flightRef.current) {
      cloud.timer = 0;
      cloud.slot = (cloud.slot + 1) % LIDAR_HISTORY;
      cloud.ages[cloud.slot] = 0;
      const base = cloud.slot * LIDAR_RAYS;
      const { x: fx, y: fy, z: fz } = flightRef.current.position;
      for (let i = 0; i < LIDAR_RAYS; i++) {
        const d = autopilot.lidar[i]!;
        const a = autopilot.yaw * w + (i / LIDAR_RAYS) * Math.PI * 2;
        const hit = d < LIDAR_RANGE - 0.01;
        // Χωρίς επιστροφή -> το σημείο "κρύβεται" κάτω από το πάτωμα
        posAttr.setXYZ(
          base + i,
          fx + Math.sin(a) * d,
          hit ? fy + 0.2 : -1000,
          fz + Math.cos(a) * d,
        );
        distanceColor(d * 0.9, tmpColor);
        cloud.baseColors.set([tmpColor.r, tmpColor.g, tmpColor.b], (base + i) * 3);
      }
    }
    for (let k = 0; k < LIDAR_HISTORY; k++) {
      const age = (cloud.ages[k] ?? 0) + dt;
      cloud.ages[k] = age;
      const fade = Math.max(0, 1 - age / life);
      const base = k * LIDAR_RAYS;
      if (fade <= 0) {
        for (let i = 0; i < LIDAR_RAYS; i++) posAttr.setY(base + i, -1000);
        continue;
      }
      const f = 0.35 + 0.65 * fade;
      for (let j = base * 3; j < (base + LIDAR_RAYS) * 3; j++)
        colAttr.array[j] = cloud.baseColors[j]! * f;
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    // --- 6. Τηλεμετρία για το DOM panel ---------------------------------------------
    telemetry.flight = w;
    telemetry.mode = w < 0.5 ? "DOCKED" : autopilot.mode;
    telemetry.speed = Math.abs(autopilot.v) * w;
    telemetry.altitude = autopilot.down;
    telemetry.heading = ((THREE.MathUtils.radToDeg(autopilot.yaw * w) % 360) + 360) % 360;
    SENSORS.forEach((s) => {
      telemetry.sensors[s.id] = autopilot.sensors[s.id] ?? SENSOR_RANGE;
    });
    telemetry.proximity = autopilot.proximity;
    if (flightRef.current) telemetry.dronePosition.copy(flightRef.current.position);

    // --- 7. Κάμερα: GSAP slot + ακολούθηση του drone ---------------------------------
    const parent = rootRef.current ? rootRef.current.parent : null;
    if (parent && flightRef.current) {
      flightRef.current.getWorldPosition(tmpVec);
      parent.getWorldPosition(tmpVec2);
      tmpVec.sub(tmpVec2); // μετατόπιση του drone από το "home" σε world units
      followOffset.current.lerp(tmpVec, 1 - Math.exp(-dt * 3));
    }
    const fo = followOffset.current;
    camera.position.set(
      camPos.current.x + fo.x * 0.7,
      camPos.current.y + fo.y * 0.5,
      camPos.current.z + fo.z * 0.7,
    );
    camera.lookAt(
      camLook.current.x + fo.x * 0.95,
      camLook.current.y + fo.y * 0.8,
      camLook.current.z + fo.z * 0.95,
    );

    // --- 8. X-RAY ----------------------------------------------------------------------
    const targetOpacity = xrayMode ? 0.2 : 0.96;
    Object.values(mats).forEach((m) => {
      m.opacity = THREE.MathUtils.lerp(m.opacity, targetOpacity, 0.08);
      m.wireframe = xrayMode;
      m.depthWrite = !xrayMode;
    });
  });

  // =========================================================================
  // SCROLL TIMELINE (6 βήματα, 2 μονάδες χρόνου το καθένα)
  // =========================================================================
  useLayoutEffect(() => {
    const coords = isMobile ? CAM_COORDS.mobile : CAM_COORDS.desktop;
    Object.assign(camPos.current, coords.hero.position);
    Object.assign(camLook.current, coords.hero.target);

    const canopy = canopyRef.current;
    const lidar = lidarRef.current;
    const battery = batteryRef.current;
    const gear = gearRef.current;
    const gimbal = gimbalRef.current;
    const avionics = avionicsRef.current;
    if (!canopy || !lidar || !battery || !gear || !gimbal || !avionics) return;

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

      const cam = (slot: CamSlot, at: number, duration = 1.4, ease = "power1.inOut") => {
        tl.to(camPos.current, { ...slot.position, duration, ease }, at).to(
          camLook.current,
          { ...slot.target, duration, ease },
          at,
        );
      };

      const explode = (at: number, out: boolean) => {
        const k = out ? 1 : 0;
        const o = { duration: 1.4, ease: out ? "power2.out" : "power2.inOut" };
        tl.to(canopy.position, { y: EXPLODE.canopy.y * k, ...o }, at)
          .to(lidar.position, { y: EXPLODE.lidar.y * k, ...o }, at)
          .to(battery.position, { y: EXPLODE.battery.y * k, ...o }, at)
          .to(gear.position, { y: EXPLODE.gear.y * k, ...o }, at)
          .to(gimbal.position, { y: EXPLODE.gimbal.y * k, z: EXPLODE.gimbal.z * k, ...o }, at);
        ARMS.forEach((arm, i) => {
          const armGroup = armRefs.current[i];
          if (!armGroup) return;
          tl.to(
            armGroup.position,
            {
              x: Math.sin(arm.angle) * EXPLODE.arm * k,
              y: EXPLODE.armLift * k,
              z: Math.cos(arm.angle) * EXPLODE.arm * k,
              ...o,
            },
            at,
          );
        });
        SENSORS.forEach((s, i) => {
          const pod = podRefs.current[i];
          if (!pod) return;
          tl.to(
            pod.position,
            {
              x: s.pos[0] + Math.sin(s.angle) * EXPLODE.pod * k,
              z: s.pos[2] + Math.cos(s.angle) * EXPLODE.pod * k,
              ...o,
            },
            at,
          );
        });
      };

      // Step 0 -> 1: προσγείωση στο κέντρο και πλήρης αποδόμηση
      tl.to(flight.current, { w: 0, duration: 1.0, ease: "power1.inOut" }, 0.5);
      cam(coords.step1, 0.5, 2.1);
      explode(1.2, true);

      // Step 2: αισθητήρες (LiDAR + ToF array)
      cam(coords.step2, 3.0);
      // Step 3: προωθητικό σύστημα
      cam(coords.step3, 5.0);
      // Step 4: avionics & μπαταρία
      cam(coords.step4, 7.0);
      tl.to(
        avionics.scale,
        {
          x: EXPLODE.avionicsScale,
          y: EXPLODE.avionicsScale,
          z: EXPLODE.avionicsScale,
          duration: 1.4,
        },
        7.0,
      );

      // Step 5: επανασυναρμολόγηση και ξανά αυτόνομη πτήση
      explode(9.0, false);
      tl.to(avionics.scale, { x: 1, y: 1, z: 1, duration: 1.4 }, 9.0);
      cam(coords.outro, 9.0, 2.0);
      tl.to(flight.current, { w: 1, duration: 1.0, ease: "power1.inOut" }, 10.2);
      tl.to({}, { duration: 0.01 }, 11.99); // συνολική διάρκεια 12 = 6 βήματα × 2

      if (debugState.isDebug) {
        tl.pause();
        // Κάθε step ολοκληρώνεται ~0.4 μονάδες μετά την αρχή του (π.χ. step 4 -> 8.4)
        tl.seek(activeStep === 0 ? 0 : activeStep * 2 + 0.9);
      }
    });

    return () => ctx.revert();
  }, [camera, setActiveStep, isMobile]);

  // =========================================================================
  // ΜΟΝΤΕΛΟ
  // =========================================================================
  const { bodyWidth, bodyHeight, bodyLength, motorRadius, guardRadius } = DRONE_CONFIG;
  const showSensors = isLabelVisible(isMobile, activeStep, 2);
  const showPropulsion = isLabelVisible(isMobile, activeStep, 3);
  const showAvionics = isLabelVisible(isMobile, activeStep, 4);

  return (
    <group ref={rootRef}>
      {/* LiDAR point cloud σε συντεταγμένες σκηνής (δεν ακολουθεί το drone) */}
      <points ref={cloudRef} geometry={cloud.geom} frustumCulled={false}>
        <pointsMaterial size={0.055} vertexColors sizeAttenuation toneMapped={false} />
      </points>

      <group ref={flightRef}>
        <group ref={tiltRef}>
          {/* Φως που ακολουθεί το drone ώστε να ξεχωρίζει στη σκοτεινή αρένα */}
          <pointLight
            ref={droneLightRef}
            position={[0, 0.9, 0.4]}
            intensity={2.2}
            distance={3.2}
            color="#a5f3fc"
          />
          <Float speed={2.2} rotationIntensity={0.05} floatIntensity={0.12}>
            {/* ============ ΚΕΝΤΡΙΚΟ ΣΩΜΑ (TRAY) ============ */}
            <RoundedBox
              args={[bodyWidth, bodyHeight, bodyLength]}
              radius={0.035}
              smoothness={3}
              position={[0, -0.02, 0]}
              material={mats.shell}
              castShadow
              receiveShadow
              {...hoverProps}
            />
            {/* Αριθμός ομάδας στα πλαϊνά */}
            {[1, -1].map((side) => (
              <mesh
                key={side}
                position={[side * (bodyWidth / 2 + 0.002), -0.02, -0.17]}
                rotation={[0, side * (Math.PI / 2), 0]}
              >
                <planeGeometry args={[0.13, 0.08]} />
                <meshBasicMaterial
                  map={numberTex}
                  transparent
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            ))}

            {/* ============ AVIONICS STACK (κάτω από το canopy) ============ */}
            <group ref={avionicsRef} position={[0, 0.03, -0.02]}>
              <mesh position={[0, 0.012, 0]}>
                <boxGeometry args={[0.2, 0.012, 0.2]} />
                <meshStandardMaterial color="#065f46" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.028, 0]}>
                <boxGeometry args={[0.07, 0.016, 0.07]} />
                <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.05, 0.02]}>
                <boxGeometry args={[0.18, 0.01, 0.16]} />
                <meshStandardMaterial color="#14532d" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0.05, 0.062, 0.05]}>
                <boxGeometry args={[0.04, 0.012, 0.04]} />
                <meshStandardMaterial color="#0f172a" emissive="#22d3ee" emissiveIntensity={0.6} />
              </mesh>
              {/* Κολονάκια στήριξης */}
              {(
                [
                  [0.085, 0.085],
                  [-0.085, 0.085],
                  [0.085, -0.085],
                  [-0.085, -0.085],
                ] as const
              ).map(([x, z], i) => (
                <mesh key={i} position={[x, 0.03, z]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.05, 6]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
                </mesh>
              ))}
              <HudLabel
                position={[0.2, 0.2, 0]}
                visible={showAvionics}
                title={quad3dLabels.avionics.title}
                subtitle={quad3dLabels.avionics.text}
                distanceFactor={2.2}
              />
            </group>

            {/* ============ CANOPY ============ */}
            <group ref={canopyRef}>
              <mesh
                position={[0, 0.03, 0]}
                scale={[0.23, 0.12, 0.34]}
                material={mats.shell}
                castShadow
                {...hoverProps}
              >
                <sphereGeometry args={[1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
              {/* Μωβ patches όπως στο αεροπλανάκι */}
              <mesh
                position={[0, 0.03, 0]}
                scale={[0.234, 0.124, 0.344]}
                material={mats.accent}
                {...hoverProps}
              >
                <sphereGeometry args={[1, 24, 12, Math.PI / 2 - 0.42, 0.84, 0.55, 0.85]} />
              </mesh>
              <mesh
                position={[0, 0.03, 0]}
                scale={[0.234, 0.124, 0.344]}
                material={mats.accent}
                {...hoverProps}
              >
                <sphereGeometry args={[1, 24, 12, (3 * Math.PI) / 2 - 0.36, 0.72, 0.6, 0.8]} />
              </mesh>
              <HudLabel
                position={[-0.32, 0.32, 0]}
                visible={isLabelVisible(isMobile, activeStep, 1) && activeStep === 1}
                title={quad3dLabels.canopy.title}
                subtitle={quad3dLabels.canopy.text}
              />
            </group>

            {/* ============ 360° LiDAR ============ */}
            <group ref={lidarRef}>
              <mesh position={[0, 0.165, 0.02]} material={mats.motor}>
                <cylinderGeometry args={[0.07, 0.075, 0.03, 28]} />
              </mesh>
              <group ref={lidarHeadRef} position={[0, 0.205, 0.02]}>
                <mesh material={mats.carbon}>
                  <cylinderGeometry args={[0.06, 0.065, 0.05, 28]} />
                </mesh>
                <mesh>
                  <cylinderGeometry args={[0.0615, 0.0615, 0.014, 28, 1, true]} />
                  <meshStandardMaterial
                    color="#0b1220"
                    emissive="#22d3ee"
                    emissiveIntensity={1.6}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[0, 0.03, 0]} material={mats.accent}>
                  <cylinderGeometry args={[0.03, 0.05, 0.012, 24]} />
                </mesh>
                {/* Βεντάλια σάρωσης */}
                <mesh geometry={geoms.fan} position={[0, 0.0, 0]}>
                  <meshBasicMaterial
                    ref={fanMatRef}
                    color="#22d3ee"
                    transparent
                    opacity={0.14}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                  />
                </mesh>
              </group>
              <HudLabel
                position={[0, 0.42, 0.02]}
                visible={showSensors}
                title={quad3dLabels.lidar.title}
                subtitle={`${LIDAR_RAYS} rays · ${LIDAR_RANGE} m range · 10 Hz map`}
              />
            </group>

            {/* ============ ΧΕΡΙΑ / ΜΟΤΕΡ / ΕΛΙΚΕΣ ============ */}
            {ARMS.map((arm, i) => (
              <group
                key={arm.id}
                ref={(el) => {
                  armRefs.current[i] = el;
                }}
              >
                <group rotation={[0, arm.angle, 0]}>
                  <mesh
                    geometry={geoms.arm}
                    position={[0, -0.005, 0]}
                    material={mats.carbon}
                    castShadow
                    {...hoverProps}
                  />
                  {/* Μοτέρ */}
                  <group position={[0, 0, motorRadius]}>
                    <mesh position={[0, 0.02, 0]} material={mats.motor} castShadow {...hoverProps}>
                      <cylinderGeometry args={[0.042, 0.046, 0.05, 24]} />
                    </mesh>
                    <mesh position={[0, 0.047, 0]} material={mats.accent} {...hoverProps}>
                      <cylinderGeometry args={[0.034, 0.042, 0.012, 24]} />
                    </mesh>
                    {/* LED κάτω από το μοτέρ: μπροστά κυανό, πίσω κόκκινο */}
                    <mesh
                      ref={(el: LedMesh | null) => {
                        ledRefs.current[i] = el;
                      }}
                      position={[0, -0.012, 0]}
                    >
                      <sphereGeometry args={[0.014, 12, 8]} />
                      <meshStandardMaterial
                        color={arm.front ? "#22d3ee" : "#ef4444"}
                        emissive={arm.front ? "#22d3ee" : "#ef4444"}
                        emissiveIntensity={2.2}
                        toneMapped={false}
                      />
                    </mesh>
                    {/* Έλικας */}
                    <group
                      ref={(el) => {
                        propRefs.current[i] = el;
                      }}
                      position={[0, 0.064, 0]}
                    >
                      <mesh material={mats.motor}>
                        <cylinderGeometry args={[0.012, 0.016, 0.022, 12]} />
                      </mesh>
                      <mesh
                        geometry={geoms.blade}
                        material={mats.prop}
                        castShadow
                        {...hoverProps}
                      />
                      <mesh
                        geometry={geoms.blade}
                        material={mats.prop}
                        rotation={[0, Math.PI, 0]}
                        castShadow
                        {...hoverProps}
                      />
                    </group>
                    {/* "Θόλωμα" περιστροφής */}
                    <mesh position={[0, 0.064, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                      <circleGeometry args={[DRONE_CONFIG.propLength + 0.01, 32]} />
                      <meshBasicMaterial
                        color="#94a3b8"
                        transparent
                        opacity={0.06}
                        depthWrite={false}
                      />
                    </mesh>
                    {/* Προστατευτικό έλικα + 3 ακτίνες στήριξης */}
                    <mesh
                      position={[0, 0.06, 0]}
                      rotation={[Math.PI / 2, 0, 0]}
                      material={mats.carbon}
                      {...hoverProps}
                    >
                      <torusGeometry args={[guardRadius, 0.009, 8, 48]} />
                    </mesh>
                    {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((a, k) => (
                      <mesh
                        key={k}
                        position={[
                          Math.sin(a + 0.5) * guardRadius * 0.6,
                          0.01,
                          Math.cos(a + 0.5) * guardRadius * 0.6,
                        ]}
                        rotation={[0, a + 0.5, 0]}
                        material={mats.carbon}
                      >
                        <boxGeometry args={[0.01, 0.008, guardRadius * 0.85]} />
                      </mesh>
                    ))}
                  </group>
                </group>
                {i === 0 && (
                  <HudLabel
                    position={[
                      Math.sin(arm.angle) * (motorRadius + 0.1),
                      0.28,
                      Math.cos(arm.angle) * (motorRadius + 0.1),
                    ]}
                    visible={showPropulsion}
                    title={quad3dLabels.propulsion.title}
                    subtitle={quad3dLabels.propulsion.text}
                    distanceFactor={2.6}
                  />
                )}
                {i === 3 && (
                  <HudLabel
                    position={[Math.sin(arm.angle) * 0.4, 0.18, Math.cos(arm.angle) * 0.4]}
                    visible={showPropulsion && activeStep === 3 && !isMobile}
                    title={quad3dLabels.frame.title}
                    subtitle={quad3dLabels.frame.text}
                  />
                )}
              </group>
            ))}

            {/* ============ ΑΙΣΘΗΤΗΡΕΣ ΑΠΟΣΤΑΣΗΣ (ToF / ΥΠΕΡΗΧΟΙ) ============ */}
            {SENSORS.map((s, i) => (
              <group
                key={s.id}
                ref={(el) => {
                  podRefs.current[i] = el;
                }}
                position={s.pos}
              >
                <group rotation={[0, s.angle, 0]}>
                  <mesh material={mats.carbon} {...hoverProps}>
                    <boxGeometry args={[0.07, 0.04, 0.03]} />
                  </mesh>
                  {[-0.018, 0.018].map((x) => (
                    <mesh
                      key={x}
                      position={[x, 0, 0.016]}
                      rotation={[Math.PI / 2, 0, 0]}
                      material={sensorMats[i]!.lens}
                    >
                      <cylinderGeometry args={[0.011, 0.011, 0.006, 16]} />
                    </mesh>
                  ))}
                  <group position={[0, 0, 0.02]}>
                    <mesh
                      ref={(el) => {
                        beamRefs.current[i] = el;
                      }}
                      geometry={geoms.beam}
                      material={sensorMats[i]!.beam}
                    />
                    <mesh
                      ref={(el) => {
                        coneRefs.current[i] = el;
                      }}
                      geometry={geoms.cone}
                      material={sensorMats[i]!.cone}
                    />
                    <mesh
                      ref={(el) => {
                        hitRefs.current[i] = el;
                      }}
                      material={sensorMats[i]!.hit}
                    >
                      <sphereGeometry args={[0.025, 12, 8]} />
                    </mesh>
                  </group>
                </group>
                {s.id === "F" && (
                  <HudLabel
                    position={[0, 0.16, 0.12]}
                    visible={showSensors}
                    title={quad3dLabels.tofArray.title}
                    subtitle={`6 horizontal + 1 downward · ${SENSOR_RANGE} m`}
                  />
                )}
              </group>
            ))}

            {/* ============ ΜΠΑΤΑΡΙΑ + ΑΙΣΘΗΤΗΡΑΣ ΥΨΟΥΣ ============ */}
            <group ref={batteryRef}>
              <mesh position={[0, -0.115, 0]} material={mats.carbon} castShadow {...hoverProps}>
                <boxGeometry args={[0.17, 0.07, 0.36]} />
              </mesh>
              <mesh position={[0, -0.115, 0]} material={mats.accent}>
                <boxGeometry args={[0.175, 0.074, 0.03]} />
              </mesh>
              <mesh position={[0, -0.115, -0.13]} material={mats.accent}>
                <boxGeometry args={[0.175, 0.074, 0.03]} />
              </mesh>
              {/* Down sensor */}
              <group position={[0, -0.17, 0.09]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} material={sensorMats[SENSORS.length]!.lens}>
                  <cylinderGeometry args={[0.016, 0.016, 0.014, 16]} />
                </mesh>
                <group rotation={[Math.PI / 2, 0, 0]}>
                  <mesh
                    ref={downBeamRef}
                    geometry={geoms.beam}
                    material={sensorMats[SENSORS.length]!.beam}
                  />
                  <mesh ref={downHitRef} material={sensorMats[SENSORS.length]!.hit}>
                    <sphereGeometry args={[0.03, 12, 8]} />
                  </mesh>
                </group>
              </group>
              <HudLabel
                position={[0.32, -0.16, -0.05]}
                visible={showAvionics}
                title={quad3dLabels.battery.title}
                subtitle={quad3dLabels.battery.text}
                distanceFactor={3}
              />
            </group>

            {/* ============ ΣΚΙΔΙΑ ΠΡΟΣΓΕΙΩΣΗΣ ============ */}
            <group ref={gearRef}>
              {[1, -1].map((side) => (
                <group key={side} position={[side * 0.17, 0, 0]}>
                  {[0.12, -0.12].map((z) => (
                    <mesh
                      key={z}
                      position={[side * 0.02, -0.19, z]}
                      rotation={[0, 0, side * 0.25]}
                      material={mats.carbon}
                    >
                      <cylinderGeometry args={[0.008, 0.008, 0.25, 8]} />
                    </mesh>
                  ))}
                  <mesh
                    position={[side * 0.05, -BODY_BOTTOM + 0.01, 0]}
                    rotation={[Math.PI / 2, 0, 0]}
                    material={mats.carbon}
                    castShadow
                  >
                    <capsuleGeometry args={[0.011, 0.42, 4, 8]} />
                  </mesh>
                </group>
              ))}
            </group>

            {/* ============ GIMBAL ΚΑΜΕΡΑΣ ============ */}
            <group ref={gimbalRef}>
              <group position={[0, -0.1, 0.27]}>
                <mesh material={mats.motor}>
                  <boxGeometry args={[0.02, 0.05, 0.02]} />
                </mesh>
                <mesh position={[0, -0.04, 0]} material={mats.shell} {...hoverProps}>
                  <sphereGeometry args={[0.035, 20, 14]} />
                </mesh>
                <mesh position={[0, -0.04, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.016, 0.018, 0.012, 20]} />
                  <meshStandardMaterial
                    color="#020617"
                    emissive="#06b6d4"
                    emissiveIntensity={0.8}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            </group>
          </Float>
        </group>
      </group>
    </group>
  );
}
