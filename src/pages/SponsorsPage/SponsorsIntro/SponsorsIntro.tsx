import type { CSSProperties } from "react";

import { SPONSOR_TIERS, SPONSORS_SECTION_IDS, sponsorsIntro } from "@/data/sponsorsData";

// Στυλ: SponsorsIntro.css (φορτώνεται από styles/global.css)

/** Πόσες θέσεις ζωγραφίζονται σε μια ζώνη χωρίς χορηγούς (άδειες θέσεις). */
const EMPTY_ZONE_SEATS = 2;

/** Οι θέσεις μιας ζώνης: γεμάτες για κάθε χορηγό, άδειες αν η ζώνη δεν έχει κανέναν. */
function Seats({ count }: { count: number }) {
  const filled = count > 0;
  return (
    <span className="cabin-map__seats" aria-hidden>
      {Array.from({ length: filled ? count : EMPTY_ZONE_SEATS }, (_, i) => (
        <span key={i} className={`cabin-map__seat ${filled ? "is-taken" : ""}`} />
      ))}
    </span>
  );
}

/** Ο τίτλος της σελίδας + ο "χάρτης καμπίνας": ένα αεροπλάνο από πάνω, με μία ζώνη ανά κατηγορία. */
export function SponsorsIntro() {
  // Η πρώτη κατηγορία (Stratosphere) πετάει ΠΑΝΩ από το αεροπλάνο· οι υπόλοιπες είναι ζώνες της καμπίνας
  const [orbit, ...cabin] = SPONSOR_TIERS;

  return (
    <section className="sponsors-intro">
      <div aria-hidden className="sponsors-intro__glow" />

      <div className="sponsors-intro__inner">
        <p className="label-mono text-accent">{sponsorsIntro.kicker}</p>
        <h1 className="sponsors-intro__title">{sponsorsIntro.title}</h1>
        <p className="sponsors-intro__text">{sponsorsIntro.text}</p>
        <a href={`#${SPONSORS_SECTION_IDS.become}`} className="sponsors-intro__cta">
          {sponsorsIntro.ctaLabel}
        </a>

        <nav
          id={SPONSORS_SECTION_IDS.cabin}
          className="cabin-map"
          aria-label={sponsorsIntro.mapLabel}
        >
          <div className="cabin-map__head">
            <span className="label-mono">{sponsorsIntro.mapLabel}</span>
            <span className="cabin-map__hint">{sponsorsIntro.mapHint}</span>
          </div>

          {/* Οριζόντιο scroll στα κινητά, ώστε το αεροπλάνο να κρατά τις αναλογίες του */}
          <div className="cabin-map__scroll">
            <div className="cabin-map__stage">
              {orbit && (
                <a
                  href={`#tier-${orbit.id}`}
                  className="cabin-map__orbit"
                  style={{ "--tier": orbit.color } as CSSProperties}
                >
                  <span className="cabin-map__zone-code">ZONE {orbit.zone}</span>
                  <span className="cabin-map__zone-name">{orbit.name}</span>
                  <Seats count={orbit.sponsors.length} />
                </a>
              )}

              <div className="cabin-map__plane">
                <span aria-hidden className="cabin-map__wing cabin-map__wing--top" />
                <span aria-hidden className="cabin-map__wing cabin-map__wing--bottom" />
                <span aria-hidden className="cabin-map__stab cabin-map__stab--top" />
                <span aria-hidden className="cabin-map__stab cabin-map__stab--bottom" />

                <div className="cabin-map__fuselage">
                  <span className="cabin-map__nose" aria-hidden>
                    <span className="cabin-map__cockpit" />
                  </span>

                  {cabin.map((tier) => (
                    <a
                      key={tier.id}
                      href={`#tier-${tier.id}`}
                      className="cabin-map__zone"
                      style={
                        {
                          "--tier": tier.color,
                          // Πιο πολλοί επιβάτες → πιο φαρδιά ζώνη
                          flexGrow: 1 + Math.max(tier.sponsors.length, EMPTY_ZONE_SEATS) * 0.25,
                        } as CSSProperties
                      }
                    >
                      <span className="cabin-map__zone-code">ZONE {tier.zone}</span>
                      <span className="cabin-map__zone-name">
                        {tier.name.replace(/ Partners$/, "")}
                      </span>
                      <Seats count={tier.sponsors.length} />
                    </a>
                  ))}

                  <span className="cabin-map__tail" aria-hidden />
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </section>
  );
}
