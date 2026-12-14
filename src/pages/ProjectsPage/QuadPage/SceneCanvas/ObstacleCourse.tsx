import { useEffect, useMemo, useRef, type ComponentRef } from "react";
import { Edges } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import {
  ARENA_RADIUS,
  DRONE_RADIUS,
  GROUND_Y,
  OBSTACLES,
  distanceToObstacle,
  type Obstacle,
} from "./drone/autopilot";
import { createSafetyOutline } from "./drone/droneGeometry";
import { telemetry } from "./drone/telemetry";

type Point3 = { x: number; y: number; z: number };
/** Το αντικείμενο που δίνει το ref του Edges (drei) — έχει material με color */
type EdgesLine = ComponentRef<typeof Edges>;

// =========================================================================
// ΧΩΡΟΣ ΠΤΗΣΗΣ: κολόνες, κιβώτια και όριο αρένας.
// Τα εμπόδια "ανάβουν" όσο πλησιάζει το drone και εμφανίζεται η ζώνη
// ασφαλείας που χρησιμοποιεί ο planner (εμπόδιο + ακτίνα drone).
// =========================================================================
const BASE_ACCENT = new THREE.Color("#06b6d4");
const WARN_AMBER = new THREE.Color("#f59e0b");
const DANGER_RED = new THREE.Color("#ef4444");

function proximityColor(p: number, target: THREE.Color) {
  if (p < 0.5) return target.copy(BASE_ACCENT).lerp(WARN_AMBER, p / 0.5);
  return target.copy(WARN_AMBER).lerp(DANGER_RED, (p - 0.5) / 0.5);
}

export function ObstacleCourse({ xrayMode }: { xrayMode: boolean }) {
  const glowMats = useMemo(
    () =>
      OBSTACLES.map(
        () =>
          new THREE.MeshStandardMaterial({
            color: "#06b6d4",
            emissive: "#06b6d4",
            emissiveIntensity: 0.35,
            toneMapped: false,
          }),
      ),
    [],
  );
  const haloMats = useRef<(THREE.LineBasicMaterial | null)[]>([]);
  const edgeRefs = useRef<(EdgesLine | null)[]>([]);
  const bodyMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const tmp = useMemo(() => new THREE.Color(), []);

  const outlines = useMemo(() => OBSTACLES.map((o) => createSafetyOutline(o, DRONE_RADIUS)), []);
  const arenaRing = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.sin(a) * ARENA_RADIUS, 0, Math.cos(a) * ARENA_RADIUS));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useEffect(
    () => () => {
      outlines.forEach((g) => g.dispose());
      glowMats.forEach((m) => m.dispose());
      arenaRing.dispose();
    },
    [outlines, arenaRing, glowMats],
  );

  // Εμπόδιο που κρύβει το drone από την κάμερα; (δειγματοληψία στο ευθύγραμμο τμήμα)
  const occludes = (o: Obstacle, cam: Point3, drone: Point3) => {
    for (let k = 1; k < 10; k++) {
      const t = k / 10;
      const px = cam.x + (drone.x - cam.x) * t;
      const py = cam.y + (drone.y - cam.y) * t;
      const pz = cam.z + (drone.z - cam.z) * t;
      if (py < o.top + 0.1 && distanceToObstacle(o, px, pz) < 0.25) return true;
    }
    return false;
  };

  useFrame(({ camera }) => {
    const drone = telemetry.dronePosition;
    OBSTACLES.forEach((o, i) => {
      const p = telemetry.proximity[i] ?? 0;
      const glow = glowMats[i];
      if (glow) {
        proximityColor(p, tmp);
        glow.color.copy(tmp);
        glow.emissive.copy(tmp);
        glow.emissiveIntensity = THREE.MathUtils.lerp(glow.emissiveIntensity, 0.35 + p * 2.2, 0.15);
      }
      const halo = haloMats.current[i];
      if (halo) {
        proximityColor(p, tmp);
        halo.color.copy(tmp);
        halo.opacity = THREE.MathUtils.lerp(halo.opacity, 0.12 + p * 0.8, 0.15);
      }
      const edge = edgeRefs.current[i];
      if (edge?.material) {
        proximityColor(p, tmp);
        edge.material.color.copy(tmp);
      }
      const body = bodyMats.current[i];
      if (body) {
        const hidden = occludes(o, camera.position, drone);
        body.opacity = THREE.MathUtils.lerp(
          body.opacity,
          xrayMode ? 0.18 : hidden ? 0.22 : 0.95,
          0.08,
        );
        body.depthWrite = body.opacity > 0.6;
        body.wireframe = xrayMode;
      }
    });
  });

  return (
    <group>
      {/* Όριο αρένας */}
      <lineLoop geometry={arenaRing} position={[0, GROUND_Y + 0.01, 0]}>
        <lineBasicMaterial color="#0e7490" transparent opacity={0.8} />
      </lineLoop>
      <mesh position={[0, GROUND_Y + 0.6, 0]}>
        <cylinderGeometry args={[ARENA_RADIUS, ARENA_RADIUS, 1.2, 96, 1, true]} />
        <meshBasicMaterial
          color="#0e7490"
          transparent
          opacity={0.035}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {OBSTACLES.map((o, i) => (
        <group key={i} position={[o.x, GROUND_Y, o.z]}>
          {o.type === "pillar" ? (
            <>
              <mesh position={[0, o.h / 2, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[o.r, o.r * 1.06, o.h, 28]} />
                <meshStandardMaterial
                  ref={(m) => {
                    bodyMats.current[i] = m;
                  }}
                  color="#273244"
                  metalness={0.25}
                  roughness={0.55}
                  transparent
                  opacity={0.95}
                />
              </mesh>
              {/* Φωτεινές ζώνες (ανάβουν με την εγγύτητα) */}
              {[0.35, 0.62, 0.97].map((f, k) => (
                <mesh key={k} position={[0, o.h * f, 0]} material={glowMats[i]!}>
                  <cylinderGeometry args={[o.r * 1.04, o.r * 1.04, 0.035, 28, 1, true]} />
                </mesh>
              ))}
            </>
          ) : (
            <>
              {/* Σήμανση κορυφής κιβωτίου (στόχος επιθεώρησης από ψηλά) */}
              <mesh
                position={[0, o.h + 0.004, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                material={glowMats[i]!}
              >
                <ringGeometry args={[Math.min(o.w, o.d) * 0.22, Math.min(o.w, o.d) * 0.27, 32]} />
              </mesh>
              <mesh position={[0, o.h / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[o.w, o.h, o.d]} />
                <meshStandardMaterial
                  ref={(m) => {
                    bodyMats.current[i] = m;
                  }}
                  color="#232b3b"
                  metalness={0.2}
                  roughness={0.7}
                  transparent
                  opacity={0.95}
                />
                <Edges
                  ref={(e: EdgesLine | null) => {
                    edgeRefs.current[i] = e;
                  }}
                  color="#06b6d4"
                  threshold={15}
                />
              </mesh>
            </>
          )}

          {/* Ζώνη ασφαλείας του planner στο έδαφος */}
          <lineLoop geometry={outlines[i]!}>
            <lineBasicMaterial
              ref={(m) => {
                haloMats.current[i] = m;
              }}
              color="#06b6d4"
              transparent
              opacity={0.12}
              depthWrite={false}
            />
          </lineLoop>
        </group>
      ))}
    </group>
  );
}
