// Route "/projects/quad" — μόνο σύνδεση URL → σελίδα. Το περιεχόμενο είναι στο pages/ProjectsPage/QuadPage,
// τα κείμενα στο data/quad3dData.ts.
import { createFileRoute } from "@tanstack/react-router";

import { quad3dMeta } from "@/data/quad3dData";
import { QuadPage } from "@/pages/ProjectsPage/QuadPage/QuadPage";

export const Route = createFileRoute("/projects/quad")({
  head: () => ({
    meta: [
      { title: quad3dMeta.title },
      { name: "description", content: quad3dMeta.description },
      { property: "og:title", content: quad3dMeta.title },
      { property: "og:description", content: quad3dMeta.description },
    ],
    links: [
      // Γραμματοσειρές του mockup (Inter + JetBrains Mono 500) — φορτώνουν μόνο σε αυτή τη σελίδα
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  component: QuadPage,
});
