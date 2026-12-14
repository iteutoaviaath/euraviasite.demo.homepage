// =========================================================================
// AUTOPILOT & ΑΙΣΘΗΤΗΡΕΣ ΧΩΡΟΥ (καθαρή JS, χωρίς React/three)
// -------------------------------------------------------------------------
// Όλες οι συντεταγμένες είναι στον "τοπικό κόσμο" της σκηνής (το group που
// περιέχει drone + εμπόδια). Το drone κοιτάει προς +z όταν yaw = 0 και
// η θετική γωνία στρίβει προς +x (αριστερά του drone).
// =========================================================================

export const GROUND_Y = -1.6;
export const ARENA_RADIUS = 7;

// Ακτίνα αποφυγής (μέχρι τις προστασίες των ελίκων) και απόσταση κέντρου -> πόδια
export const DRONE_RADIUS = 0.8;
export const BODY_BOTTOM = 0.32;

export const SENSOR_RANGE = 2.6; // ToF / υπέρηχοι
export const LIDAR_RANGE = 4.5; // 360° LiDAR
export const LIDAR_RAYS = 72;

// Εμπόδια: κολόνες (κύλινδροι) και κιβώτια (κουτιά). Τα κιβώτια είναι χαμηλά:
// όταν το drone πετάει ψηλά, περνάει από πάνω τους.
type PillarDef = { type: "pillar"; x: number; z: number; r: number; h: number };
type CrateDef = { type: "crate"; x: number; z: number; w: number; d: number; h: number };
/** Εμπόδιο με το ύψος της κορυφής του (top) σε συντεταγμένες σκηνής */
export type Obstacle = (PillarDef | CrateDef) & { top: number };

const OBSTACLE_DEFS: (PillarDef | CrateDef)[] = [
  { type: "pillar", x: 2.7, z: 1.9, r: 0.35, h: 2.4 },
  { type: "pillar", x: -2.9, z: 2.5, r: 0.45, h: 2.8 },
  { type: "pillar", x: 0.5, z: -3.1, r: 0.4, h: 2.2 },
  { type: "pillar", x: -3.9, z: -1.7, r: 0.32, h: 2.5 },
  { type: "pillar", x: 4.4, z: -1.6, r: 0.5, h: 2.6 },
  { type: "pillar", x: -0.7, z: 4.6, r: 0.35, h: 2.3 },
  { type: "crate", x: -2.0, z: -4.2, w: 1.1, d: 0.8, h: 0.9 },
  { type: "crate", x: 3.0, z: -4.3, w: 0.9, d: 0.9, h: 0.9 },
  { type: "crate", x: 4.8, z: 2.4, w: 0.8, d: 1.1, h: 0.9 },
  { type: "crate", x: -4.6, z: 1.0, w: 1.0, d: 1.0, h: 0.9 },
  { type: "crate", x: 2.0, z: 4.6, w: 1.2, d: 0.7, h: 0.9 },
];

export const OBSTACLES: Obstacle[] = OBSTACLE_DEFS.map((o) => ({ ...o, top: GROUND_Y + o.h }));

// Αισθητήρες απόστασης πάνω στο σώμα (θέση σε τοπικές συντεταγμένες drone).
export type SensorDef = { id: string; label: string; angle: number; pos: [number, number, number] };

export const SENSORS: SensorDef[] = [
  { id: "F", label: "FRONT", angle: 0, pos: [0, -0.02, 0.372] },
  { id: "FL", label: "FRONT-L", angle: 0.7, pos: [0.235, -0.02, 0.345] },
  { id: "FR", label: "FRONT-R", angle: -0.7, pos: [-0.235, -0.02, 0.345] },
  { id: "L", label: "LEFT", angle: Math.PI / 2, pos: [0.262, -0.02, 0.1] },
  { id: "R", label: "RIGHT", angle: -Math.PI / 2, pos: [-0.262, -0.02, 0.1] },
  { id: "B", label: "REAR", angle: Math.PI, pos: [0, -0.02, -0.372] },
];

export const CRUISE_LEVELS = [-0.1, -0.5, -0.95];

