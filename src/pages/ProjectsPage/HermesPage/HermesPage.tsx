import { lazy, Suspense, useEffect, useState } from "react";

import { LoadingScreenStatic } from "./LoadingScreen/LoadingScreen";

// Στυλ: HermesPage.css (φορτώνεται από styles/global.css)

// Το 3D κομμάτι (three.js, WebGL, GSAP) φορτώνει ΜΟΝΟ στον browser και σε δικό του αρχείο,
// ώστε να μη βαραίνει τις υπόλοιπες σελίδες και να μην τρέχει στον server.
const Hermes3D = lazy(() => import("./Hermes3D/Hermes3D").then((m) => ({ default: m.Hermes3D })));

/** Η σελίδα /projects/hermes — χωρίς το Navbar του site, μόνο με το mockup και το δικό του navbar. */
export function HermesPage() {
  // false στον server και στο πρώτο render· true μόλις τρέξει στον browser
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  return (
    <div className="hermes3d">
      {isClient ? (
        <Suspense fallback={<LoadingScreenStatic />}>
          <Hermes3D />
        </Suspense>
      ) : (
        <LoadingScreenStatic />
      )}
    </div>
  );
}
