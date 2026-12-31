import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { AVIONICS_PARTS, PULSE, SERVO_SIZE, SERVOS, WIRES } from "./avionicsLayout";

// Τα ηλεκτρολογικά του βήματος avionics: εξαρτήματα + καλώδια με παλμούς.
// Θέσεις, μεγέθη και διαδρομές καλωδίων βρίσκονται στο avionicsLayout.ts.

// Υλικό καλωδίου: σταθερό χρώμα + φωτεινός παλμός που ταξιδεύει από την αρχή προς το τέλος
function makeWireMaterial(color: string, length: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uFade: { value: 0 },
      uLength: { value: length },
      uSpacing: { value: PULSE.spacing },
      uSpeed: { value: PULSE.speed },
    },
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying float vAlong;
      void main() {
        vAlong = uv.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime, uFade, uLength, uSpacing, uSpeed;
      varying float vAlong;
      void main() {
        float d = vAlong * uLength;
        float pulse = smoothstep(0.82, 1.0, fract(d / uSpacing - uTime * uSpeed / uSpacing));
        gl_FragColor = vec4(uColor * (0.75 + 2.0 * pulse), (0.6 + 0.4 * pulse) * uFade);
      }`,
  });
}

export function AvionicsHarness({ visible }: { visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const fade = useRef(0);

  // Όλη η γεωμετρία φτιάχνεται μία φορά
  const scene = useMemo(() => {
    const wires = WIRES.map((w) => {
      const curve = new THREE.CatmullRomCurve3(
        w.points.map((p) => new THREE.Vector3(...p)),
        false,
        "catmullrom",
        0.2,
      );
      const geometry = new THREE.TubeGeometry(curve, w.points.length * 16, w.radius, 6, false);
      return { geometry, material: makeWireMaterial(w.color, curve.getLength()) };
    });

    const solidMat = (color: string, emissive: number) =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: emissive,
        metalness: 0.4,
        roughness: 0.5,
        transparent: true,
        opacity: 0,
      });
    const edgeMat = new THREE.LineBasicMaterial({
      color: "#60a5fa",
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });

    const boxes = [
      ...Object.values(AVIONICS_PARTS).map((p) => ({ ...p, emissive: 0.25 })),
      ...SERVOS.map((s) => ({ ...s, size: SERVO_SIZE, emissive: 0.6 })),
    ].map((b) => {
      const geometry = new THREE.BoxGeometry(...b.size);
      return {
        at: b.at,
        geometry,
        edges: new THREE.EdgesGeometry(geometry),
        material: solidMat(b.color, b.emissive),
      };
    });

    return { wires, boxes, edgeMat };
  }, []);

  useEffect(
    () => () => {
      scene.wires.forEach((w) => {
        w.geometry.dispose();
        w.material.dispose();
      });
      scene.boxes.forEach((b) => {
        b.geometry.dispose();
        b.edges.dispose();
        b.material.dispose();
      });
      scene.edgeMat.dispose();
    },
    [scene],
  );

  useFrame((state) => {
    // Ομαλή εμφάνιση / εξαφάνιση
    fade.current = THREE.MathUtils.lerp(fade.current, visible ? 1 : 0, 0.08);
    const f = fade.current;
    if (groupRef.current) groupRef.current.visible = f > 0.01;
    if (f <= 0.01) return;

    const t = state.clock.elapsedTime;
    scene.wires.forEach((w) => {
      w.material.uniforms["uTime"]!.value = t;
      w.material.uniforms["uFade"]!.value = f;
    });
    scene.boxes.forEach((b) => (b.material.opacity = f));
    scene.edgeMat.opacity = f;
  });

  return (
    <group ref={groupRef} visible={false}>
      {scene.boxes.map((b, i) => (
        <group key={`box-${i}`} position={b.at}>
          <mesh geometry={b.geometry} material={b.material} renderOrder={4} />
          <lineSegments geometry={b.edges} material={scene.edgeMat} renderOrder={6} />
        </group>
      ))}
      {scene.wires.map((w, i) => (
        <mesh key={`wire-${i}`} geometry={w.geometry} material={w.material} renderOrder={5} />
      ))}
    </group>
  );
}