import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

import { EuroaviaLogo } from "@/components/common/EuroaviaLogo/EuroaviaLogo";
import {
  NAV_ITEMS,
  navbarText,
  SECTION_IDS,
  TOP_NAV_ITEMS,
  type Lang,
  type NavItem,
} from "@/data/siteData";

// Στυλ: Navbar.css (φορτώνεται από styles/global.css).
// Τα εσωτερικά (brand, links, κουμπιά island, drawer) ξαναχρησιμοποιούν τις κλάσεις του Navbar.css.

/**
 * Το header του site (σε κάθε σελίδα): ΕΝΑ liquid glass κέλυφος που «ρέει» συνεχόμενα
 * από τη φαρδιά μπάρα στο dynamic island όσο σκρολάρεις.
 * Η πρόοδος (0 → 1) γράφεται στη μεταβλητή --nav-p και από αυτή υπολογίζονται
 * φάρδος, ύψος, γωνίες και τα fade των δύο περιεχομένων, χωρίς re-render ανά frame.
 *
 * Χρήση σε οποιαδήποτε σελίδα:
 *   <Navbar />                                  → island με τα sections της αρχικής
 *   <Navbar islandItems={MY_PAGE_ISLAND_ITEMS} /> → island με τα sections της σελίδας
 * Το φαρδύ header δείχνει πάντα τα TOP_NAV_ITEMS (ίδια σε όλες τις σελίδες).
 */

/**
 * Η βιβλιοθήκη liquid glass (glisse, ~250 KB) χρειάζεται μόνο για το μενού του κινητού.
 * Δεν μπαίνει στο αρχικό φόρτωμα της σελίδας: κατεβαίνει στο παρασκήνιο όταν η σελίδα ηρεμήσει,
 * ή αμέσως μόλις ο χρήστης ακουμπήσει το κουμπί του μενού — άρα είναι έτοιμη όταν ανοίξει.
 */
const loadGlass = () => import("@/components/common/Glass/Glass");
const Glass = lazy(() => loadGlass().then((m) => ({ default: m.Glass })));

/** Πόσα px scroll χρειάζονται για να γίνει ολόκληρη η μετάβαση header → island. */
const MORPH_DISTANCE = 160;

type NavbarProps = {
  lang?: Lang;
  onToggleLang?: () => void;
  /** Τα links του island — τα sections της σελίδας. Default: τα NAV_ITEMS της αρχικής. */
  islandItems?: NavItem[];
};

type SectionPosition = { id: string; top: number };

/** Ομαλή καμπύλη (ease-in-out) ώστε η κίνηση να ξεκινά και να τελειώνει απαλά. */
const smooth = (t: number) => t * t * (3 - 2 * t);