// -------------------------------------------------------------------------
// Βοηθητικά
// -------------------------------------------------------------------------
const TAU = Math.PI * 2;
export const wrapAngle = (a: number) => {
  a = (a + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const damp = (cur: number, target: number, rate: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-rate * dt));

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ένα εμπόδιο "φαίνεται" σε ύψος y μόνο αν η κορυφή του είναι πάνω από τα πόδια.
export const isBlocking = (o: Obstacle, y: number) => o.top > y - BODY_BOTTOM;

function rayCircle(
  ox: number,
  oz: number,
  dx: number,
  dz: number,
  cx: number,
  cz: number,
  r: number,
) {
  const fx = ox - cx;
  const fz = oz - cz;
  const b = fx * dx + fz * dz;
  const c = fx * fx + fz * fz - r * r;
  if (c <= 0) return 0; // ήδη μέσα
  const disc = b * b - c;
  if (disc < 0) return Infinity;
  const t = -b - Math.sqrt(disc);
  return t >= 0 ? t : Infinity;
}

function rayBox(
  ox: number,
  oz: number,
  dx: number,
  dz: number,
  cx: number,
  cz: number,
  hx: number,
  hz: number,
) {
  const minX = cx - hx,
    maxX = cx + hx,
    minZ = cz - hz,
    maxZ = cz + hz;
  if (ox > minX && ox < maxX && oz > minZ && oz < maxZ) return 0;
  let tmin = -Infinity,
    tmax = Infinity;
  if (Math.abs(dx) < 1e-9) {
    if (ox < minX || ox > maxX) return Infinity;
  } else {
    const t1 = (minX - ox) / dx,
      t2 = (maxX - ox) / dx;
    tmin = Math.max(tmin, Math.min(t1, t2));
    tmax = Math.min(tmax, Math.max(t1, t2));
  }
  if (Math.abs(dz) < 1e-9) {
    if (oz < minZ || oz > maxZ) return Infinity;
  } else {
    const t1 = (minZ - oz) / dz,
      t2 = (maxZ - oz) / dz;
    tmin = Math.max(tmin, Math.min(t1, t2));
    tmax = Math.min(tmax, Math.max(t1, t2));
  }
  if (tmax < Math.max(tmin, 0)) return Infinity;
  return tmin >= 0 ? tmin : Infinity;
}

// Κουτί "φουσκωμένο" με στρογγυλεμένες γωνίες (ακριβές άθροισμα Minkowski)
function rayRoundedBox(
  ox: number,
  oz: number,
  dx: number,
  dz: number,
  o: CrateDef & { top: number },
  inflate: number,
) {
  const hx = o.w / 2,
    hz = o.d / 2;
  if (inflate <= 0) return rayBox(ox, oz, dx, dz, o.x, o.z, hx, hz);
  if (distanceToObstacle(o, ox, oz) < inflate) return 0;
  let t = Math.min(
    rayBox(ox, oz, dx, dz, o.x, o.z, hx + inflate, hz),
    rayBox(ox, oz, dx, dz, o.x, o.z, hx, hz + inflate),
  );
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      t = Math.min(t, rayCircle(ox, oz, dx, dz, o.x + sx * hx, o.z + sz * hz, inflate));
    }
  }
  return t;
}

// Οριζόντια ακτίνα σε ύψος y. inflate = "φούσκωμα" εμποδίων (για τον planner).
// Επιστρέφει { dist, hit } όπου hit = index εμποδίου ή -1 για το τοίχωμα της αρένας.
export function castRay(
  ox: number,
  oz: number,
  angle: number,
  y: number,
  maxRange: number,
  inflate = 0,
) {
  const dx = Math.sin(angle);
  const dz = Math.cos(angle);
  let best = maxRange;
  let hit = -2;

  // Τοίχωμα αρένας (κύκλος, η αρχή βρίσκεται μέσα του)
  const R = ARENA_RADIUS - inflate;
  const b = ox * dx + oz * dz;
  const c = ox * ox + oz * oz - R * R;
  const tWall = c >= 0 ? 0 : -b + Math.sqrt(b * b - c);
  if (tWall < best) {
    best = tWall;
    hit = -1;
  }

  for (let i = 0; i < OBSTACLES.length; i++) {
    const o = OBSTACLES[i]!;
    if (!isBlocking(o, y)) continue;
    const t =
      o.type === "pillar"
        ? rayCircle(ox, oz, dx, dz, o.x, o.z, o.r + inflate)
        : rayRoundedBox(ox, oz, dx, dz, o, inflate);
    if (t < best) {
      best = t;
      hit = i;
    }
  }
  return { dist: Math.max(0, best), hit };
}

