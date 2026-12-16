import { useEffect, useState } from "react";
import { SPONSORS, sponsorsMarqueeText, type Sponsor } from "@/data/homeData";

// Στυλ: SponsorsMarquee.css (φορτώνεται από styles/global.css)

/** Επιστρέφει το URL μόνο αν είναι έγκυρος εξωτερικός http(s) σύνδεσμος. */
function getSponsorHref(url: string): string | null {
  return /^https?:\/\//i.test(url.trim()) ? url.trim() : null;
}

type SponsorRowProps = {
  items: Sponsor[];
  direction?: "left" | "right";
};

function SponsorRow({ items, direction = "left" }: SponsorRowProps) {
  if (!items.length) return null;

  // Επαναλαμβάνει αρκετές φορές ώστε να γεμίζει πάντα η οθόνη πριν το διπλασιασμό
  const repeatCount = items.length < 6 ? Math.ceil(6 / items.length) : 1;
  const singleTrack = Array.from({ length: repeatCount }, () => items).flat();
  const loopItems = [...singleTrack, ...singleTrack];

  return (
    <div className="marquee-block">
      <div className="marquee-viewport">
        <div className={`marquee-track marquee-track--${direction}`}>
          {loopItems.map((sponsor, idx) => {
            // Μόνο το πρώτο αντίγραφο κάθε χορηγού είναι προσβάσιμο σε screen readers / Tab.
            // Τα υπόλοιπα υπάρχουν μόνο για το συνεχές loop (παραμένουν κλικαρίσιμα με το ποντίκι).
            const isDuplicate = idx >= items.length;
            const href = getSponsorHref(sponsor.url);

            const content = sponsor.logo ? (
              <img
                src={sponsor.logo}
                // Το όνομα του χορηγού ως alt (για SEO)· στα links το aria-label έχει ήδη προτεραιότητα για screen readers
                alt={sponsor.name}
                className={`sponsor-logo ${sponsor.isJpg ? "sponsor-logo--jpg" : ""}`}
                loading="lazy"
                draggable={false}
              />
            ) : (
              <span className="sponsor-name">{sponsor.name}</span>
            );

            // Χωρίς επαληθευμένο URL → απλό logo, χωρίς σύνδεσμο
            if (!href) {
              return (
                <div
                  key={`${sponsor.id}-${idx}`}
                  className="sponsor-card"
                  title={sponsor.description || sponsor.name}
                  aria-hidden={isDuplicate || undefined}
                >
                  {content}
                </div>
              );
            }

            return (
              <a
                key={`${sponsor.id}-${idx}`}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="sponsor-card"
                title={`${sponsor.description || sponsor.name} (opens in a new tab)`}
                aria-label={`${sponsor.name}, official website (opens in a new tab)`}
                aria-hidden={isDuplicate || undefined}
                tabIndex={isDuplicate ? -1 : undefined}
              >
                {content}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SponsorsMarquee() {
  const midpoint = Math.ceil(SPONSORS.length / 2);
  const topRow = SPONSORS.slice(0, midpoint);
  const bottomRow = SPONSORS.slice(midpoint);

  // Όταν ο χρήστης γυρνάει στη σελίδα (π.χ. από τη σελίδα ενός χορηγού σε νέα καρτέλα),
  // ο browser "θυμάται" το ποντίκι πάνω από τα logos και τα κρατάει σταματημένα.
  // Τα κρατάμε σε κίνηση μέχρι να κουνηθεί πραγματικά το ποντίκι.
  const [forceRun, setForceRun] = useState(false);

  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState === "visible") setForceRun(true);
    };
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("focus", onReturn);
    return () => {
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("focus", onReturn);
    };
  }, []);

  return (
    <section
      id={sponsorsMarqueeText.id}
      className={`sponsors-section ${forceRun ? "is-force-running" : ""}`}
      onPointerMove={() => {
        if (forceRun) setForceRun(false);
      }}
    >
      <div className="sponsors-header">
        <div>
          <span className="section-pill-title liquid-glass">{sponsorsMarqueeText.pill}</span>
          <h2>{sponsorsMarqueeText.title}</h2>
        </div>
        <a href={sponsorsMarqueeText.viewAll.href} className="sponsors-view-all">
          {sponsorsMarqueeText.viewAll.label}
        </a>
      </div>

      <SponsorRow items={topRow} direction="left" />
      {bottomRow.length > 0 && <SponsorRow items={bottomRow} direction="right" />}
    </section>
  );
}
