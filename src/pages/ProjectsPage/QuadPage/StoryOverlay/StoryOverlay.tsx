import { Glass } from "@/components/common/Glass/Glass";
import { hermes3dText } from "@/data/hermes3dData";
import { QUAD3D_SECTIONS } from "@/data/quad3dData";

// Στυλ: ίδιο με του HERMES (HermesPage/StoryOverlay/StoryOverlay.css)

/** Οι κάρτες με τα κείμενα — μία ανά βήμα του scroll. Δίνουν και το ύψος της σελίδας. */
export function StoryOverlay({ activeStep }: { activeStep: number }) {
  return (
    <main className="ui-layer">
      {QUAD3D_SECTIONS.map((sec, index) => {
        const isVisible = activeStep === index;
        return (
          <section key={sec.id} className={`section ${sec.align}`}>
            <Glass
              interactive
              variant="regular"
              className={`card ${isVisible ? "card-pop-active" : "card-pop-hidden"}`}
            >
              <span className="tag">{sec.tag}</span>
              {index === 0 ? <h1>{sec.title}</h1> : <h2>{sec.title}</h2>}
              <p>{sec.description}</p>

              {sec.specs.length > 0 && (
                <div className="specs-grid">
                  {sec.specs.map((s) => (
                    <div key={s.label} className="spec-item">
                      <span className="spec-label">{s.label}</span>
                      <span className="spec-val">{s.val}</span>
                    </div>
                  ))}
                </div>
              )}

              {sec.isOutro && (
                <button
                  type="button"
                  className="xray-btn interactive active"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                >
                  {hermes3dText.backToTop}
                </button>
              )}
            </Glass>
          </section>
        );
      })}
    </main>
  );
}
