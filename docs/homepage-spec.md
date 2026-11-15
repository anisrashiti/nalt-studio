# Homepage spec

Follow the rules in CLAUDE.md. Build section by section and show the plan first.

## Figma frames (file key lPaE1Pgxs1xIkInsgEhJUe)
- Desktop 1440: https://www.figma.com/design/lPaE1Pgxs1xIkInsgEhJUe/nalt-studio?node-id=200-237
- Mobile 390: https://www.figma.com/design/lPaE1Pgxs1xIkInsgEhJUe/nalt-studio?node-id=213-254
- Mobile menu overlay: https://www.figma.com/design/lPaE1Pgxs1xIkInsgEhJUe/nalt-studio?node-id=215-277

## Build order
1. Tokens, fonts, layout shell
2. Nav (desktop links, mobile MENU button)
3. Hero
4. Intro paragraph
5. What we do (services)
6. Say hello card
7. Footer
8. Mobile menu overlay
9. Intro animation (last, so the page works without it)

## Sections and interactions

### Nav
- Desktop: logo, About, Services, Contact, and "Available for new projects" with the orange dot at the right.
- Mobile: logo and MENU button (44px tap area) that opens the menu overlay.
- The orange dot pulses slowly (stops under reduced motion).

### Hero
- Matte dark 3D chevron, orange only as a thin edge or detail. Slow float, plus slight tilt following the pointer on desktop.
- Load the 3D after first paint and keep the model tiny. The page must never wait on it.
- On mobile and under prefers-reduced-motion, show a static pre-rendered image of the chevron instead (export from the Figma hero).
- Headline: "We're NALT" / "Software studio in Prishtina". On mobile it breaks as "Software studio" / "in Prishtina".

### Intro
- Paragraph with "somewhere to go" in orange. Mobile copy ends at "strategy to code." (no "Find us in Prishtina, Kosovo.").
- Lines fade and rise in slightly on scroll, once only.

### What we do
- Desktop: three rows. One is active at a time (ivory, with description and tags); the others are dimmed. Hover or keyboard focus switches the active row with a smooth height and opacity transition. "Online stores" is active by default.
- Mobile: all three rows fully shown with description and tags. No interaction.
- Copy:
  - Websites: "Fast, clear websites that turn visitors into enquiries." Tags: COMPANY SITES · LANDING PAGES · PORTFOLIOS
  - Online stores: "Sell your products online, from browsing to payment." Tags: FASHION · JEWELLERY · FOOD ORDERING
  - Custom software: "Tools built around how your business actually works." Tags: BOOKING · DASHBOARDS · INTERNAL TOOLS

### Say hello
- Card with dark to orange gradient, headline, and founder card (photo, name, title, "Get in touch" button, email).
- Desktop layout from the desktop frame; mobile uses the stacked layout from the mobile frame (112px photo beside name, full-width button, email below).
- "Get in touch" and the email open mailto:hello@nalt.studio. Subtle hover states on both.

### Footer
- Logo, tagline, Pages / Social / Contact columns, copyright and Privacy. Mobile layout from the mobile frame.

### Mobile menu overlay
- Full screen as in the Figma frame. Links stagger in on open.
- Close button and Esc dismiss it. Focus is trapped inside while open, page scroll is locked.

### Intro animation (Runway)
- Chevron-shaped light streaks sweep upward and gather into the logo chevron, then reveal the page.
- Max about 1.5s, plays once per session, click or tap skips it, skipped entirely under reduced motion.
- If reference/runway-intro.html exists in the project, match it exactly.

### Scroll
- Lenis smooth scroll on desktop only. Headings and paragraphs fade and rise in once as they enter the viewport.

## Done when
- Every section matches its Figma frame at 1440 and 390, and works at 360, 768 and 1024.
- Lighthouse mobile 90+, LCP under 2.5s.
- All interactions work with keyboard, and the page is fully usable with reduced motion on.
