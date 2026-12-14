// Route "/projects" — μόνο σύνδεση URL → σελίδα. Το περιεχόμενο είναι στο pages/ProjectsPage,
// τα κείμενα στο data/projectsData.ts.
import { createFileRoute } from "@tanstack/react-router";

import { projectsMeta } from "@/data/projectsData";
import { ProjectsPage } from "@/pages/ProjectsPage/ProjectsPage";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: projectsMeta.title },
      { name: "description", content: projectsMeta.description },
      { property: "og:title", content: projectsMeta.title },
      { property: "og:description", content: projectsMeta.description },
    ],
  }),
  component: ProjectsPage,
});