import type { ReactNode } from "react";

type Props = {
  /** Μικρή ετικέτα πάνω από τον τίτλο (mono, κεφαλαία). */
  kicker: string;
  title: ReactNode;
  subtitle?: string;
  /** Χρώμα της ετικέτας: "text-accent" (γαλάζιο) ή "text-primary" (πορτοκαλί). */
  tone?: string;
};

/** Κοινή επικεφαλίδα ενότητας: ετικέτα + τίτλος + υπότιτλος. */
export function SectionHead({ kicker, title, subtitle, tone = "text-accent" }: Props) {
  return (
    <div className="reveal mb-8 max-w-3xl md:mb-12">
      <p className={`label-mono ${tone}`}>{kicker}</p>
      <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-5xl">{title}</h2>
      {subtitle && <p className="mt-4 text-base md:text-lg text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
