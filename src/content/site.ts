/** All copy, links and projects. Section ids double as anchors. */

export const site = {
  name: "NALT Studio",
  url: "https://nalt.studio",
  email: "hello@nalt.studio",
  place: "Prishtina, Kosovo",
  copyright: "© 2026 NALT Studio",
} as const;

export const navigation = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
] as const;

export const opening = {
  title: "We build websites, online stores and custom software.",
  line: "A small studio in Prishtina, working with businesses in Kosovo and abroad.",
  action: "Start a project",
} as const;

export const about = {
  title: "About",
  paragraphs: [
    "NALT is a small software studio in Prishtina, led by Anis Rashiti.",
    "You talk directly to the people who build your project, from the first conversation to launch.",
  ],
} as const;

export const services = {
  title: "What we do",
  items: [
    { name: "Websites", line: "A site that explains what you do and makes it easy to get in touch." },
    { name: "Online stores", line: "Sell your products online, from browsing to payment." },
    { name: "Custom software", line: "Tools built around how your company already works." },
  ],
} as const;

export type Project = {
  name: string;
  label: "Online store" | "Website" | "Custom software";
};

export const work: { title: string; projects: Project[] } = {
  title: "Work",
  projects: [
    { name: "Onyx Silver", label: "Online store" },
    { name: "Villa Ada", label: "Website" },
    { name: "Avea Lighting", label: "Website" },
    { name: "Mind Nexus Portal", label: "Custom software" },
    { name: "Onyx Wholesale", label: "Website" },
  ],
};

export const contact = {
  title: "Have a project in mind?",
} as const;
