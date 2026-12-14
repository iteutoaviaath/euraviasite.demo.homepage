import { ArrowUpRight } from "lucide-react";

import { projectsShowcase, type ShowcaseLink } from "@/data/projectsData";

// Στυλ: ProjectsShowcase.css (φορτώνεται από styles/global.css)

/** Μία εικόνα-link. */
function ShowcaseTile({ link, wide = false }: { link: ShowcaseLink; wide?: boolean }) {
  return (
    <a
      href={link.href}
      data-theme={link.theme}
      className={`showcase-tile ${wide ? "showcase-tile--wide" : ""}`}
      {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {link.image ? (
        <img src={link.image} alt={link.imageAlt ?? ""} loading="lazy" className="showcase-tile__image" />
      ) : (
        <span aria-hidden className="showcase-tile__image showcase-tile__image--empty" />
      )}
      <span aria-hidden className="showcase-tile__scrim" />

      <span className="showcase-tile__content">
        <span className="showcase-tile__kicker">{link.kicker}</span>
        <span className="showcase-tile__title">
          {link.title}
          <ArrowUpRight className="showcase-tile__arrow" />
        </span>
        {link.text && <span className="showcase-tile__text">{link.text}</span>}
      </span>
    </a>
  );
}

/** Τρεις εικόνες-links: δύο πάνω δίπλα-δίπλα, μία κάτω σε όλο το πλάτος. */
export function ProjectsShowcase() {
  const [first, second] = projectsShowcase.top;

  return (
    <section className="projects-showcase">
      <div className="projects-showcase__grid">
        <ShowcaseTile link={first} />
        <ShowcaseTile link={second} />
        <ShowcaseTile link={projectsShowcase.wide} wide />
      </div>
    </section>
  );
}