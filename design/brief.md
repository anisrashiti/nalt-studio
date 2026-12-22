# Brief: NALT Studio website (pilot redesign)

Depth: full   Owner: Anis Rashiti   Date: 2026-12-17
Sources: CLAUDE.md, docs/homepage-spec.md, src/lib/site.ts, the current build (.shots/final-1440.png), NALT workflow handoff (17 Dec 2026).

This is the pilot for the reference-first workflow. The current homepage (built from Figma) is the baseline to beat, not a constraint on layout.

## Subject and audience
- What it is: NALT Studio, a small software studio in Prishtina, Kosovo, that designs and builds websites, online stores and custom software.
- Who visits: owners and marketing leads of small and mid-sized companies, in Kosovo and abroad, deciding whether NALT can be trusted with their site or store. Many will arrive from a referral or a portfolio link and decide within one screen.
- The site's one job: get a qualified enquiry (email to hello@nalt.studio).
- Secondary: show what NALT builds and how it works; make the founder visible as the person you will work with.

## Content inventory
- Pages: single homepage today (About, Services, Contact anchors). Privacy page linked.
- Copy (final, from Figma / site.ts):
  - Hero: "We're NALT" / "Software studio in Prishtina".
  - Intro: "We design and build websites, stores and software for companies with somewhere to go. One small team, strategy to code. Find us in Prishtina, Kosovo."
  - Services: Websites — "Fast, clear websites that turn visitors into enquiries." (Company sites, Landing pages, Portfolios). Online stores — "Sell your products online, from browsing to payment." (Fashion, Jewellery, Food ordering). Custom software — "Tools built around how your business actually works." (Booking, Dashboards, Internal tools).
  - Contact: "Have a project in mind?" / "Get in contact and let's build what comes next." Availability: "Available for new projects".
  - Tagline: "Websites, online stores and custom software from Prishtina."
- Imagery: NALT logo and wordmark (public/brand, SVG), the chevron mark as 3D model and renders (public/hero), founder portrait (public/founder.png). No project imagery yet.
- Proof: OPEN. The site shows no client work. Which projects may be shown, with what images and permission, is not confirmed. Use clearly labelled placeholders only.

## Brand constraints
- Identity: Technical Craft + Bold Experimental.
- Palette: near-black ground, warm ivory text, signal orange. Orange only for live, active and hover states and small details; no large orange areas (one gradient moment allowed).
- Type: Archivo (display and body; the variable width axis is available) + JetBrains Mono (small uppercase labels). Decided 2026-12-17: both are open-licence, already in the Figma file and the build. Neue Montreal / Geist Mono from the handoff are not used.
- Logo: "06 Heavy" NALT wordmark with the bold chevron. Never redrawn; use the SVG.
- Voice: plain, confident, short sentences. No hype words.

## Ambition and limits
- Boldness goes in one place: the first screen and how the chevron or wordmark lives in it.
- Motion budget: one signature moment (intro or hero), quiet elsewhere. Respect reduced motion.
- Stack: Next.js 16, React 19, Tailwind 4, GSAP, Lenis, react-three-fiber (hero only, after first paint).
- Targets: Lighthouse mobile 90+, LCP < 2.5 s, CLS ≈ 0, keyboard accessible, 44 px targets.

## Must avoid
- The generic dark agency template: floating 3D object centred over a small headline, dimmed service list, gradient CTA card. The current build leans this way; directions should move past it.
- Eyebrow labels and 01/02/03 numbering where content isn't a sequence; decorative gradients; SaaS card grids.
- Invented clients, logos, stats or testimonials.

## Open questions
- Which client projects can be shown (OPEN; affects every direction's proof section).
- Albanian-language version: not in scope for this pass.