// Απόσταση από το κέντρο του drone μέχρι την επιφάνεια ενός εμποδίου (2D)
export function distanceToObstacle(o: Obstacle, x: number, z: number) {
  if (o.type === "pillar") return Math.hypot(x - o.x, z - o.z) - o.r;
  const qx = Math.abs(x - o.x) - o.w / 2;
  const qz = Math.abs(z - o.z) - o.d / 2;
  const ox = Math.max(qx, 0),
    oz = Math.max(qz, 0);
  return Math.hypot(ox, oz) + Math.min(Math.max(qx, qz), 0);
}

// Ύψος "εδάφους" κάτω από ένα σημείο (κορυφή κιβωτίου/κολόνας ή το πάτωμα)
export function groundHeightAt(x: number, z: number, margin = 0) {
  let g = GROUND_Y;
  for (const o of OBSTACLES) {
    if (distanceToObstacle(o, x, z) < margin) g = Math.max(g, o.top);
  }
  return g;
}

// -------------------------------------------------------------------------
// AUTOPILOT
// -------------------------------------------------------------------------
export type AutopilotMode = "CRUISE" | "AVOID" | "CLIMB" | "DESCEND" | "HOLD";

export class Autopilot {
  rand: () => number;
  /** πραγματικές αποστάσεις (point cloud) */
  lidar: Float32Array;
  /** με φουσκωμένα εμπόδια (planner) */
  lidarPlan: Float32Array;
  lidarHit: Int8Array;
  sensors: Record<string, number>;
  proximity: Float32Array;

  x = 0;
  y = 0;
  z = 0;
  yaw = 0;
  v = 0;
  vy = 0;
  yawRate = 0;
  steer = 0;
  pitch = 0;
  roll = 0;
  prevV = 0;
  mode: AutopilotMode = "CRUISE";
  cruiseAlt = CRUISE_LEVELS[0]!;
  down = 0;
  waypointsReached = 0;
  wp = { x: 0, z: 0 };
  bestWpDist = Infinity;
  wpTimer = 0;

  constructor(seed = 20) {
    this.rand = mulberry32(seed);
    this.lidar = new Float32Array(LIDAR_RAYS); // πραγματικές αποστάσεις (point cloud)
    this.lidarPlan = new Float32Array(LIDAR_RAYS); // με φουσκωμένα εμπόδια (planner)
    this.lidarHit = new Int8Array(LIDAR_RAYS);
    this.sensors = {};
    SENSORS.forEach((s) => (this.sensors[s.id] = SENSOR_RANGE));
    this.proximity = new Float32Array(OBSTACLES.length);
    this.reset();
  }

  reset() {
    this.x = 0;
    this.y = 0;
    this.z = 0;
    this.yaw = 0;
    this.v = 0;
    this.vy = 0;
    this.yawRate = 0;
    this.steer = 0;
    this.pitch = 0;
    this.roll = 0;
    this.prevV = 0;
    this.mode = "CRUISE";
    this.cruiseAlt = CRUISE_LEVELS[0]!;
    this.down = this.y - BODY_BOTTOM - GROUND_Y;
    this.waypointsReached = 0;
    this.pickWaypoint();
    this.scan();
  }

  pickWaypoint() {
    // ~30%: "επιθεώρηση" ενός κιβωτίου από ψηλά (δείχνει ότι περνάει από πάνω του)
    const crates = OBSTACLES.filter((o) => o.type === "crate");
    if (this.rand() < 0.3) {
      const c = crates[Math.floor(this.rand() * crates.length)];
      if (c && Math.hypot(c.x - this.x, c.z - this.z) > 2.5) {
        this.wp = { x: c.x, z: c.z };
        this.cruiseAlt = CRUISE_LEVELS[0]!;
        this.bestWpDist = Infinity;
        this.wpTimer = 0;
        return;
      }
    }
    for (let tries = 0; tries < 200; tries++) {
      const a = this.rand() * TAU;
      const r = Math.sqrt(this.rand()) * (ARENA_RADIUS - DRONE_RADIUS - 0.35);
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      if (Math.hypot(x - this.x, z - this.z) < 3) continue;
      if (OBSTACLES.every((o) => distanceToObstacle(o, x, z) > DRONE_RADIUS + 0.35)) {
        this.wp = { x, z };
        break;
      }
    }
    this.cruiseAlt = CRUISE_LEVELS[Math.floor(this.rand() * CRUISE_LEVELS.length)]!;
    this.bestWpDist = Infinity;
    this.wpTimer = 0;
  }

