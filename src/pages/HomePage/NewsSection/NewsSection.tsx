import { Highlight } from "@/components/common/Highlight/Highlight";
import { newsData } from "@/data/homeData";

// Στυλ: NewsSection.css (φορτώνεται από styles/global.css)

export function NewsSection() {
  const items = newsData.items;
  // Η λίστα μπαίνει δύο φορές για να "κυλάει" χωρίς κενό· τα αντίγραφα κρύβονται από screen readers.
  const loop = [...items, ...items];

  return (
    <section id={newsData.id} className="scroll-mt-20 py-16 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        {/* Ένας τίτλος (χωρίς αγγλική ετικέτα): παλμική "live" κουκκίδα + γραμμή που σβήνει δεξιά */}
        <div className="reveal mb-8 flex items-center gap-4 md:mb-12 md:gap-6">
          <span aria-hidden="true" className="relative flex h-3 w-3 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-accent shadow-[0_0_12px_2px] shadow-accent/60" />
          </span>
          <h2 className="text-2xl font-extrabold leading-tight sm:text-5xl">
            <Highlight text={newsData.title} className="text-accent" />
          </h2>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-r from-accent/60 via-primary/30 to-transparent"
          />
        </div>
      </div>

      <div className="group overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
        <div className="news-marquee flex w-max gap-4 group-hover:[animation-play-state:paused]">
          {loop.map((item, i) => {
            // Μόνο το πρώτο αντίγραφο είναι επικεφαλίδα· τα αντίγραφα του loop είναι απλό κείμενο
            // με ίδια εμφάνιση, ώστε να μην υπάρχουν διπλές επικεφαλίδες (SEO).
            const isDuplicate = i >= items.length;
            const Title = isDuplicate ? "p" : "h3";
            return (
              <article
                key={i}
                aria-hidden={isDuplicate}
                className="relative aspect-square w-64 shrink-0 overflow-hidden rounded-3xl border border-border md:w-80"
              >
                <img
                  loading="lazy"
                  decoding="async"
                  src={item.img}
                  alt={item.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-void via-void/50 to-transparent" />
                <span className="label-mono glass absolute left-4 top-4 rounded-full px-3 py-1 text-accent">
                  {item.tag}
                </span>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="label-mono text-primary">{item.date}</p>
                  <Title className="mt-2 font-sans text-base font-bold leading-snug tracking-[-0.02em] md:text-lg">
                    {item.title}
                  </Title>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
