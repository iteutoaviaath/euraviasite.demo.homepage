import { Suspense, useEffect, useState } from "react";
import { ContactShadows, Grid, Sparkles, Stars } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

// Κοινά με τη σελίδα HERMES (ίδια λογική, χωρίς αλλαγές)
import { CameraDebugger } from "@/pages/ProjectsPage/HermesPage/SceneCanvas/CameraDebugger";
import { debugState } from "@/pages/ProjectsPage/HermesPage/SceneCanvas/debugState";

import { EuroaviaDrone } from "./EuroaviaDrone";
import { ObstacleCourse } from "./ObstacleCourse";

// Στυλ: το .canvas-container και οι HUD ετικέτες έρχονται από το HermesPage/SceneCanvas/SceneCanvas.css

type SceneCanvasProps = {
  isXrayActive: boolean;
  setHovered: (hovered: boolean) => void;
  activeStep: number;
  setActiveStep: (step: number) => void;
};

export function SceneCanvas({
  isXrayActive,
  setHovered,
  activeStep,
  setActiveStep,
}: SceneCanvasProps) {
  // State για να ξέρει ο Canvas πότε να δείξει τον CameraDebugger
  const [isDebugActive, setIsDebugActive] = useState(debugState.isDebug);

  useEffect(() => {
    const unsubscribe = debugState.subscribe((status) => {
      setIsDebugActive(status);
    });
    return unsubscribe;
  }, []);

  return (
    <div className="canvas-container">
      <Canvas shadows camera={{ position: [0, 3.4, 8.6], fov: 45 }}>
        {/* Ενεργοποιείται ΑΥΤΟΜΑΤΑ μόνο αν υπάρχει το ?debug=true στο URL */}
        {isDebugActive && <CameraDebugger />}

        <fog attach="fog" args={["#0b0c0e", 12, 38]} />

        <ambientLight intensity={0.6} />
        <directionalLight position={[6, 10, 6]} intensity={2.2} color="#f8fafc" castShadow />
        <pointLight position={[-6, -2, -4]} intensity={1.8} color="#0ea5e9" />
        <spotLight position={[0, 8, -6]} intensity={2.5} color="#38bdf8" angle={0.5} penumbra={1} />

        <Grid
          position={[0, -1.6, 0]}
          args={[60, 60]}
          cellSize={0.6}
          cellThickness={0.5}
          cellColor="#083344"
          sectionSize={3}
          sectionThickness={1}
          sectionColor="#0e7490"
          fadeDistance={30}
          fadeStrength={1}
        />
        <Stars radius={60} depth={40} count={2500} factor={3} saturation={0.65} fade speed={1} />
        <Sparkles
          count={80}
          scale={[10, 4, 10]}
          size={2}
          speed={0.6}
          color="#0e7490"
          opacity={0.4}
        />

        {/* 2. ΧΩΡΟΣ ΠΤΗΣΗΣ + DRONE */}
        {/* Στο κινητό δεν αλλάζουμε scale: η κάμερα απλώς απομακρύνεται (βλ. CAM_COORDS.mobile) */}
        <group>
          <ContactShadows position={[0, -1.59, 0]} opacity={0.65} scale={18} blur={2.2} far={4} />
          <ObstacleCourse xrayMode={isXrayActive} />
          <Suspense fallback={null}>
            <EuroaviaDrone
              xrayMode={isXrayActive}
              setHovered={setHovered}
              activeStep={activeStep}
              setActiveStep={setActiveStep}
            />
          </Suspense>
        </group>
      </Canvas>
    </div>
  );
}
