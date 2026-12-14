import { lazy, Suspense, useEffect, useState } from "react";

import { LoadingScreenStatic } from "@/pages/ProjectsPage/HermesPage/LoadingScreen/LoadingScreen";

// Στυλ: χρησιμοποιεί τα CSS του HERMES (.hermes3d) + QuadPage.css για τα τιρκουάζ χρώματα

// Το 3D κομμάτι φορτώνει ΜΟΝΟ στον browser και σε δικό του αρχείο
const Quad3D = lazy(() => import("./Quad3D/Quad3D").then((m) => ({ default: m.Quad3D })));

/** Η σελίδα /projects/quad — χωρίς το Navbar του site, μόνο με το mockup και το δικό του navbar. */
export function QuadPage() {
  // false στον server και στο πρώτο render· true μόλις τρέξει στον browser
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  return (
    <div className="hermes3d hermes3d--quad">
      {isClient ? (
        <Suspense fallback={<LoadingScreenStatic />}>
          <Quad3D />
        </Suspense>
      ) : (
        <LoadingScreenStatic />
      )}
    </div>
  );
}
