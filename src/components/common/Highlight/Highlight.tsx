import type { HighlightedText } from "@/data/homeData";

type Props = {
  text: HighlightedText;
  /** Tailwind classes για το τονισμένο κομμάτι, π.χ. "text-accent" ή "text-gradient". */
  className?: string;
  /** "span" (χρώμα) ή "b" (έντονο). */
  as?: "span" | "b";
};

/** Αποδίδει before + <τονισμένο> + after από ένα HighlightedText του φακέλου data. */
export function Highlight({ text, className, as: Tag = "span" }: Props) {
  return (
    <>
      {text.before}
      <Tag className={className}>{text.highlight}</Tag>
      {text.after}
    </>
  );
}
