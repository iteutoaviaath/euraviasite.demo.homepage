import { useEffect, useRef, useState } from "react";

import { heroCanvasData } from "@/data/homeData";

export function HeroCanvas() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [useStaticFallback, setUseStaticFallback] = useState(false);

  // Οι πηγές του βίντεο (~3 MB) μπαίνουν μόνο αφού φορτώσει η σελίδα, ώστε να μην
  // ανταγωνίζονται CSS, JS, fonts και το poster. Μέχρι τότε φαίνεται το ίδιο poster.
  const [videoSourcesReady, setVideoSourcesReady] = useState(false);

  useEffect(() => {
    // 1. Σεβόμαστε το OS setting "Reduce Motion"
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 2. ...και το "Data Saver" του browser (κινητά δεδομένα)
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ===
      true;

    if (prefersReducedMotion || saveData) {
      setUseStaticFallback(true);
      return;
    }

    const start = () => setVideoSourcesReady(true);
    if (document.readyState === "complete") {
      start();
      return;
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  useEffect(() => {
    if (!videoSourcesReady) return;
    const video = videoRef.current;
    if (!video) return;

    // 3. Fix για το React/Safari muted quirk
    video.defaultMuted = true;
    video.muted = true;

    // 4. Οι <source> προστέθηκαν μετά το mount, οπότε ο browser πρέπει να τις ξαναδιαβάσει.
    video.load();

    // 5. Προσπάθεια αναπαραγωγής — αν κοπεί (π.χ. iOS Low Power Mode),
    // γυρνάμε καθαρά στη στατική εικόνα χωρίς να φαίνεται play icon
    video.play().catch(() => {
      setUseStaticFallback(true);
    });
  }, [videoSourcesReady]);

  return (
    <section
      id={heroCanvasData.id}
      className="relative h-screen w-full overflow-hidden bg-[#040b18]"
    >
      {/* Background Media: Video ή καθαρό Fallback Image */}
      {useStaticFallback ? (
        <img
          src={heroCanvasData.poster}
          alt={heroCanvasData.posterAlt}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <video
          ref={videoRef}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          poster={heroCanvasData.poster}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          onError={() => setUseStaticFallback(true)}
        >
          {videoSourcesReady && (
            <>
              {/* Προαιρετικά WebM πρώτο για Chrome/Firefox (μικρότερο μέγεθος) */}
              <source src={heroCanvasData.videoWebM} type="video/webm" />
              {/* Υποχρεωτικά MP4 (H.264) για Safari / iOS */}
              <source src={heroCanvasData.videoMp4} type="video/mp4" />
            </>
          )}
        </video>
      )}

      {/* Scrim / Gradient Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040b18]/65 via-[#040b18]/25 to-[#040b18]" />

      {/* Minimal Overlay Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-end px-6 pb-16 text-center md:pb-20">
        <p className="mb-3 text-xs font-medium tracking-[0.3em] text-white/75 uppercase">
          {heroCanvasData.kicker}
        </p>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
          {heroCanvasData.title}
        </h1>
      </div>
    </section>
  );
}
