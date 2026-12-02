import { Mail, MapPin, Phone } from "lucide-react";

import { brand, contact, footerText, SECTION_IDS, socials } from "@/data/siteData";

/** Footer με στοιχεία επικοινωνίας και social. Είναι και ο στόχος του "Επικοινωνία". */
export function Footer() {
  return (
    <footer id={SECTION_IDS.contact} className="border-t border-border bg-void/80 px-5 py-16 backdrop-blur">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
        <div>
          <img src={brand.logo} alt={brand.logoAlt} className="h-20 w-20 mix-blend-screen" />
          <p className="mt-4 font-display text-2xl font-extrabold">
            {footerText.sloganLine1}
            <br />
            <span className="text-gradient">{footerText.sloganLine2}</span>
          </p>
        </div>

        <div className="space-y-3 text-muted-foreground">
          <p className="label-mono text-accent">{footerText.officeLabel}</p>
          <p className="flex gap-2">
            <MapPin className="h-5 w-5 text-primary" /> {contact.address}
          </p>
          <p className="flex gap-2">
            <Phone className="h-5 w-5 text-primary" /> {contact.phone}
          </p>
          <a href={`mailto:${contact.email}`} className="flex gap-2 hover:text-foreground">
            <Mail className="h-5 w-5 text-primary" /> {contact.email}
          </a>
        </div>

        <div className="space-y-3 text-muted-foreground">
          <p className="label-mono text-accent">{footerText.socialLabel}</p>
          {socials.map(({ label, href, icon: Icon }) => (
            <a key={href} href={href} target="_blank" rel="noreferrer" className="flex gap-2 hover:text-foreground">
              <Icon className="h-5 w-5 text-primary" /> {label}
            </a>
          ))}
        </div>
      </div>

      <p className="label-mono mx-auto mt-12 max-w-6xl text-muted-foreground">
        © {new Date().getFullYear()} {footerText.copyright}
      </p>
    </footer>
  );
}
