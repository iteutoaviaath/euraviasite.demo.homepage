import { projectsIntro } from "@/data/projectsData";

// Στυλ: ProjectsIntro.css (φορτώνεται από styles/global.css)

export function ProjectsIntro() {
  return (
    <section className="projects-intro">
      {/* Φωτογραφία φόντου + σκούρο σβήσιμο από πάνω της */}
      <img src={projectsIntro.image} alt="" aria-hidden className="projects-intro__bg" />
      <div aria-hidden className="projects-intro__scrim" />

      <div className="projects-intro__inner">
        <h1 className="projects-intro__title">{projectsIntro.title}</h1>
        <p className="projects-intro__text">{projectsIntro.text}</p>
      </div>
    </section>
  );
}