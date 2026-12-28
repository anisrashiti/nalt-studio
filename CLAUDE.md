# NALT Studio website

Marketing site for NALT Studio, a software studio in Prishtina, Kosovo. Its job is to get client enquiries. Language: English.

The source of truth for design, copy and build order is `docs/MOTH_REDESIGN_PLAN.md`. The old Figma file no longer applies.

## Stack
- Next.js (App Router), React, TypeScript, Tailwind
- Three.js for the moth scene only, loaded after first paint
- GSAP with ScrollTrigger, and Lenis (off on touch devices)
- Archivo and JetBrains Mono through next/font

## Rules
- Scroll drives the moth. The cursor never does.
- Orange only for the logo chevron, eye spots, links, focus outlines and the View circle in Work.
- Never redraw the logo. Use the SVGs in `public/brand`.
- Colours come from theme tokens. No hex values in components.
- Copy lives in `src/content/site.ts`. No dashes as sentence separators. No invented clients, results or numbers.
- Work in stages and stop for approval after each one.
- Commit and push straight to `main`. No separate branches, pull requests or preview links. A push to `main` publishes to nalt.studio, so build, lint and typecheck must pass first.

## Quality bar
- Mobile Lighthouse 90+, LCP under 2.5s, CLS near 0.
- Respect prefers-reduced-motion. The page must be complete without WebGL.
- Semantic HTML, visible focus, keyboard accessible, tap targets of at least 44px.
