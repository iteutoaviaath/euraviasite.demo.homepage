/**
 * Κοινά δεδομένα για όλο το site: IDs ενοτήτων, μενού, στοιχεία επικοινωνίας, footer.
 * Αλλάζεις κείμενο εδώ — όχι μέσα στα components.
 */
import type { ComponentType } from "react";
import {
  Award,
  Home,
  Info,
  Instagram,
  Linkedin,
  Mail,
  Newspaper,
  Rocket,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { FaTiktok } from "react-icons/fa6";

import logo from "@/assets/img/logo_white.jpg";

/** Τα id των ενοτήτων της αρχικής. Χρησιμοποιούνται στα sections ΚΑΙ στα links του μενού. */
export const SECTION_IDS = {
  top: "top",
  projects: "projects",
  about: "about",
  quad: "quad",
  hermes: "hermes",
  history: "history",
  news: "news",
  sponsors: "sponsors",
  crew: "crew",
  contact: "contact",
} as const;

export const siteMeta = {
  title: "EUROAVIA Athens",
  description: "EUROAVIA Athens — φοιτητική ομάδα αεροδιαστημικής του ΕΜΠ.",
};

export const brand = {
  logo,
  logoAlt: "EUROAVIA Athens",
};

/* ---------- Navbar ---------- */

/** Γλώσσες που υποστηρίζει το μενού. */
export type Lang = "en" | "gr";

/** Εικονίδιο του μενού: δέχεται είτε icon του lucide-react είτε του react-icons. */
export type NavIcon = ComponentType<{ className?: string; strokeWidth?: number }>;

export type NavItem = {
  id: string;
  label: Record<Lang, string>;
  href: string;
  icon: NavIcon;
};

/** Τα links του Navbar, με τη σειρά που εμφανίζονται. Το id είναι το id της ενότητας στη σελίδα. */
export const NAV_ITEMS: NavItem[] = [
  {
    id: SECTION_IDS.top,
    label: { en: "HOME", gr: "ΑΡΧΙΚΗ" },
    href: `#${SECTION_IDS.top}`,
    icon: Home,
  },
  {
    id: SECTION_IDS.about,
    label: { en: "ABOUT", gr: "ΣΧΕΤΙΚΑ" },
    href: `#${SECTION_IDS.about}`,
    icon: Info,
  },
  {
    id: SECTION_IDS.projects,
    label: { en: "PROJECTS", gr: "ΕΡΓΑ" },
    href: "/projects",
    icon: Rocket,
  },
  {
    id: SECTION_IDS.news,
    label: { en: "NEWS", gr: "ΝΕΑ" },
    href: `#${SECTION_IDS.news}`,
    icon: Newspaper,
  },
  {
    id: SECTION_IDS.sponsors,
    label: { en: "SPONSORS", gr: "ΧΟΡΗΓΟΙ" },
    // Οδηγεί στη σελίδα /sponsors (όχι στο section χορηγών της αρχικής)
    href: "/sponsors",
    icon: Award,
  },
  {
    id: SECTION_IDS.contact,
    label: { en: "CONTACT", gr: "ΕΠΙΚΟΙΝΩΝΙΑ" },
    href: `#${SECTION_IDS.contact}`,
    icon: Mail,
  },
];

/**
 * Τα links του σταθερού top header — ίδια σε ΟΛΕΣ τις σελίδες.
 * Είναι τα NAV_ITEMS, αλλά τα "#section" γίνονται "/#section",
 * ώστε από οποιαδήποτε σελίδα να πηγαίνουν στο αντίστοιχο section της αρχικής.
 */
export const TOP_NAV_ITEMS: NavItem[] = NAV_ITEMS.map((item) => ({
  ...item,
  href: item.href.startsWith("#") ? `/${item.href}` : item.href,
}));

export const navbarText = {
  brandTitle: "EUROAVIA ATHENS",
  brandSubtitle: "THE EUROPEAN ASSOCIATION OF AEROSPACE STUDENTS",
  islandBrand: "ATHENS",
  primaryNavLabel: "Primary Navigation",
  islandNavLabel: "Dynamic Island Navigation",
  mobileNavLabel: "Mobile Navigation",
  toggleMenu: "Toggle menu",
  toggleNavigationMenu: "Toggle navigation menu",
  switchLanguage: "Switch language",
};

/* ---------- Footer ---------- */

export type FooterLink = {
  label: Record<Lang, string>;
  href: string;
  /** true → ανοίγει σε νέα καρτέλα (εξωτερικό site). */
  external?: boolean;
};

/** Εικονίδιο social: δέχεται είτε icon του lucide-react είτε του react-icons. */
type SocialIcon = ComponentType<{ className?: string }>;

export const footerData = {
  brandTitle: "EUROAVIA ATHENS",
  brandSubtitle: "THE EUROPEAN ASSOCIATION OF AEROSPACE STUDENTS",
  logoLabel: "EUROAVIA Athens",

  navigation: {
    title: { en: "NAVIGATION", gr: "ΠΛΟΗΓΗΣΗ" },
    links: [
      { label: { en: "Home", gr: "Αρχική" }, href: `/#${SECTION_IDS.top}` },
      { label: { en: "About", gr: "Σχετικά" }, href: `/#${SECTION_IDS.about}` },
      { label: { en: "Projects", gr: "Έργα" }, href: "/projects" },
      { label: { en: "News", gr: "Νέα" }, href: `/#${SECTION_IDS.news}` },
      { label: { en: "Sponsors", gr: "Χορηγοί" }, href: "/sponsors" },
    ] satisfies FooterLink[],
  },

  /** Μικρό κουμπί "Γίνε χορηγός" κάτω από το logo → φόρμα της σελίδας /sponsors. */
  sponsorCta: {
    label: { en: "Become a Sponsor", gr: "Γίνε χορηγός" },
    href: "/sponsors#become-a-sponsor",
  },

  organization: {
    title: { en: "ORGANIZATION", gr: "ΟΡΓΑΝΙΣΜΟΣ" },
    links: [
      { label: { en: "By-Laws", gr: "Καταστατικό" }, href: "#bylaws" },
      { label: { en: "Become a Member", gr: "Γίνε Μέλος" }, href: "#join" },
      {
        label: { en: "EUROAVIA International", gr: "EUROAVIA International" },
        href: "https://euroavia.eu",
        external: true,
      },
      { label: { en: "Achievements", gr: "Διακρίσεις" }, href: "#achievements" },
    ] satisfies FooterLink[],
  },

  contact: {
    title: { en: "LOCATION & CONTACT", gr: "ΤΟΠΟΘΕΣΙΑ & ΕΠΙΚΟΙΝΩΝΙΑ" },
    location: "Athens, Greece",
    /** Πού οδηγεί το κλικ στην τοποθεσία: κτίριο ΑΝΥΜ, Πολυτεχνειούπολη Ζωγράφου (Google Maps). */
    mapsUrl:
      "https://www.google.com/maps/place/Aerodynamics,+Naval+Architecture+%26+Hydrodynamic+Engines+Building+(ANYM)/@37.9783137,23.7832479,17z/data=!3m1!4b1!4m6!3m5!1s0x14a197626e253fd9:0x9ddbd27acc72f271!8m2!3d37.9783137!4d23.7858228!16s%2Fg%2F11rv5j8rq1",
    email: "info@euroavia-athens.gr",
  },

  community: {
    title: { en: "COMMUNITY", gr: "ΚΟΙΝΟΤΗΤΑ" },
    links: [
      { label: { en: "Merch Store", gr: "Κατάστημα" }, href: "#shop" },
      { label: { en: "Contact Us", gr: "Επικοινωνία" }, href: `#${SECTION_IDS.contact}` },
    ] satisfies FooterLink[],
  },

  socials: [
    { label: "LinkedIn", href: "https://gr.linkedin.com/company/euroavia-athens", icon: Linkedin },
    { label: "Instagram", href: "https://www.instagram.com/euroavia_athens/", icon: Instagram },
    { label: "YouTube", href: "https://www.youtube.com/c/euroaviaathens", icon: Youtube },
    { label: "TikTok", href: "https://www.tiktok.com/@euroavia_athens", icon: FaTiktok },
  ] satisfies { label: string; href: string; icon: SocialIcon }[],

  copyrightName: "EUROAVIA ATHENS",
  copyrightText: "All Rights Reserved",
  badge: "euroavia-athens.gr",

  legal: [
    { label: { en: "By-Laws", gr: "Καταστατικό" }, href: "#bylaws" },
    { label: { en: "Privacy Policy", gr: "Πολιτική Απορρήτου" }, href: "#privacy" },
  ] satisfies FooterLink[],
};

export const contact = {
  address: "Ηρώων Πολυτεχνείου 9, Ζωγράφου",
  phone: "+30 694 835 8052",
  email: "marketing.athens@euroavia.eu",
};

export const socials: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "@euroavia_athens", href: "https://instagram.com/euroavia_athens", icon: Instagram },
  {
    label: "EUROAVIA Athens",
    href: "https://www.linkedin.com/company/euroavia-athens",
    icon: Linkedin,
  },
];

export const footerText = {
  sloganLine1: "Let's put it",
  sloganLine2: "in the air.",
  officeLabel: "Γραφείο",
  socialLabel: "Social",
  copyright: "EUROAVIA Athens · NTUA",
};

export const notFoundText = {
  code: "404",
  title: "Page not found",
  text: "The page you're looking for doesn't exist or has been moved.",
  homeLabel: "Go home",
};

export const errorText = {
  title: "This page didn't load",
  text: "Something went wrong on our end. You can try refreshing or head back home.",
  retryLabel: "Try again",
  homeLabel: "Go home",
};
