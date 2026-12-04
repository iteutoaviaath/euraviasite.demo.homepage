// Route "/" — μόνο σύνδεση URL → σελίδα. Το περιεχόμενο είναι στο pages/HomePage,
// τα κείμενα στο data/homeData.ts.
import { createFileRoute } from "@tanstack/react-router";

import { heroCanvasData, homeMeta } from "@/data/homeData";
import { HomePage } from "@/pages/HomePage/HomePage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: homeMeta.title },
      { name: "description", content: homeMeta.description },
      { property: "og:title", content: homeMeta.ogTitle },
      { property: "og:description", content: homeMeta.ogDescription },
    ],
    // Το poster του hero είναι το μεγαλύτερο στοιχείο της πρώτης οθόνης (LCP):
    // ζητείται αμέσως, με υψηλή προτεραιότητα.
    links: [{ rel: "preload", as: "image", href: heroCanvasData.poster, fetchPriority: "high" }],
  }),
  component: HomePage,
});
