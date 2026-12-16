// Route "/sponsors" — μόνο σύνδεση URL → σελίδα. Το περιεχόμενο είναι στο pages/SponsorsPage,
// τα κείμενα στο data/sponsorsData.ts.
import { createFileRoute } from "@tanstack/react-router";

import { sponsorsMeta } from "@/data/sponsorsData";
import { SponsorsPage } from "@/pages/SponsorsPage/SponsorsPage";

export const Route = createFileRoute("/sponsors")({
  head: () => ({
    meta: [
      { title: sponsorsMeta.title },
      { name: "description", content: sponsorsMeta.description },
      { property: "og:title", content: sponsorsMeta.title },
      { property: "og:description", content: sponsorsMeta.description },
    ],
  }),
  component: SponsorsPage,
});
