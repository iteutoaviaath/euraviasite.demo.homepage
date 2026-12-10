import type { UavSection } from "@/data/projectsData";

import { ProjectSection } from "../ProjectSection/ProjectSection";

// Στυλ: UavGallery.css (φορτώνεται από styles/global.css)

type UavGalleryProps = {
  section: UavSection;
};

/** Gallery με κάρτες UAV. */
export function UavGallery({ section }: UavGalleryProps) {
  return (
    <ProjectSection section={section}>
      <ul className="uav-gallery">
        {section.items.map((uav) => (
          <li key={uav.id}>
            <article>
              <div className="uav-gallery__media">
                {uav.image ? (
                  <img src={uav.image} alt={uav.imageAlt ?? uav.name} loading="lazy" />
                ) : (
                  <div className="uav-placeholder">{uav.name}</div>
                )}
              </div>
              <div className="uav-gallery__meta">
                <h3 className="uav-gallery__name">{uav.name}</h3>
                <span className="uav-gallery__year">{uav.year}</span>
              </div>
              <p className="uav-gallery__event">{uav.event}</p>
            </article>
          </li>
        ))}
      </ul>
    </ProjectSection>
  );
}