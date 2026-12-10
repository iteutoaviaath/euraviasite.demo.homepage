import { Link } from "@tanstack/react-router";

import { projectsIntro } from "@/data/projectsData";

export function ProjectsIntro() {
  return (
    <section className="px-5 pb-4 pt-28 md:pt-36">
      <div className="mx-auto max-w-6xl">
        <Link to="/" className="label-mono text-muted-foreground transition-colors hover:text-foreground">
          {projectsIntro.backHomeLabel}
        </Link>
        <h1 className="mt-6 text-4xl font-extrabold text-gradient sm:text-6xl">{projectsIntro.title}</h1>
        <p className="mt-4 max-w-xl text-muted-foreground md:text-lg">{projectsIntro.text}</p>

        <nav className="mt-8 flex flex-wrap gap-3">
          {projectsIntro.jumpLinks.map((link) => (
            <a
              key={link.targetId}
              href={`#${link.targetId}`}
              className="label-mono glass rounded-full px-4 py-2 text-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}