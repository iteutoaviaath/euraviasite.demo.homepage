// =========================================================================
// ΚΟΙΝΗ "ΜΝΗΜΗ" ΤΗΛΕΜΕΤΡΙΑΣ ανάμεσα στο 3D (useFrame) και στο DOM panel.
// Δεν είναι React state: γράφεται 60 φορές/δευτ. από το drone και το panel
// το διαβάζει με δικό του ρυθμό (10 Hz) για να μην γίνονται άσκοπα re-renders.
// =========================================================================
import * as THREE from "three";
import { SENSORS, SENSOR_RANGE } from "./autopilot";

export type FlightMode = "CRUISE" | "AVOID" | "CLIMB" | "DESCEND" | "HOLD" | "DOCKED";

export const telemetry: {
  mode: FlightMode;
  flight: number;
  paused: boolean;
  speed: number;
  altitude: number;
  heading: number;
  sensors: Record<string, number>;
  proximity: ArrayLike<number>;
  dronePosition: THREE.Vector3;
} = {
  mode: "CRUISE",
  flight: 1, // 1 = αυτόνομη πτήση, 0 = docked (exploded view)
  paused: false,
  speed: 0,
  altitude: 0, // πάνω από το έδαφος / κιβώτιο (down sensor)
  heading: 0, // μοίρες
  sensors: Object.fromEntries(SENSORS.map((s) => [s.id, SENSOR_RANGE])),
  proximity: [], // 0..1 ανά εμπόδιο (για glow στα εμπόδια)
  dronePosition: new THREE.Vector3(), // θέση drone στη σκηνή (για fade εμποδίων που το κρύβουν)
};

const listeners = new Set<(paused: boolean) => void>();

export function setAutopilotPaused(value: boolean) {
  telemetry.paused = value;
  listeners.forEach((l) => l(value));
}

export function subscribePaused(listener: (paused: boolean) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
