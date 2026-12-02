import { SectionHead } from "@/components/common/SectionHead/SectionHead";
import { historyData } from "@/data/homeData";

export function HistorySection() {
  return (
    <section id={historyData.id} className="px-5 py-16 md:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHead kicker={historyData.kicker} title={historyData.title} />

        <div className="relative">
          <div className="absolute bottom-0 left-4 top-0 w-px bg-gradient-to-b from-primary via-accent to-transparent md:left-1/2" />
          {historyData.items.map((item, i) => {
            const isRight = i % 2 === 1;
            const isHighlight = "highlight" in item && item.highlight;
            return (
              <div
                key={item.year + item.event}
                className={`reveal relative mb-8 flex pl-12 md:w-1/2 md:pl-0 ${isRight ? "md:ml-auto md:pl-12" : "md:pr-12 md:text-right"}`}
              >
                <span
                  className={`absolute left-[11px] top-6 h-3 w-3 rounded-full ${isHighlight ? "bg-primary glow-thrust" : "bg-accent"} ${isRight ? "md:-left-1.5" : "md:left-auto md:-right-1.5"}`}
                />
                <div
                  className={`glass w-full rounded-2xl p-5 transition-transform hover:-translate-y-1 ${isHighlight ? "border-primary/60" : ""}`}
                >
                  <p className="font-display text-3xl font-extrabold text-gradient">{item.year}</p>
                  <p className="label-mono mt-1 text-accent">{item.event}</p>
                  <p className="mt-2 text-muted-foreground">{item.result}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
