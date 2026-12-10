import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

import { EuroaviaLogo } from "@/components/common/EuroaviaLogo/EuroaviaLogo";
import { Glass } from "@/components/common/Glass/Glass";
import { NAV_ITEMS, navbarText, SECTION_IDS, type Lang } from "@/data/siteData";

// Στυλ: Navbar.css (φορτώνεται από styles/global.css)

type NavbarProps = {
  lang?: Lang;
  onToggleLang?: () => void;
};

type SectionPosition = { id: string; top: number };

export function Navbar({ lang = "en", onToggleLang }: NavbarProps) {
  const [isIsland, setIsIsland] = useState(false);
  const [activeId, setActiveId] = useState<string>(SECTION_IDS.top);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 90;
      setIsIsland(scrolled);
      if (!scrolled) {
        setMenuOpen(false);
      }

      const scrollPos = window.scrollY + 180;
      const isAtBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20;

      // Ταξινόμηση των υπαρκτών sections με βάση την πραγματική τους θέση στη σελίδα
      const sections = NAV_ITEMS.map((item): SectionPosition | null => {
        // Links σε άλλη σελίδα (π.χ. "/projects") δεν είναι sections αυτής της σελίδας
        if (!item.href.startsWith("#")) return null;
        const el = document.querySelector(item.href);
        if (!el) return null;
        return {
          id: item.id,
          top: el.getBoundingClientRect().top + window.scrollY,
        };
      })
        .filter((section): section is SectionPosition => section !== null)
        .sort((a, b) => a.top - b.top);

      const firstSection = sections[0];
      const lastSection = sections[sections.length - 1];
      if (!firstSection || !lastSection) return;

      if (isAtBottom) {
        setActiveId(lastSection.id);
        return;
      }

      let currentId = firstSection.id;
      for (const section of sections) {
        if (section.top <= scrollPos) {
          currentId = section.id;
        }
      }
      setActiveId(currentId);
    };

    // Το scroll μπορεί να πυροδοτηθεί δεκάδες φορές ανά frame· οι μετρήσεις θέσης
    // (getBoundingClientRect) γίνονται το πολύ μία φορά ανά frame.
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        handleScroll();
      });
    };

    handleScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleSelectItem = (id: string) => {
    setActiveId(id);
    closeMenu();
  };

  const mobileNav = (
    <nav id="ea-mobile-drawer" className="ea-mobile-drawer" aria-label={navbarText.mobileNavLabel}>
      {NAV_ITEMS.map((item) => {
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
  );

  return (
    <>
      {/* 1. ΑΡΧΙΚΟ TOP HEADER */}
      <header
        className={`ea-top-header ${isIsland ? "is-hidden" : ""}`}
        // inert: όσο είναι κρυμμένο, δεν παίρνει focus με Tab ούτε διαβάζεται από screen readers
        inert={isIsland}
      >
        <div className="ea-top-header-inner">
          <a href={`#${SECTION_IDS.top}`} className="ea-top-brand">
            <EuroaviaLogo width={64} height={44} fill="#FFFFFF" />
            <div className="ea-top-brand-text">
              <span className="ea-top-brand-title">{navbarText.brandTitle}</span>
              <span className="ea-top-brand-sub">{navbarText.brandSubtitle}</span>
            </div>
          </a>

          <nav className="ea-top-nav" aria-label={navbarText.primaryNavLabel}>
            {NAV_ITEMS.map((item) => (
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
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={navbarText.toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="ea-mobile-drawer"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* 2. DYNAMIC ISLAND ΜΕ ΚΟΥΜΠΙΑ ΤΥΠΟΥ iOS APP */}
      <div className={`ea-island-wrap ${isIsland ? "is-visible" : ""}`} inert={!isIsland}>
        <Glass className="ea-island-glass">
          <nav className="ea-island-nav" aria-label={navbarText.islandNavLabel}>
            <a
              href={`#${SECTION_IDS.top}`}
              className="ea-island-brand"
              onClick={() => handleSelectItem(SECTION_IDS.top)}
            >
              <EuroaviaLogo width={49} height={34} fill="#FFFFFF" />
              <span>{navbarText.islandBrand}</span>
            </a>

            <div className="ea-island-ios-group">
              {NAV_ITEMS.map((item) => {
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
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={navbarText.toggleNavigationMenu}
                aria-expanded={menuOpen}
                aria-controls="ea-mobile-drawer"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </nav>
        </Glass>
      </div>

      {/* MOBILE / COMPACT DROPDOWN
          - όσο φαίνεται το top header: ίδιο μπλε με το header + θόλωμα
          - όταν φαίνεται το island: liquid glass */}
      {menuOpen && (
        <div className="ea-mobile-drawer-wrap">
          {isIsland ? (
            <Glass className="ea-mobile-drawer-glass">{mobileNav}</Glass>
          ) : (
            <div className="ea-mobile-drawer-glass ea-mobile-drawer-glass--header">{mobileNav}</div>
          )}
        </div>
      )}
    </>
  );
}
