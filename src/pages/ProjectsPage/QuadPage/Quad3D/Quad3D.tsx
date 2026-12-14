import { useState } from "react";

// Κοινά με τη σελίδα HERMES (ίδιο navbar, οθόνη φόρτωσης και debug)
import { HangarNavbar } from "@/pages/ProjectsPage/HermesPage/HangarNavbar/HangarNavbar";
import { LoadingScreen } from "@/pages/ProjectsPage/HermesPage/LoadingScreen/LoadingScreen";
import { debugState } from "@/pages/ProjectsPage/HermesPage/SceneCanvas/debugState";

import { SceneCanvas } from "../SceneCanvas/SceneCanvas";
import { SensorPanel } from "../SensorPanel/SensorPanel";
import { StoryOverlay } from "../StoryOverlay/StoryOverlay";

/**
 * Το 3D mockup του QUAD: αυτόνομη πτήση σε αρένα με εμπόδια.
 * Φορτώνεται ΜΟΝΟ στον browser (βλ. QuadPage) — χρειάζεται WebGL και window.
 */
export function Quad3D() {
  const [xrayToggle, setXrayToggle] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Διαλέγουμε την κατάσταση στην οποία θέλουμε τον cameraDebugger πειράζοντας την αρχική κατάσταση
  const [activeStep, setActiveStep] = useState(debugState.initialStep);

  const isXrayActive = xrayToggle || hovered;

  return (
    <>
      {/* 1. Η Οθόνη Φόρτωσης μπαίνει πρώτη και πάνω από όλα */}
      <LoadingScreen />

      <div id="scroll-wrapper">
        <HangarNavbar
          isXrayActive={isXrayActive}
          xrayToggle={xrayToggle}
          setXrayToggle={setXrayToggle}
        />

        <SceneCanvas
          isXrayActive={isXrayActive}
          setHovered={setHovered}
          activeStep={activeStep}
          setActiveStep={setActiveStep}
        />
        <StoryOverlay activeStep={activeStep} />
        <SensorPanel />
      </div>
    </>
  );
}
