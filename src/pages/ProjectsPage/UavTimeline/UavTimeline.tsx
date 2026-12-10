import type { UavSection } from "@/data/projectsData";

import { ProjectSection } from "../ProjectSection/ProjectSection";

// Στυλ: UavTimeline.css (φορτώνεται από styles/global.css)

type UavTimelineProps = {
  section: UavSection;
};

/**
 * Κάθετο timeline: μια γραμμή στη μέση (αριστερά στο κινητό) και οι κάρτες εναλλάξ
 * αριστερά/δεξιά, σε ίσες αποστάσεις.
 */
export function UavTimeline({ section }: UavTimelineProps) {
  return (
    <ProjectSection section={section}>
      <ol className="uav-timeline">
        {section.items.map((uav, i) => (
          <li
            key={uav.id}
            className={`uav-timeline__item reveal ${i % 2 === 1 ? "uav-timeline__item--right" : ""} ${uav.highlight ? "is-highlight" : ""}`}
          >
            {/* Η κουκκίδα πάνω στη γραμμή */}
            <span aria-hidden className="uav-timeline__dot" />

            <article className="uav-timeline__card">
              <div className="uav-timeline__media">
                {uav.image ? (
                  <img src={uav.image} alt={uav.imageAlt ?? uav.name} loading="lazy" />
                ) : (
                  <div className="uav-placeholder">{uav.name}</div>
                )}
              </div>

              <div className="uav-timeline__body">
                <div className="uav-timeline__meta">
                  <span className="uav-timeline__year">{uav.year}</span>
                  <span className="uav-timeline__result">{uav.result}</span>
                </div>
                <h3 className="uav-timeline__name">{uav.name}</h3>
                <p className="uav-timeline__event">{uav.event}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </ProjectSection>
  );
}