import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";

import { uavDetailText, type Uav } from "@/data/projectsData";

// Στυλ: UavDetail.css (φορτώνεται από styles/global.css)

type UavDetailProps = {
  /** Το UAV που δείχνουμε· null = κλειστό παράθυρο. */
  uav: Uav | null;
  onClose: () => void;
};

/** Παράθυρο λεπτομερειών UAV. Κλείνει με Esc, με το ✕ ή με κλικ έξω από αυτό. */
export function UavDetail({ uav, onClose }: UavDetailProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (uav && !dialog.open) dialog.showModal();
    if (!uav && dialog.open) dialog.close();
  }, [uav]);

  return (
    <dialog
      ref={dialogRef}
      className="uav-dialog"
      onClose={onClose}
      onClick={(e) => {
        // Κλικ στο σκούρο φόντο γύρω από το παράθυρο → κλείσιμο
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {uav && (
        <div className="relative">
          <button
            type="button"
            onClick={onClose}
            aria-label={uavDetailText.close}
            className="glass absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full transition-colors hover:text-primary"
          >
            <X className="h-5 w-5" />
          </button>

          {uav.image ? (
            <img src={uav.image} alt={uav.imageAlt ?? uav.name} className="aspect-[16/9] w-full object-cover" />
          ) : (
            <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-secondary to-void font-display text-2xl text-foreground/40">
              {uav.name}
            </div>
          )}

          <div className="p-6 md:p-8">
            <p className="label-mono text-accent">{uav.year}</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-4xl">{uav.name}</h2>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="label-mono text-muted-foreground">{uavDetailText.eventLabel}</dt>
                <dd className="mt-1">{uav.event}</dd>
              </div>
              <div>
                <dt className="label-mono text-muted-foreground">{uavDetailText.resultLabel}</dt>
                <dd className="mt-1">{uav.result}</dd>
              </div>
            </dl>

            <p className="mt-6 text-muted-foreground">{uav.description}</p>

            {uav.meetLink && (
              <a
                href={uav.meetLink.href}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-thrust-gradient px-5 py-2.5 font-semibold text-primary-foreground transition-transform hover:scale-105"
              >
                {uav.meetLink.label} <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}