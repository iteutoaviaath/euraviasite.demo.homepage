import type { UavSection } from "@/data/projectsData";

type UavTimelineProps = {
  section: UavSection;
};

/**
 * Κάθετο timeline: μια γραμμή στη μέση (αριστερά στο κινητό) και οι κάρτες εναλλάξ
 * αριστερά/δεξιά, σε ίσες αποστάσεις.
 */
export function UavTimeline({ section }: UavTimelineProps) {
  return (
    <section id={section.id} className="scroll-mt-24 px-5 py-16 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-2xl">
          <p className="label-mono text-accent">{section.kicker}</p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">{section.title}</h2>
          <p className="mt-4 text-muted-foreground">{section.text}</p>
        </div>

        <ol className="relative">
          {/* Η γραμμή του χρόνου */}
          <span
            aria-hidden
            className="absolute bottom-0 left-4 top-0 w-px bg-gradient-to-b from-primary via-accent to-transparent md:left-1/2"
          />

          {section.items.map((uav, i) => {
            const isRight = i % 2 === 1;
            return (
              <li
                key={uav.id}
                className={`reveal relative mb-10 pl-12 md:w-1/2 md:pl-0 ${isRight ? "md:ml-auto md:pl-12" : "md:pr-12"}`}
              >
                {/* Η κουκκίδα πάνω στη γραμμή */}
                <span
                  aria-hidden
                  className={`absolute left-[11px] top-6 h-3 w-3 rounded-full ${uav.highlight ? "bg-primary glow-thrust" : "bg-accent"} ${isRight ? "md:-left-1.5" : "md:left-auto md:-right-1.5"}`}
                />

                <article
                  className={`glass overflow-hidden rounded-2xl ${uav.highlight ? "border-primary/60" : ""}`}
                >
                  <div className="aspect-[16/9] overflow-hidden">
                    {uav.image ? (
                      <img
                        src={uav.image}
                        alt={uav.imageAlt ?? uav.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-secondary to-void font-display text-xl text-foreground/40">
                        {uav.name}
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-2xl font-extrabold text-gradient">{uav.year}</span>
                      <span className="label-mono text-right text-muted-foreground">{uav.result}</span>
                    </div>
                    <h3 className="mt-2 font-sans text-lg font-bold">{uav.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{uav.event}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}