  // Σάρωση LiDAR + αισθητήρες σώματος + εγγύτητα εμποδίων
  scan() {
    const { x, z, y, yaw } = this;
    for (let i = 0; i < LIDAR_RAYS; i++) {
      const a = yaw + (i / LIDAR_RAYS) * TAU;
      const raw = castRay(x, z, a, y, LIDAR_RANGE, 0);
      this.lidar[i] = raw.dist;
      this.lidarHit[i] = raw.hit;
      this.lidarPlan[i] = castRay(x, z, a, y, LIDAR_RANGE, DRONE_RADIUS).dist;
    }

    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    for (const sn of SENSORS) {
      const px = x + sn.pos[0] * c + sn.pos[2] * s;
      const pz = z - sn.pos[0] * s + sn.pos[2] * c;
      this.sensors[sn.id] = castRay(px, pz, yaw + sn.angle, y, SENSOR_RANGE, 0).dist;
    }

    this.down = Math.max(0, y - BODY_BOTTOM - groundHeightAt(x, z, 0));

    for (let i = 0; i < OBSTACLES.length; i++) {
      const o = OBSTACLES[i]!;
      const d = distanceToObstacle(o, x, z);
      const visible = isBlocking(o, y) ? 1 : 0.45;
      this.proximity[i] = clamp(1 - d / 2.6, 0, 1) * visible;
    }
  }

  // Ελεύθερη απόσταση (planner) σε σχετική γωνία rel, με γειτονικές ακτίνες
  planFree(idx: number) {
    const n = LIDAR_RAYS;
    return Math.min(
      this.lidarPlan[(idx - 1 + n) % n]!,
      this.lidarPlan[idx]!,
      this.lidarPlan[(idx + 1) % n]!,
    );
  }

