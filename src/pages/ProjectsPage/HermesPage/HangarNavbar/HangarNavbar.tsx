import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";

import { hermes3dText } from "@/data/hermes3dData";

// Στυλ: HangarNavbar.css (φορτώνεται από styles/global.css)

type HangarNavbarProps = {
  isXrayActive: boolean;
  xrayToggle: boolean;
  setXrayToggle: (on: boolean) => void;
};

/** Το navbar του 3D mockup ("HANGAR 26"), με κουμπί επιστροφής στα projects. */
export function HangarNavbar({ isXrayActive, xrayToggle, setXrayToggle }: HangarNavbarProps) {
  const [isHidden, setIsHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      // Αν κάνουμε scroll κάτω και έχουμε περάσει τα πρώτα 50px
      if (window.scrollY > lastScrollY && window.scrollY > 50) {
        setIsHidden(true);
      } else {
        // Αν κάνουμε scroll πάνω
        setIsHidden(false);
      }
      setLastScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll);

    // Καθαρισμός του event listener όταν το component γίνεται unmount
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <header className={`navbar ${isHidden ? "navbar-hidden" : ""}`}>
      <div className="navbar-left">
        <a href={hermes3dText.back.href} className="back-link interactive">
          <ArrowLeft className="back-link-icon" />
          <span>{hermes3dText.back.label}</span>
        </a>
        <div className="brand">
          <span className="brand-dot" />
          <span>{hermes3dText.brand}</span>
        </div>
      </div>
      <button
        type="button"
        className={`xray-btn interactive ${isXrayActive ? "active" : ""}`}
        onClick={() => setXrayToggle(!xrayToggle)}
      >
        {isXrayActive ? (
          hermes3dText.xray.on
        ) : (
          <>
            {hermes3dText.xray.off}
            <span className="hide-on-mobile">{hermes3dText.xray.offSuffix}</span>
          </>
        )}
      </button>
    </header>
  );
}
