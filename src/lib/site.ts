/**
 * All homepage copy and links live here. Copy is verbatim from Figma.
 */

export const site = {
  name: "NALT Studio",
  url: "https://nalt.studio",
  email: "hello@nalt.studio",
  mailto: "mailto:hello@nalt.studio",
  location: "Prishtina, Kosovo",
  availability: "Available for new projects",
  tagline: ["Websites, online stores and custom", "software from Prishtina."],
  copyright: "© 2026 NALT Studio",
} as const;

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Contact", href: "#contact" },
] as const;

// TODO: replace with the real profile URLs before launch.
export const socialLinks = [
  { label: "Instagram", href: "#" },
  { label: "LinkedIn", href: "#" },
] as const;

export const services = [
  {
    id: "websites",
    title: "Websites",
    description: "Fast, clear websites that turn visitors into enquiries.",
    tags: ["Company sites", "Landing pages", "Portfolios"],
  },
  {
    id: "online-stores",
    title: "Online stores",
    description: "Sell your products online, from browsing to payment.",
    tags: ["Fashion", "Jewellery", "Food ordering"],
  },
  {
    id: "custom-software",
    title: "Custom software",
    description: "Tools built around how your business actually works.",
    tags: ["Booking", "Dashboards", "Internal tools"],
  },
] as const;

/** "Online stores" is the active row by default. */
export const defaultServiceIndex = 1;

export const founder = {
  name: "Anis Rashiti",
  title: "Founder, NALT Studio",
  photo: "/founder.png",
} as const;
