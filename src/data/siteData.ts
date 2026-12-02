/**
 * Κοινά δεδομένα για όλο το site: IDs ενοτήτων, μενού, στοιχεία επικοινωνίας, footer.
 * Αλλάζεις κείμενο εδώ — όχι μέσα στα components.
 */
import {
  Award,
  Home,
  Info,
  Instagram,
  Linkedin,
  Mail,
  Newspaper,
  Rocket,
  Users,
  type LucideIcon,
} from "lucide-react";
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

export type NavItem = {
  id: string;
  label: Record<Lang, string>;
  href: string;
  icon: LucideIcon;
};

/** Τα links του Navbar, με τη σειρά που εμφανίζονται. Το id είναι το id της ενότητας στη σελίδα. */
export const NAV_ITEMS: NavItem[] = [
  { id: SECTION_IDS.top, label: { en: "HOME", gr: "ΑΡΧΙΚΗ" }, href: `#${SECTION_IDS.top}`, icon: Home },
  { id: SECTION_IDS.news, label: { en: "NEWS", gr: "ΝΕΑ" }, href: `#${SECTION_IDS.news}`, icon: Newspaper },
  { id: SECTION_IDS.about, label: { en: "ABOUT US", gr: "ΣΧΕΤΙΚΑ" }, href: `#${SECTION_IDS.about}`, icon: Info },
  { id: SECTION_IDS.sponsors, label: { en: "SPONSORS", gr: "ΧΟΡΗΓΟΙ" }, href: `#${SECTION_IDS.sponsors}`, icon: Award },
  { id: SECTION_IDS.projects, label: { en: "PROJECTS", gr: "ΕΡΓΑ" }, href: `#${SECTION_IDS.projects}`, icon: Rocket },
  { id: SECTION_IDS.crew, label: { en: "CREW", gr: "ΟΜΑΔΑ" }, href: `#${SECTION_IDS.crew}`, icon: Users },
  { id: SECTION_IDS.contact, label: { en: "CONTACT", gr: "ΕΠΙΚΟΙΝΩΝΙΑ" }, href: `#${SECTION_IDS.contact}`, icon: Mail },
];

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

export const contact = {
  address: "Ηρώων Πολυτεχνείου 9, Ζωγράφου",
  phone: "+30 694 835 8052",
  email: "marketing.athens@euroavia.eu",
};

export const socials: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "@euroavia_athens", href: "https://instagram.com/euroavia_athens", icon: Instagram },
  { label: "EUROAVIA Athens", href: "https://www.linkedin.com/company/euroavia-athens", icon: Linkedin },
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