/** All copy, links and projects. Section ids double as anchors. */

export const site = {
  name: "NALT Studio",
  url: "https://nalt.studio",
  email: "hello@nalt.studio",
  place: "Prishtina, Kosovo",
  city: "Prishtina",
  country: "XK",
  founder: "Anis Rashiti",
  copyright: "© NALT Studio",
} as const;

/** What search engines and shared links show. */
export const search = {
  title: "Websites, online stores and software in Prishtina",
  description:
    "NALT Studio builds websites, online stores and custom software in Prishtina, Kosovo. You know the price and the timing before we start.",
} as const;

export const navigation = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
] as const;

export const opening = {
  title: "There are enough average websites.",
  line: "We make the other kind, in Prishtina. Websites, online stores and custom software.",
  action: "Start a project",
} as const;

export const about = {
  title: "Who we are",
  statement: "Average happens when nobody asks questions.",
  answer: "We ask a lot of them before we build anything.",
  promise: {
    lead: "Before we start, you know",
    points: ["What we will build", "What it costs", "How long it takes"],
  },
} as const;

export const services = {
  title: "What we build",
  items: [
    { id: "websites", name: "Websites", line: "In a few seconds, people should know what you do and how to reach you.", kinds: "Company sites, landing pages and catalogues" },
    { id: "online-stores", name: "Online stores", line: "Buying should be easy. Customers browse, order and pay at any hour.", kinds: "Product pages, checkout, stock and orders" },
    { id: "custom-software", name: "Custom software", line: "Software should fit your company, not the other way around. When nothing ready-made fits, we build it.", kinds: "Client portals, booking systems and internal tools" },
  ],
} as const;

export type Project = {
  name: string;
  label: "Online store" | "Website" | "Custom software";
  /** 880 by 880 pixels: a close-up of the live site that fills the square. */
  picture: string;
  /** The live site. Without it, the row shows its picture but is not a link. */
  link?: string;
};

export const work: { title: string; view: string; newTab: string; projects: Project[] } = {
  title: "Selected work",
  view: "View",
  newTab: "opens in a new tab",
  projects: [
    { name: "Onyx Silver", label: "Online store", picture: "/work/onyx-silver-detail.webp" },
    { name: "Avea Lighting", label: "Website", picture: "/work/avea-lighting-detail.webp", link: "https://avea-kappa.vercel.app" },
    { name: "Trapstarzz", label: "Website", picture: "/work/trapstarzz-detail.webp" },
    { name: "Villa Ada", label: "Website", picture: "/work/villa-ada-detail.webp", link: "https://www.villaada.info" },
    { name: "Punopak", label: "Custom software", picture: "/work/punopak-detail.webp", link: "https://punopak.vercel.app" },
  ],
};

export const howItWorks = {
  title: "How it works",
  steps: [
    { name: "You write to us", line: "Say what you need in your own words. A few sentences are enough." },
    { name: "We agree on a plan", line: "We send you the plan, the price and the timing. Nothing starts until you say yes." },
    { name: "You see it take shape", line: "We show you working versions along the way, while changes are still easy." },
    { name: "It goes live", line: "We put it online and show you how to use it. It's yours." },
  ],
} as const;

export const contact = {
  question: "Have a project in mind?",
  invitation: "Write to",
  copy: { idle: "Copy email", done: "Copied", failed: "Could not copy" },
  note: "In 1947, engineers at Harvard found a moth inside their computer. They taped it into the logbook and wrote: “First actual case of bug being found.”",
  /** The word of the note that the moth lands on. It has to stay in the first line on every screen. */
  foothold: "Harvard",
} as const;

export const notFound = {
  title: "This page does not exist.",
  action: "Back to the homepage",
} as const;

export const privacy = {
  title: "Privacy",
  updated: "Last updated 23 December 2026",
  sections: [
    {
      title: "Visiting this site",
      paragraphs: [
        "This site has no cookies, no analytics, no advertising and no forms. Nothing is stored in your browser to recognise you later.",
        "To send you the page, the server that delivers it receives your IP address and basic details about your browser, as with any website. The fonts and the 3D model come from this site too, so no other company is contacted when you visit.",
      ],
    },
    {
      title: "Writing to us",
      paragraphs: [
        "If you email us, we receive your address and whatever you write. We use them to reply to you and to talk about your project. You can ask us to delete your messages by writing to the same address.",
      ],
    },
  ],
  credits: {
    title: "Credits",
    before: "The moth is based on ",
    model: {
      label: "Animated Peacock Moth",
      href: "https://sketchfab.com/3d-models/animated-peacock-moth-1c3db0798f1c46be9764e99631cbb0a7",
    },
    middle: " by ",
    author: { label: "Osian3D", href: "https://sketchfab.com/OsianOHM" },
    licenceBefore: ", used under ",
    licence: { label: "Creative Commons Attribution 4.0", href: "https://creativecommons.org/licenses/by/4.0/" },
    after: ". Modified: simplified, recoloured, and drawn in text characters.",
  },
} as const;
