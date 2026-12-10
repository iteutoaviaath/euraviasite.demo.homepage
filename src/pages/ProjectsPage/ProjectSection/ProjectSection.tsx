import type { ReactNode } from "react";

import type { UavSection } from "@/data/projectsData";

// Στυλ: ProjectSection.css (φορτώνεται από styles/global.css)

type ProjectSectionProps = {
  section: UavSection;
  /** Το περιεχόμενο της ενότητας (timeline ή gallery). */
  children: ReactNode;
};

/**
 * Κοινό "κέλυφος" για κάθε project: ετικέτα, τίτλος, κείμενο και το χρώμα του project.
 * Το data-theme ("thrust" / "plasma") το διαβάζει το CSS για να βάψει όλη την ενότητα.
 */
export function ProjectSection({ section, children }: ProjectSectionProps) {
  return (
    <section id={section.id} data-theme={section.theme} className="project-section">
      <div className="project-section__inner">
        <header className="project-section__head">
          <p className="project-section__kicker">{section.kicker}</p>
          <h2 className="project-section__title">{section.title}</h2>
          <p className="project-section__text">{section.text}</p>
        </header>
        {children}
      </div>
    </section>
  );
}