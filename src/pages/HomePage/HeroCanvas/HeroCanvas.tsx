import { useEffect, useRef, useState } from "react";

import { heroCanvasData } from "@/data/homeData";

/** Κάθε πόσα ms ελέγχουμε αν το βίντεο έχει κολλήσει. */
const WATCHDOG_INTERVAL = 2000;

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

    // 3. Αναπαραγωγή — αν κοπεί (π.χ. iOS Low Power Mode),
    // γυρνάμε καθαρά στη στατική εικόνα χωρίς να φαίνεται play icon
    const play = () => {
      video.play().catch(() => {
        setUseStaticFallback(true);
      });
    };

    // 4. Loop με κώδικα αντί για το `loop` του browser:
    // ο Safari μετά από μερικά loops μπορεί να παγώσει την εικόνα.
    const restart = () => {
      video.currentTime = 0;
      play();
    };
    video.addEventListener("ended", restart);

    // 5. "Ξεκόλλημα": αν το βίντεο δεν έχει προχωρήσει από τον προηγούμενο έλεγχο,
    // το ξαναξεκινάμε από εκεί που ήταν (ή από την αρχή αν είναι στο τέλος).
    let lastTime = -1;
    const watchdog = window.setInterval(() => {
      if (!video.isConnected) return;
      const stuck = video.paused || video.currentTime === lastTime;
      if (stuck) {
        const nearEnd = video.duration > 0 && video.currentTime >= video.duration - 0.25;
        if (nearEnd) {
          restart();
        } else {
          // μικρό "σπρώξιμο" στον χρόνο αναγκάζει τον browser να ξαναδιαβάσει το βίντεο
          video.currentTime = video.currentTime + 0.001;
          play();
        }
      }
      lastTime = video.currentTime;
    }, WATCHDOG_INTERVAL);

    play();

    return () => {
      video.removeEventListener("ended", restart);
      window.clearInterval(watchdog);
    };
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
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          onError={() => setUseStaticFallback(true)}
        >
          {/* MP4 (H.264) πρώτο: hardware αποκωδικοποίηση και σταθερή αναπαραγωγή σε όλους τους browsers */}
          <source src={heroCanvasData.videoMp4} type="video/mp4" />
          {/* WebM ως εναλλακτικό */}
          <source src={heroCanvasData.videoWebM} type="video/webm" />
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