import { useId, useState, type CSSProperties, type FormEvent } from "react";
import { Info, PlaneTakeoff } from "lucide-react";

import { contact } from "@/data/siteData";
import { becomeSponsorText as t, SPONSOR_TIERS, SPONSORS_SECTION_IDS } from "@/data/sponsorsData";

// Στυλ: BecomeSponsor.css (φορτώνεται από styles/global.css)

type FieldProps = {
  name: keyof typeof t.fields;
  type?: string;
  required?: boolean;
  autoComplete?: string;
};

/** Ένα πεδίο κειμένου με την ετικέτα του. */
function Field({ name, type = "text", required, autoComplete }: FieldProps) {
  const id = useId();
  const field = t.fields[name];
  return (
    <div className="sponsor-form__field">
      <label htmlFor={id} className="sponsor-form__label">
        {field.label}
        {!required && <span className="sponsor-form__optional"> · {t.optional}</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={"placeholder" in field ? field.placeholder : undefined}
        className="sponsor-form__input"
      />
    </div>
  );
}

/**
 * Φόρμα "Γίνε χορηγός" σε στυλ check-in.
 * ΜΟΝΟ UI: η υποβολή δεν στέλνει τίποτα — δείχνει απλώς ότι η φόρμα δεν είναι ακόμη ενεργή.
 */
export function BecomeSponsor() {
  const [showNotice, setShowNotice] = useState(false);
  const messageId = useId();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setShowNotice(true);
  };

  return (
    <section id={SPONSORS_SECTION_IDS.become} className="become-sponsor">
      <div className="become-sponsor__inner">
        <div className="become-sponsor__intro reveal">
          <p className="label-mono text-primary">{t.kicker}</p>
          <h2 className="become-sponsor__title">{t.title}</h2>
          <p className="become-sponsor__text">{t.text}</p>

          {/* Διακοσμητικό εισιτήριο δίπλα στη φόρμα */}
          <div className="become-sponsor__ticket" aria-hidden>
            <div className="become-sponsor__route">
              <div>
                <span className="become-sponsor__code">{t.ticket.from}</span>
                <span className="become-sponsor__city">{t.ticket.fromLabel}</span>
              </div>
              <span className="become-sponsor__path">
                <PlaneTakeoff className="size-5" />
              </span>
              <div className="text-right">
                <span className="become-sponsor__code">{t.ticket.to}</span>
                <span className="become-sponsor__city">{t.ticket.toLabel}</span>
              </div>
            </div>
            <div className="become-sponsor__meta">
              <span>
                FLIGHT <strong>{t.ticket.flight}</strong>
              </span>
              <span>
                {t.ticket.gate} <strong>{t.ticket.gateValue}</strong>
              </span>
              <span>
                {t.ticket.boarding} <strong>{t.ticket.boardingValue}</strong>
              </span>
            </div>
          </div>
        </div>

        <form className="sponsor-form reveal" onSubmit={handleSubmit} noValidate>
          <div className="sponsor-form__grid">
            <Field name="company" required autoComplete="organization" />
            <Field name="name" required autoComplete="name" />
            <Field name="email" type="email" required autoComplete="email" />
            <Field name="phone" type="tel" autoComplete="tel" />
            <div className="sponsor-form__wide">
              <Field name="website" type="url" autoComplete="url" />
            </div>
          </div>

          <fieldset className="sponsor-form__tiers">
            <legend className="sponsor-form__label">{t.fields.tier.label}</legend>
            <div className="sponsor-form__chips">
              {SPONSOR_TIERS.map((tier) => (
                <label
                  key={tier.id}
                  className="sponsor-form__chip"
                  style={{ "--tier": tier.color } as CSSProperties}
                >
                  <input type="radio" name="tier" value={tier.id} />
                  <span>{tier.name.replace(/ Partners$/, "")}</span>
                </label>
              ))}
              <label
                className="sponsor-form__chip"
                style={{ "--tier": "var(--muted-foreground)" } as CSSProperties}
              >
                <input type="radio" name="tier" value="unsure" defaultChecked />
                <span>{t.fields.tier.unsure}</span>
              </label>
            </div>
          </fieldset>

          <div className="sponsor-form__field">
            <label htmlFor={messageId} className="sponsor-form__label">
              {t.fields.message.label}
            </label>
            <textarea
              id={messageId}
              name="message"
              rows={5}
              placeholder={t.fields.message.placeholder}
              className="sponsor-form__input sponsor-form__textarea"
            />
          </div>

          <div className="sponsor-form__actions">
            <button type="submit" className="sponsor-form__submit">
              {t.submit}
              <PlaneTakeoff className="size-4" aria-hidden />
            </button>

            {/* aria-live: οι αναγνώστες οθόνης ανακοινώνουν το μήνυμα μόλις εμφανιστεί */}
            <p className="sponsor-form__notice" aria-live="polite">
              {showNotice && (
                <>
                  <Info className="size-4 shrink-0" aria-hidden />
                  <span>
                    {t.notActive}{" "}
                    <a href={`mailto:${contact.email}`} className="sponsor-form__mail">
                      {contact.email}
                    </a>
                    .
                  </span>
                </>
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
