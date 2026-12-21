import { Instagram, Facebook, Twitter, Linkedin, Github } from "lucide-react";

export const SITE_NAME = "Your Brand";

// "dark" | "light" | "both" (enables interactive theme toggle in Header)
export const THEME_MODE = "both";

// Toggle or reorder sections rendered on the landing page
export const ENABLED_SECTIONS = [
  "about",
  "features",
  "portfolio",
  "pricing",
  "testimonials",
  "partners",
  "faq",
  "cta",
  "contact",
];

export const ICON_MAP = {
  Instagram,
  Facebook,
  Twitter,
  LinkedIn: Linkedin,
  GitHub: Github,
};

const ALL_NAV_LINKS = [
  { id: "about", translationKey: "nav.about" },
  { id: "features", translationKey: "nav.features" },
  { id: "portfolio", translationKey: "nav.portfolio" },
  { id: "pricing", translationKey: "nav.pricing" },
  { id: "testimonials", translationKey: "nav.testimonials" },
  { id: "faq", translationKey: "nav.faq" },
  { id: "contact", translationKey: "nav.contact" },
];

export const NAV_LINKS = ALL_NAV_LINKS.filter((link) =>
  ENABLED_SECTIONS.includes(link.id)
);

export const SOCIAL_LINKS = [
  { name: "Instagram", url: "https://instagram.com" },
  { name: "Facebook", url: "https://facebook.com" },
  { name: "Twitter", url: "https://x.com" },
  { name: "LinkedIn", url: "https://linkedin.com" },
  { name: "GitHub", url: "https://github.com" },
];
