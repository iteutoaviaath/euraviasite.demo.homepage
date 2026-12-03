import { useEffect, useRef, useState } from "react";

import { heroCanvasData } from "@/data/homeData";

export function HeroCanvas() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [useStaticFallback, setUseStaticFallback] = useState(false);

  useEffect(() => {
    // 1. Σεβόμαστε το OS setting "Reduce Motion"
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setUseStaticFallback(true);
      return;
    }

    const video = videoRef.current;
    if (!video) return;

    // 2. Fix για το React/Safari muted quirk
    video.defaultMuted = true;
    video.muted = true;

    // 3. Προσπάθεια αναπαραγωγής — αν κοπεί (π.χ. iOS Low Power Mode),
    // γυρνάμε καθαρά στη στατική εικόνα χωρίς να φαίνεται play icon
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        setUseStaticFallback(true);
      });
    }
  }, []);

  return (
    <section id={heroCanvasData.id} className="relative h-screen w-full overflow-hidden bg-[#040b18]">
      {/* Background Media: Video ή καθαρό Fallback Image */}
      {useStaticFallback ? (
        <img
          src={heroCanvasData.poster}
          alt={heroCanvasData.posterAlt}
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
          preload="metadata"
          disablePictureInPicture
          disableRemotePlayback
          onError={() => setUseStaticFallback(true)}
        >
          {/* Προαιρετικά WebM πρώτο για Chrome/Firefox (μικρότερο μέγεθος) */}
          <source src={heroCanvasData.videoWebM} type="video/webm" />
          {/* Υποχρεωτικά MP4 (H.264) για Safari / iOS */}
          <source src={heroCanvasData.videoMp4} type="video/mp4" />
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