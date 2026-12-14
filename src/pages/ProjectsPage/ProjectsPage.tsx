import { Starfield } from "@/components/common/Starfield/Starfield";
import { Footer } from "@/components/layout/Footer/Footer";
import { Navbar } from "@/components/layout/Navbar/Navbar";
import { hermesSection, PROJECTS_ISLAND_ITEMS, quadSection } from "@/data/projectsData";
import { useReveal } from "@/hooks/useReveal";

import { ProjectsIntro } from "./ProjectsIntro/ProjectsIntro";
import { ProjectsShowcase } from "./ProjectsShowcase/ProjectsShowcase";
import { UavGallery } from "./UavGallery/UavGallery";
import { UavTimeline } from "./UavTimeline/UavTimeline";

// Στυλ: ProjectsPage.css (φορτώνεται από styles/global.css)

/** Η σελίδα /projects. Εδώ ορίζεται μόνο η ΣΕΙΡΑ των sections — κάθε section ζει στον φάκελό του. */
export function ProjectsPage() {
  // Ενεργοποιεί το απαλό "ανέβασμα" των καρτών (.reveal) καθώς κατεβαίνεις
  useReveal();

  return (
    <div className="projects-page">
      <Starfield />
      <Navbar islandItems={PROJECTS_ISLAND_ITEMS} />
      <ProjectsIntro />
      <ProjectsShowcase />
      <UavTimeline section={hermesSection} />
      <UavGallery section={quadSection} />
      <Footer />
    </div>
  );
}