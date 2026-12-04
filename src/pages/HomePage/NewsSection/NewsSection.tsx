import { SectionHead } from "@/components/common/SectionHead/SectionHead";
import { newsData } from "@/data/homeData";

// Στυλ: NewsSection.css (φορτώνεται από styles/global.css)

export function NewsSection() {
  const items = newsData.items;
  // Η λίστα μπαίνει δύο φορές για να "κυλάει" χωρίς κενό· τα αντίγραφα κρύβονται από screen readers.
  const loop = [...items, ...items];

  return (
    <section id={newsData.id} className="scroll-mt-20 py-16 md:py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHead kicker={newsData.kicker} title={newsData.title} />
      </div>

      <div className="group overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
        <div className="news-marquee flex w-max gap-4 group-hover:[animation-play-state:paused]">
          {loop.map((item, i) => (
            <article
              key={i}
              aria-hidden={i >= items.length}
              className="relative aspect-square w-64 shrink-0 overflow-hidden rounded-3xl border border-border md:w-80"
            >
              <img
                loading="lazy"
                decoding="async"
                src={item.img}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-void via-void/50 to-transparent" />
              <span className="label-mono glass absolute left-4 top-4 rounded-full px-3 py-1 text-accent">
                {item.tag}
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="label-mono text-primary">{item.date}</p>
                <h3 className="mt-2 font-sans text-base font-bold leading-snug md:text-lg">
                  {item.title}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
