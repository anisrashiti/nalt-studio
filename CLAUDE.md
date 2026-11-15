# NALT Studio website

Marketing site for NALT Studio, a software studio in Prishtina, Kosovo. Services: Websites, Online stores, Custom software. The site's main goal is client enquiries. Language: English. It should feel premium and international.

## Stack
- Next.js (App Router), React, TypeScript, Tailwind
- GSAP + ScrollTrigger for motion, Lenis for smooth scroll (off on touch devices)
- react-three-fiber only for the hero chevron, loaded after first paint
- Fonts via next/font: Archivo (display and body), JetBrains Mono (small uppercase labels)

## Design source
- Figma file key: `lPaE1Pgxs1xIkInsgEhJUe`
- Always read designs through the Figma MCP (screenshots, variables, node data). Never guess spacing, sizes or colors.
- The design system board "NALT — System" is in the same file.

## Brand rules
- Palette: near-black background, warm ivory text, signal orange.
- Orange is only for live, active and hover states and small details. Never large orange areas, except the gradient in the "Say hello" card.
- The logo is the "06 Heavy" NALT wordmark with the bold chevron. Export it from Figma as SVG; never redraw it.
- Typography: large Archivo headings with tight negative tracking; JetBrains Mono uppercase labels with wide tracking.
- Keep copy exactly as it is in Figma.

## Build rules
- Pull colors and text styles from Figma variables into CSS variables and Tailwind tokens. No hardcoded hex values in components.
- Desktop (1440 frame) and mobile (390 frame) are separate layouts. Build each from its own frame. Breakpoint around 768px.
- Check every page at 360, 390, 768, 1024 and 1440 wide.
- After building any section, screenshot it at desktop and mobile widths, compare with the Figma frame, and fix differences before moving on.

## Quality bar
- Lighthouse 90+ on mobile, LCP under 2.5s, CLS near 0.
- Everything respects prefers-reduced-motion.
- Semantic HTML, visible focus states, keyboard accessible, tap targets at least 44px.
- Images through next/image, SVG for logo and icons.
