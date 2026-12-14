// Route "/projects/hermes" — μόνο σύνδεση URL → σελίδα. Το περιεχόμενο είναι στο pages/HermesPage,
// τα κείμενα στο data/hermes3dData.ts.
import { createFileRoute } from "@tanstack/react-router";

import { hermes3dMeta } from "@/data/hermes3dData";
import { HermesPage } from "@/pages/ProjectsPage/HermesPage/HermesPage";

export const Route = createFileRoute("/projects/hermes")({
  head: () => ({
    meta: [
      { title: hermes3dMeta.title },
      { name: "description", content: hermes3dMeta.description },
      { property: "og:title", content: hermes3dMeta.title },
      { property: "og:description", content: hermes3dMeta.description },
    ],
    links: [
      // Γραμματοσειρές του mockup (Inter + JetBrains Mono 500) — φορτώνουν μόνο σε αυτή τη σελίδα
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  component: HermesPage,
});
