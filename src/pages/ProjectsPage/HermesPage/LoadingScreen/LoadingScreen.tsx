import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";

import { hermes3dText } from "@/data/hermes3dData";

// Στυλ: LoadingScreen.css (φορτώνεται από styles/global.css)

/** Η "στατική" εκδοχή: φαίνεται όσο κατεβαίνει ο κώδικας του 3D (πριν υπάρξει πρόοδος). */
export function LoadingScreenStatic({
  progress = 0,
  fade = false,
}: {
  progress?: number;
  fade?: boolean;
}) {
  return (
    <div className={`loading-screen ${fade ? "fade-out" : ""}`}>
      <div className="loading-content">
        <img
          src={hermes3dText.loading.logo}
          alt={hermes3dText.loading.logoAlt}
          className="loading-logo"
        />

        {/* Μπάρα φόρτωσης */}
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>

        <div className="loading-text">
          <span>{hermes3dText.loading.text}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>
    </div>
  );
}

/** Οθόνη φόρτωσης με πραγματική πρόοδο από τα 3D assets. */
export function LoadingScreen() {
  const { progress, active } = useProgress();
  const [hidden, setHidden] = useState(false);
  const [fade, setFade] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  // Μετράει τον ελάχιστο τεχνητό χρόνο (2500ms = 2.5 δευτερόλεπτα)
  useEffect(() => {
    const minTimer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 2500);

    return () => clearTimeout(minTimer);
  }, []);

  // Κλείνει μόνο αν τελειώσουν τα assets ΚΑΙ περάσει ο χρόνος
  useEffect(() => {
    const isAssetLoadingDone = !active && (progress === 100 || progress === 0);

    if (isAssetLoadingDone && minTimeElapsed) {
      setFade(true); // Ξεκινάει το animation εξαφάνισης

      const timer = setTimeout(() => {
        setHidden(true); // Βγαίνει από το DOM μετά το animation (800ms)
      }, 800);

      return () => clearTimeout(timer);
    }
    return undefined;
  }, [active, progress, minTimeElapsed]);

  // Αν έχει τελειώσει το animation εξαφάνισης, το βγάζουμε τελείως από το DOM
  if (hidden) return null;

  return <LoadingScreenStatic progress={progress} fade={fade} />;
}