export function Navbar({ lang = "en", onToggleLang, islandItems = NAV_ITEMS }: NavbarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const islandRef = useRef<HTMLDivElement>(null);
  const [isIsland, setIsIsland] = useState(false);
  const [activeId, setActiveId] = useState<string>(SECTION_IDS.top);
  const [menuOpen, setMenuOpen] = useState(false);

  // Φόρτωσε το glass του μενού στο παρασκήνιο, αφού φορτώσει η σελίδα
  useEffect(() => {
    const start = () => {
      if ("requestIdleCallback" in window) requestIdleCallback(() => void loadGlass());
      else setTimeout(() => void loadGlass(), 1500);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  // Πρόοδος της μετάβασης: γράφεται κατευθείαν στο style (ένα rAF ανά frame)
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;
    let lastIsland: boolean | null = null;

    const update = () => {
      frame = 0;
      const raw = Math.min(1, Math.max(0, window.scrollY / MORPH_DISTANCE));
      const p = smooth(raw);
      root.style.setProperty("--nav-p", p.toFixed(4));
      const island = p >= 0.5;
      if (island !== lastIsland) {
        lastIsland = island;
        setIsIsland(island);
        if (!island) setMenuOpen(false);
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Το τελικό φάρδος του island = το φυσικό φάρδος του περιεχομένου του
  useLayoutEffect(() => {
    const root = rootRef.current;
    const island = islandRef.current;
    if (!root || !island) return;
    const measure = () => {
      root.style.setProperty("--nav-island-w", `${island.offsetWidth}px`);
      // Φάρδος παραθύρου χωρίς το scrollbar, για να μένει η φαρδιά μπάρα κεντραρισμένη
      root.style.setProperty("--nav-vw", `${document.documentElement.clientWidth}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(island);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [lang]);

  // Ενεργό section.
  // Οι θέσεις των sections μετριούνται ΜΟΝΟ όταν αλλάζει το μέγεθος της σελίδας (resize, φόρτωση
  // εικόνων κ.λπ.)· στο scroll γίνεται μόνο σύγκριση με το scrollY, χωρίς μετρήσεις layout.
  useEffect(() => {
    let sections: SectionPosition[] = [];
    let pageHeight = 0;

    const measure = () => {
      sections = islandItems
        .map((item): SectionPosition | null => {
          // Links σε άλλη σελίδα (π.χ. "/projects") δεν είναι sections αυτής της σελίδας
          if (!item.href.startsWith("#")) return null;
          const el = document.querySelector(item.href);
          if (!el) return null;
          return { id: item.id, top: el.getBoundingClientRect().top + window.scrollY };
        })
        .filter((section): section is SectionPosition => section !== null)
        .sort((a, b) => a.top - b.top);
      pageHeight = document.documentElement.scrollHeight;
    };

    // Τρέχει σε κάθε scroll — είναι φθηνό, αφού δεν διαβάζει layout
    const update = () => {
      const firstSection = sections[0];
      const lastSection = sections[sections.length - 1];
      if (!firstSection || !lastSection) return;

      if (window.innerHeight + window.scrollY >= pageHeight - 20) {
        setActiveId(lastSection.id);
        return;
      }

      const scrollPos = window.scrollY + 180;
      let currentId = firstSection.id;
      for (const section of sections) {
        if (section.top <= scrollPos) currentId = section.id;
      }
      setActiveId(currentId);
    };

    const onResize = () => {
      measure();
      update();
    };

    measure();
    update();
    const observer = new ResizeObserver(onResize);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [islandItems]);

  const closeMenu = () => setMenuOpen(false);

  const handleSelectItem = (id: string) => {
    setActiveId(id);
    closeMenu();
  };

  const drawerItems = isIsland ? islandItems : TOP_NAV_ITEMS;

  return (
    <div ref={rootRef} className={`ea-nav ${isIsland ? "is-island" : ""}`}>
      <header className="ea-nav-shell">
        {/* 1. ΦΑΡΔΙΑ ΜΠΑΡΑ (σβήνει στο πρώτο μισό της μετάβασης) */}
        <div className="ea-nav-layer ea-nav-layer--top" inert={isIsland}>
          <div className="ea-top-header-inner ea-nav-top-inner">
            <a href={`/#${SECTION_IDS.top}`} className="ea-top-brand">
              <EuroaviaLogo width={64} height={44} fill="#FFFFFF" />
              <div className="ea-top-brand-text">
                <span className="ea-top-brand-title">{navbarText.brandTitle}</span>
                <span className="ea-top-brand-sub">{navbarText.brandSubtitle}</span>
              </div>
            </a>

            <nav className="ea-top-nav" aria-label={navbarText.primaryNavLabel}>
              {TOP_NAV_ITEMS.map((item) => (
                <a key={item.id} href={item.href} className="ea-top-link">
                  {item.label[lang] ?? item.label.en}
                </a>
              ))}

              {onToggleLang && (
                <button
                  type="button"
                  onClick={onToggleLang}
                  className="ea-top-lang-btn"
                  aria-label={navbarText.switchLanguage}
                >
                  {lang === "en" ? "GR" : "EN"}
                </button>
              )}
            </nav>

            <button
              type="button"
              className="ea-top-mobile-btn"
              onPointerDown={() => void loadGlass()}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={navbarText.toggleMenu}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* 2. DYNAMIC ISLAND (εμφανίζεται στο δεύτερο μισό της μετάβασης) */}
        <div ref={islandRef} className="ea-nav-layer ea-nav-layer--island" inert={!isIsland}>
          <nav className="ea-island-nav" aria-label={navbarText.islandNavLabel}>
            <a
              href={`/#${SECTION_IDS.top}`}
              className="ea-island-brand"
              onClick={() => handleSelectItem(SECTION_IDS.top)}
            >
              <EuroaviaLogo width={49} height={34} fill="#FFFFFF" />
              <span>{navbarText.islandBrand}</span>
            </a>

            <div className="ea-island-ios-group">
              {islandItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => handleSelectItem(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={`ea-ios-island-btn ${isActive ? "is-active" : ""}`}
                  >
                    <Icon className="ea-ios-island-icon" strokeWidth={isActive ? 2.25 : 1.8} />
                    <span className="ea-ios-island-label">{item.label[lang] ?? item.label.en}</span>
                  </a>
                );
              })}
            </div>

            <div className="ea-island-actions">
              {onToggleLang && (
                <button type="button" onClick={onToggleLang} className="ea-island-lang-btn">
                  {lang === "en" ? "GR" : "EN"}
                </button>
              )}

              <button
                type="button"
                className="ea-island-menu-btn"
                onPointerDown={() => void loadGlass()}
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={navbarText.toggleNavigationMenu}
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* MOBILE DROPDOWN — liquid glass σε όλες τις καταστάσεις */}
      {menuOpen && (
        <div className="ea-mobile-drawer-wrap ea-nav-drawer">
          <Suspense fallback={null}>
            <Glass className="ea-mobile-drawer-glass">
              <nav className="ea-mobile-drawer" aria-label={navbarText.mobileNavLabel}>
                {drawerItems.map((item) => {
                  const isActive = activeId === item.id;
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`ea-mobile-drawer-link ${isActive ? "is-active" : ""}`}
                      onClick={() => handleSelectItem(item.id)}
                    >
                      {item.label[lang] ?? item.label.en}
                    </a>
                  );
                })}
              </nav>
            </Glass>
          </Suspense>
        </div>
      )}
    </div>
  );
}
