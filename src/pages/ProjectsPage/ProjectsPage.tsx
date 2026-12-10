import { Starfield } from "@/components/common/Starfield/Starfield";
import { hermesSection, quadSection } from "@/data/projectsData";
import { useReveal } from "@/hooks/useReveal";

import { ProjectsIntro } from "./ProjectsIntro/ProjectsIntro";
import { UavGallery } from "./UavGallery/UavGallery";
import { UavTimeline } from "./UavTimeline/UavTimeline";

/** Η σελίδα /projects. Εδώ ορίζεται μόνο η ΣΕΙΡΑ των sections — κάθε section ζει στον φάκελό του. */
export function ProjectsPage() {
  // Ενεργοποιεί το απαλό "ανέβασμα" των καρτών (.reveal) καθώς κατεβαίνεις
  useReveal();

  return (
    <div className="relative overflow-x-hidden">
      <Starfield />
      <ProjectsIntro />
      <UavTimeline section={hermesSection} />
      <UavGallery section={quadSection} />
    </div>
  );
}