// Route "/" — μόνο σύνδεση URL → σελίδα. Το περιεχόμενο είναι στο pages/HomePage,
// τα κείμενα στο data/homeData.ts.
import { createFileRoute } from "@tanstack/react-router";

import { homeMeta } from "@/data/homeData";
import { HomePage } from "@/pages/HomePage/HomePage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: homeMeta.title },
      { name: "description", content: homeMeta.description },
      { property: "og:title", content: homeMeta.ogTitle },
      { property: "og:description", content: homeMeta.ogDescription },
    ],
  }),
  component: HomePage,
});
