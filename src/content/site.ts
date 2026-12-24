/** All copy, links and projects. Section ids double as anchors. */

export const site = {
  name: "NALT Studio",
  url: "https://nalt.studio",
  email: "hello@nalt.studio",
  place: "Prishtina, Kosovo",
  city: "Prishtina",
  country: "XK",
  founder: "Anis Rashiti",
  copyright: "© 2026 NALT Studio",
} as const;

export const navigation = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "services", label: "Services" },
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
    { id: "websites", name: "Websites", line: "A site that explains what you do and makes it easy to get in touch.", kinds: ["Company sites", "Landing pages", "Catalogues"] },
    { id: "online-stores", name: "Online stores", line: "Sell your products online, from browsing to payment.", kinds: ["Product pages", "Checkout", "Stock and orders"] },
    { id: "custom-software", name: "Custom software", line: "Tools built around how your company already works.", kinds: ["Client portals", "Booking systems", "Internal tools"] },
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

export const howItWorks = {
  title: "How it works",
  steps: [
    { name: "You write to us", line: "Say what you need in your own words. A few sentences are enough." },
    { name: "We agree on a plan", line: "You know what we will build, what it costs and how long it takes before we start." },
    { name: "You see it take shape", line: "We show you working versions along the way, so you can still change things." },
    { name: "It goes live", line: "We put it online and show you how to use it." },
  ],
} as const;

export const contact = {
  question: "Have a project in mind?",
  invitation: "Write to",
  copy: { idle: "Copy email", done: "Copied", failed: "Could not copy" },
  note: "In 1947, engineers found a bug in their computer. It was a moth.",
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
