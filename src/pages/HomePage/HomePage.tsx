import { Starfield } from "@/components/common/Starfield/Starfield";
import { Footer } from "@/components/layout/Footer/Footer";
import { Navbar } from "@/components/layout/Navbar/Navbar";
import { useReveal } from "@/hooks/useReveal";

import { AboutSection } from "./AboutSection/AboutSection";
import { FutureSection } from "./FutureSection/FutureSection";
import { HermesSection } from "./HermesSection/HermesSection";
import { HeroSection } from "./HeroSection/HeroSection";
import { NewsSection } from "./NewsSection/NewsSection";
import { QuadSection } from "./QuadSection/QuadSection";
import { SponsorsMarquee } from "./SponsorsSection/SponsorsMarquee";
import { StatsSection } from "./StatsSection/StatsSection";
import { HeroCanvas } from "./HeroCanvas/HeroCanvas";

/** Η αρχική σελίδα. Εδώ ορίζεται μόνο η ΣΕΙΡΑ των sections — κάθε section ζει στον φάκελό του. */
export function HomePage() {
  useReveal();

  return (
    <div className="relative overflow-x-hidden">
      <Starfield />
      <Navbar />
      {/* <main>: το κύριο περιεχόμενο (για screen readers) — δεν αλλάζει τίποτα οπτικά */}
      <main>
        <HeroCanvas />
        <HeroSection />
        <AboutSection />
        <QuadSection />
        <HermesSection />
        <FutureSection />
        <StatsSection />
        <NewsSection />
        <SponsorsMarquee />
      </main>
      <Footer />
    </div>
  );
}
