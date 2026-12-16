import { Starfield } from "@/components/common/Starfield/Starfield";
import { Footer } from "@/components/layout/Footer/Footer";
import { Navbar } from "@/components/layout/Navbar/Navbar";
import { SPONSORS_ISLAND_ITEMS } from "@/data/sponsorsData";
import { useReveal } from "@/hooks/useReveal";

import { BecomeSponsor } from "./BecomeSponsor/BecomeSponsor";
import { SponsorsIntro } from "./SponsorsIntro/SponsorsIntro";
import { SponsorTiers } from "./SponsorTiers/SponsorTiers";

// Στυλ: SponsorsPage.css (φορτώνεται από styles/global.css)

/** Η σελίδα /sponsors. Εδώ ορίζεται μόνο η ΣΕΙΡΑ των sections — κάθε section ζει στον φάκελό του. */
export function SponsorsPage() {
  // Ενεργοποιεί το απαλό "ανέβασμα" των καρτών (.reveal) καθώς κατεβαίνεις
  useReveal();

  return (
    <div className="sponsors-page">
      <Starfield />
      <Navbar islandItems={SPONSORS_ISLAND_ITEMS} />
      <SponsorsIntro />
      <SponsorTiers />
      <BecomeSponsor />
      <Footer />
    </div>
  );
}
