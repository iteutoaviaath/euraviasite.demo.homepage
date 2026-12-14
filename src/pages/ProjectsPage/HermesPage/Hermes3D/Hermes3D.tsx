import { useState } from "react";

import { HangarNavbar } from "../HangarNavbar/HangarNavbar";
import { LoadingScreen } from "../LoadingScreen/LoadingScreen";
import { debugState } from "../SceneCanvas/debugState";
import { SceneCanvas } from "../SceneCanvas/SceneCanvas";
import { StoryOverlay } from "../StoryOverlay/StoryOverlay";

/**
 * Το 3D mockup του HERMES ("HANGAR 26").
 * Φορτώνεται ΜΟΝΟ στον browser (βλ. HermesPage) — χρειάζεται WebGL και window.
 */
export function Hermes3D() {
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
      </div>
    </>
  );
}
