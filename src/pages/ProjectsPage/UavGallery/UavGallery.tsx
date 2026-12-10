import type { UavSection } from "@/data/projectsData";

type UavGalleryProps = {
  section: UavSection;
};

/** Gallery με κάρτες UAV. */
export function UavGallery({ section }: UavGalleryProps) {
  return (
    <section id={section.id} className="scroll-mt-24 px-5 py-16 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl">
          <p className="label-mono text-accent">{section.kicker}</p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">{section.title}</h2>
          <p className="mt-4 text-muted-foreground">{section.text}</p>
        </div>

        <ul className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {section.items.map((uav) => (
            <li key={uav.id}>
              <article>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border">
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
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <h3 className="font-sans text-lg font-bold">{uav.name}</h3>
                  <span className="label-mono text-muted-foreground">{uav.year}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{uav.event}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}