  step(dtRaw: number, { paused = false }: { paused?: boolean } = {}) {
    const dt = Math.min(dtRaw, 0.05);
    if (dt <= 0) return this;

    this.scan();

    // --- Στόχος (waypoint) ---------------------------------------------
    const dxw = this.wp.x - this.x;
    const dzw = this.wp.z - this.z;
    const wpDist = Math.hypot(dxw, dzw);
    const relWp = wrapAngle(Math.atan2(dxw, dzw) - this.yaw);

    this.wpTimer += dt;
    if (wpDist < this.bestWpDist - 0.3) {
      this.bestWpDist = wpDist;
      this.wpTimer = 0;
    }
    if (wpDist < 0.8) {
      this.waypointsReached++;
      this.pickWaypoint();
    } else if (this.wpTimer > 7) {
      this.pickWaypoint(); // κόλλησε: νέος στόχος
    }

    // --- Planner: διαλέγει την καλύτερη ελεύθερη κατεύθυνση ---------------
    const need = 0.9 + this.v * 0.8;
    let bestScore = -Infinity;
    let bestRel = 0;
    for (let i = 0; i < LIDAR_RAYS; i++) {
      const rel = wrapAngle((i / LIDAR_RAYS) * TAU);
      const free = this.planFree(i);
      let score =
        Math.min(free, 3) / 3 -
        (0.75 * Math.abs(wrapAngle(rel - relWp))) / Math.PI -
        (0.3 * Math.abs(rel)) / Math.PI -
        // υστέρηση: προτιμά την κατεύθυνση που ήδη είχε διαλέξει (όχι ταλάντωση)
        (0.35 * Math.abs(wrapAngle(rel - this.steer))) / Math.PI;
      if (free < need) score -= 2 + (need - free);
      if (score > bestScore) {
        bestScore = score;
        bestRel = rel;
      }
    }
    this.steer = wrapAngle(this.steer + wrapAngle(bestRel - this.steer) * (1 - Math.exp(-5 * dt)));

    let frontFree = Infinity;
    const span = 1; // ±5° (τα εμπόδια είναι ήδη "φουσκωμένα" κατά το πλάτος του drone)
    for (let k = -span; k <= span; k++) {
      frontFree = Math.min(frontFree, this.lidarPlan[(k + LIDAR_RAYS) % LIDAR_RAYS]!);
    }

    // --- Έλεγχος ---------------------------------------------------------
    let targetYawRate = clamp(2.4 * this.steer, -1.8, 1.8);
    let targetV =
      1.15 * clamp((frontFree - 0.15) / 1.6, 0, 1) * clamp(1 - Math.abs(this.steer) / 1.4, 0.12, 1);
    if (frontFree < 0.12) targetV = -0.15;

    if (paused) {
      targetYawRate = 0;
      targetV = 0;
    }

    this.yawRate = damp(this.yawRate, targetYawRate, 6, dt);
    const maxAcc = 1.4 * dt;
    this.v += clamp(targetV - this.v, -maxAcc * 1.6, maxAcc);

    this.yaw = wrapAngle(this.yaw + this.yawRate * dt);
    let nx = this.x + Math.sin(this.yaw) * this.v * dt;
    let nz = this.z + Math.cos(this.yaw) * this.v * dt;

    // --- Ύψος: cruise + terrain following -------------------------------
    // Μόνο ό,τι βρίσκεται ΚΑΤΩ από τα πόδια μετράει σαν "έδαφος" (π.χ. κιβώτιο).
    // Οι ψηλές κολόνες αποφεύγονται οριζόντια, δεν τις "σκαρφαλώνει".
    let under = GROUND_Y;
    for (const o of OBSTACLES) {
      if (o.top < this.y - BODY_BOTTOM + 0.05 && distanceToObstacle(o, nx, nz) < DRONE_RADIUS) {
        under = Math.max(under, o.top);
      }
    }
    const floor = under + BODY_BOTTOM + 0.3;
    const desiredY = paused ? this.y : Math.max(this.cruiseAlt, floor);
    const targetVy = clamp((desiredY - this.y) * 1.6, -0.7, 0.9);
    this.vy = damp(this.vy, targetVy, 5, dt);
    this.y += this.vy * dt;
    if (this.y < floor - 0.05) this.y = floor - 0.05;

    // --- Σκληρός περιορισμός: ποτέ μέσα σε εμπόδιο ή έξω από την αρένα ------
    for (const o of OBSTACLES) {
      if (!isBlocking(o, this.y)) continue;
      const d = distanceToObstacle(o, nx, nz);
      if (d < DRONE_RADIUS) {
        const e = 0.001;
        const gx =
          (distanceToObstacle(o, nx + e, nz) - distanceToObstacle(o, nx - e, nz)) / (2 * e);
        const gz =
          (distanceToObstacle(o, nx, nz + e) - distanceToObstacle(o, nx, nz - e)) / (2 * e);
        const gl = Math.hypot(gx, gz) || 1;
        nx += (gx / gl) * (DRONE_RADIUS - d);
        nz += (gz / gl) * (DRONE_RADIUS - d);
      }
    }
    const rr = Math.hypot(nx, nz);
    const maxR = ARENA_RADIUS - DRONE_RADIUS;
    if (rr > maxR) {
      nx *= maxR / rr;
      nz *= maxR / rr;
    }
    this.x = nx;
    this.z = nz;

    // --- Κλίσεις για ρεαλισμό (pitch μπροστά με την επιτάχυνση, roll στις στροφές)
    const acc = (this.v - this.prevV) / dt;
    this.prevV = this.v;
    this.pitch = damp(this.pitch, clamp(this.v * 0.14 + acc * 0.06, -0.3, 0.3), 4, dt);
    this.roll = damp(this.roll, clamp(-this.v * this.yawRate * 0.22, -0.32, 0.32), 4, dt);

    // --- Κατάσταση για το HUD -----------------------------------------------
    if (paused) this.mode = "HOLD";
    else if (frontFree < 1.2 || Math.abs(wrapAngle(bestRel - relWp)) > 0.4) this.mode = "AVOID";
    else if (this.vy > 0.25) this.mode = "CLIMB";
    else if (this.vy < -0.25) this.mode = "DESCEND";
    else this.mode = "CRUISE";

    return this;
  }
}
