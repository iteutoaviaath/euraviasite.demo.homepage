import { Mail, MapPin, PlaneTakeoff } from "lucide-react";

import { EuroaviaLogo } from "@/components/common/EuroaviaLogo/EuroaviaLogo";
import { footerData, SECTION_IDS, type FooterLink, type Lang } from "@/data/siteData";

// Στυλ: Footer.css (φορτώνεται από styles/global.css)

type FooterProps = {
  lang?: Lang;
};

function FooterLinkItem({ link, lang }: { link: FooterLink; lang: Lang }) {
  return (
    <li>
      {link.external ? (
        <a href={link.href} target="_blank" rel="noreferrer">
          {link.label[lang]}
        </a>
      ) : (
        <a href={link.href}>{link.label[lang]}</a>
      )}
    </li>
  );
}

export function Footer({ lang = "en" }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const { navigation, sponsorCta, organization, contact, community, socials, legal } = footerData;

  return (
    <footer id={SECTION_IDS.contact} data-theme="light" className="ea-footer text-white">
      <div className="ea-footer-inner">
        {/* ΟΡΙΖΟΝΤΙΑ ΣΕΙΡΑ ΣΤΗΛΩΝ: Brand | Col 1 | Col 2 | Col 3 (Stacked) | Socials */}
        <div className="ea-footer-row">
          {/* 1. LEFT BRAND BLOCK */}
          <div className="ea-footer-brand">
            <a
              href={`#${SECTION_IDS.top}`}
              aria-label={footerData.logoLabel}
              className="ea-footer-logo-link"
            >
              <EuroaviaLogo width="135px" height="80px" fill="#FFFFFF" />
            </a>
            <span className="ea-footer-brand-title">{footerData.brandTitle}</span>
            <p className="ea-footer-brand-sub">{footerData.brandSubtitle}</p>

            {/* "Γίνε χορηγός": διακριτικό κουμπί → φόρμα της σελίδας /sponsors */}
            <a href={sponsorCta.href} className="ea-footer-cta-btn">
              <PlaneTakeoff className="w-3.5 h-3.5" aria-hidden />
              {sponsorCta.label[lang]}
            </a>
          </div>

          {/* 2. COLUMN 1: NAVIGATION */}
          <div className="ea-footer-col">
            <h2 className="ea-footer-heading">{navigation.title[lang]}</h2>
            <ul className="ea-footer-list">
              {navigation.links.map((link) => (
                <FooterLinkItem key={link.href} link={link} lang={lang} />
              ))}
            </ul>
          </div>

          {/* 3. COLUMN 2: ORGANIZATION */}
          <div className="ea-footer-col">
            <h2 className="ea-footer-heading">{organization.title[lang]}</h2>
            <ul className="ea-footer-list">
              {organization.links.map((link) => (
                <FooterLinkItem key={link.href} link={link} lang={lang} />
              ))}
            </ul>
          </div>

          {/* 4. COLUMN 3: LOCATION & CONTACT (πάνω) + QUICK LINKS (κάτω, όπως OUR NETWORK + NEWS) */}
          <div className="ea-footer-col ea-footer-col-stack">
            <div>
              <h2 className="ea-footer-heading">{contact.title[lang]}</h2>
              <ul className="ea-footer-list">
                <li>
                  <MapPin className="w-4 h-4 shrink-0 text-white" />
                  <a href={contact.mapsUrl} target="_blank" rel="noreferrer">
                    {contact.location}
                  </a>
                </li>
                <li>
                  <Mail className="w-4 h-4 shrink-0 text-white" />
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
              </ul>
            </div>

            <div className="ea-footer-substack">
              <h2 className="ea-footer-heading">{community.title[lang]}</h2>
              <ul className="ea-footer-list">
                {community.links.map((link) => (
                  <FooterLinkItem key={link.href} link={link} lang={lang} />
                ))}
              </ul>
            </div>
          </div>

          {/* 5. RIGHT: VERTICAL SOCIAL ICONS */}
          <div className="ea-footer-socials">
            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="ea-social-circle"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="ea-footer-bottom-wrap">
        <div className="ea-footer-bottom">
          <span className="ea-footer-copy">
            {footerData.copyrightName} © {currentYear} {footerData.copyrightText}
          </span>

          <div className="ea-footer-badge">
            <span>{footerData.badge}</span>
          </div>

          <div className="ea-footer-legal">
            {legal.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label[lang]}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
