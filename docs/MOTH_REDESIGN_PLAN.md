# NALT Studio: moth redesign, build plan

Handoff for Claude Code in VS Code. Written 22 December 2026.

This file is self-contained. It replaces `NALT_REDESIGN_BRIEF.md`, `docs/homepage-spec.md`, everything in `design/`, and the Figma file as the source for the new site. If any of them disagree with this file, follow this file.

## 1. What we are building

A new nalt.studio, built from zero: one long scrolling page on near black. A moth drawn entirely in text characters lives on the page. **Scrolling** makes it fly around the page, in one continuous flight past a still camera. The reference is https://dragonfly.com. Take its feel, pacing and sectioned structure. Do not take its content, code, fonts, model or icon.

**The idea.** In 1947 engineers taped a moth into the Harvard Mark II logbook as the "first actual case of bug being found". Moths also fly to light. So the page is a moth's flight: it sits on a branch, flies from section to section beside the text, and at the end it lands as the A of NALT.

**The site's job.** Get clients to write to hello@nalt.studio. Visitors are local business owners first and international clients second. Many are not technical.

### Decisions already made by Anis. Do not reopen them.

- Scroll drives the moth. The cursor does not affect it at all.
- The letters N, A, L, T sit in the four corners of the screen.
- Work shows five project names in big type, each with a small type label, using Dragonfly's row animation. No images, links or detail panels for now.
- Free 3D models only, with a licence that allows commercial use.
- Everything old goes. This is a root redesign, not a restyle.
- The old 3D chevron is gone for good. The chevron appears only as the A in NALT.

## 2. How to work

1. Read this whole file, then the current repo, before changing anything.
2. Use pstack for planning, building and review, and Impeccable for interface quality.
3. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. This version differs from older ones.
4. Build one stage at a time (section 9). **Stop at the end of every stage, show screenshots and wait for approval.**
5. Make small decisions yourself and list them at the end of the stage. Ask only when blocked.
6. Never push, merge, deploy or touch `main` unless Anis asks.
7. Look at dragonfly.com in a browser before Stages 1, 3 and 4. Scroll slowly.

## 3. Stage 0: save the old site, then clear it

Order matters. There is uncommitted and untracked work on the current branch.

1. On `design/reference-first-pilot`, commit all of it (`design/`, `.gitignore`, `Services.tsx`, `site.ts`, this plan). Check there are no secrets first. Leave `.claude/launch.json` out: it points at a temporary file.
2. Create the branch `redesign/moth` from there. The old site stays recoverable on the old branch.
3. On the new branch, delete:
   - all of `src/`
   - `public/hero/`, `public/founder.png`
   - `reference/`, `docs/homepage-spec.md`
   - `design/`, **except** `design/portfolio-idea.md`, which is a note about a different project
   - local leftovers: `.next/`, `.shots/`, `artifacts/`, `tsconfig.tsbuildinfo`
4. Keep: `public/brand/`, `src/app/icon.svg` (put it back unchanged), `scripts/shots.mjs` (adapt it), `AGENTS.md`, this plan, and the config files (`package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `.gitignore`). They are plain framework setup with no old design in them.
5. Remove `@react-three/fiber`. Keep `three`, `gsap`, `lenis`. One scene does not need a React wrapper.
6. Replace the project `CLAUDE.md` with the text in Appendix A. The current one tells you to follow Figma and build the chevron hero, which is now wrong.
7. Write a new `.claude/launch.json` that runs `npm run dev` on port 3000.

**Done when:** an empty near black page builds, lint and typecheck pass, and the work is committed.

## 4. The moth model

Previews were checked on 22 December 2026. The first choice was also watched moving in the Sketchfab viewer. None of the files has been downloaded yet.

| Choice | Model | Licence shown | Notes |
| --- | --- | --- | --- |
| **First** | [Animated Peacock Moth](https://sketchfab.com/3d-models/animated-peacock-moth-1c3db0798f1c46be9764e99631cbb0a7), Osian CG | CC Attribution | About 61,000 faces, one animation, colour, roughness and normal maps |
| Backup | [Giant peacock moth, YPM ENT.404179](https://sketchfab.com/3d-models/ypm-ent404179-giant-peacock-moth-saturnia-pyri-6226952a6cf4405bae11fa4bd7d48cd6), Yale Peabody Museum | CC Attribution | Real specimen with superb wing pattern. About 1 million faces, no animation |
| Backup | [Oak Silkmoth](https://sketchfab.com/3d-models/none-5e98803fdaa1419d82875213048d38a5), ffish.asia | CC0 | Real specimen, no credit needed. About 412,000 faces, no animation |

- **Why it is first:** its wings really beat, the antennae are feathered, and its pale and dark wing bands should turn into characters clearly.
- **Its weak spot:** the body and head are smooth, with little fur or face detail. Add fur in code around the thorax and head (short strands or shells). The moth is always shown whole, never as a close-up of the head. Test this in Stage 1.
- **Anis must download the file**, because Sketchfab needs a sign-in. Ask for glTF/GLB format, saved to `assets-source/moth/`. Keep the source out of git if it is large.
- Before using it, reread the licence on the model page. Reject anything marked NonCommercial.
- CC Attribution requires visible credit. Put the title, author, source link, licence link and "modified" on the Privacy page under "Credits", and in `public/models/CREDITS.md`.
- Optimise with `@gltf-transform/cli`: reduce faces, shrink textures, compress. Target **under 1 MB** for the final GLB. Keep the antennae and wing edges intact, since they are what makes it read as a moth.
- The museum scans have no moving parts. If a backup is needed, split each wing at the shoulder and rotate it in code. Tell Anis before spending time on this.

**It must read as a moth within one second:** thick furry body, broad forewings, feathered antennae, eye spots. If it looks like a butterfly or a bird, change the shape, lighting or angle.

## 5. The scene

### Rendering

Use Three.js with a character shader, in two passes:

1. Render the moth and its surroundings to a small off-screen target, one pixel per character cell.
2. Draw a full-screen pass that turns each cell's brightness into a character from a glyph atlas made with JetBrains Mono.

Because the 3D render is tiny, this stays cheap. Most of the cost is one full-screen shader.

- **Characters, dark to bright:** empty, `.`, `:`, `/`, `^`, `0`, `1`, then `N` `A` `L` `T` only in the very brightest cells.
- **Cell size:** start near 7 by 11 CSS pixels on desktop and 6 by 10 on phones, then judge by eye.
- **Colour:** ivory at varying opacity. Orange only on the eye spots, very sparingly.
- **Depth:** the moth is bright. Surroundings are faint and fade with distance. Add a few simple shapes, such as a branch and leaves, so it sits in a place instead of floating. Without them the scene looks flat.
- **Light:** one soft key light from above and one rim light so the wing edges stand out against black.
- **Stability:** characters must not flicker when nothing moves. Limit how often a cell may change character.
- **Dust:** a few characters fall from the wings when they beat. Keep it subtle.

### Movement

- The scene is one fixed canvas behind the page.
- One timeline, driven by ScrollTrigger, owns the moth's flight path and wing pose. Give it named points per section. Do not scatter animation code across sections.
- Idle life continues while the page is still: slow breathing, a wing twitch, slight antenna movement. In the air the moth hovers gently in place.
- No cursor or tilt input anywhere.

### Flight path

Changed by Anis on 23 December 2026. The first version kept the moth in one place and zoomed the camera into it. Now the moth travels and the camera holds still.

**Rules**

- The camera holds still. The moth moves along one smooth path: position, distance, yaw, pitch and roll all follow the scroll.
- The whole moth is always visible with black space around it. It may be cut off only while it enters or leaves the screen. No close-ups of the head or a wing.
- Width on desktop: 50 to 60% of the screen in the opening, 30 to 45% after that. On phones: 60 to 80%. The landing is the exception, because the moth folds to the size of the chevron.
- If it stops reading as a moth, make it slightly larger or turn its wings to the camera. Avoid edge-on angles.
- It flies in curves, banks into turns, roughly faces where it is going and changes depth a little.
- Wings beat faster while it travels and slower while it hovers beside text.
- When scrolling stops it hovers in place. Scrolling back reverses the path. The cursor does nothing.
- Crossings happen between two texts, so no screen is ever empty.

| Section | Moth on desktop | Text on desktop |
| --- | --- | --- |
| Opening | Sits on the branch, above and to the right | Low, left |
| Opening to About | Takes off and dives as the headline fades. The branch and leaves stay behind and fade out | Headline out, About in |
| About | Hovers on the right | Left |
| Websites | Hovers on the right | Left |
| Online stores | Crosses to the left | Right |
| Custom software | Crosses back to the right | Left |
| Work | Flies out through the top. The scene is plain black and **stops rendering** | Full width |
| Contact | Flies in from the top right, crosses to the wordmark, folds its wings and lands as the A | Top left |

**Phones and upright tablets** have their own path. The text holds in the lower part of the screen and the moth flies in the space above it, crossing from side to side between sections. In Contact it comes in from the right, below the email address.

### Performance and fallbacks

- The headline is real HTML and paints first. The scene loads afterwards, by dynamic import, and fades in.
- Limit pixel ratio to 2. Lower the cell count if frames run slow.
- Stop rendering when the tab is hidden or the scene is not visible. Dispose of everything on unmount.
- **Reduced motion:** no scrubbing, smooth scroll or idle movement. Show one still moth in the opening and the finished wordmark in Contact.
- **No WebGL or a failed load:** show a pre-rendered still image of the character moth. The page must be complete without the canvas.
- The canvas is `aria-hidden` and ignores pointer events.

## 6. Visual system

| Token | Value |
| --- | --- |
| Background | `#0b0a09` |
| Text and moth | `#efece5` |
| Muted text | `#8a867d` |
| Hairline | `#2b2925` |
| Signal orange | `#ff4d00`, the same as the logo |

- Define these once as Tailwind theme tokens. No hex values in components.
- **Archivo** for headlines and body: large, tight tracking, weights 400 and 500. **JetBrains Mono** for the moth and small labels only.
- Orange is for the logo chevron, eye spots, links, focus outlines and the hovered Work row. Nowhere else. The "Start a project" button is ivory with near black text.
- Structure comes from thin lines and space. No cards, gradients, glows or shadows.
- Keep text readable over the moth by dimming the characters behind it in the shader, not with a box behind the text.

**Things that would make it a Dragonfly copy. Avoid them:** numbered sections, the small boxed menu in the centre, a big orange title, a mirrored corner letter, small plus marks, serif type.

## 7. The frame around the page

**Corners.** N top left, A top right, L bottom left, T bottom right. Fixed through the whole page on screens 1024 pixels and wider. Cut them from the paths in `public/brand/wordmark.svg` or `logo.svg`; never redraw them. The A is the orange chevron. They are decoration, so hide them from screen readers. The N doubles as a link to the top, labelled "NALT Studio, back to top".

**Menu, desktop.** Plain text links beside the A, with no box: About, Services, Work, Contact.

**Below 1024 pixels.** No corner letters. Show the normal NALT logo top left and a "Menu" button top right that opens a full-screen menu. Esc closes it, focus stays inside while it is open, and the page behind does not scroll.

Content must never run underneath the corners or the menu in a way that makes either hard to read.

## 8. Page content, in order

Use this copy exactly. Never use dashes as sentence separators. Never invent clients, results, reviews or numbers.

### Opening (`#top`)
- H1: **We build websites, online stores and custom software.**
- Line: "A small studio in Prishtina, working with businesses in Kosovo and abroad."
- Button: **Start a project**, which goes to Contact.
- One full screen. The headline sits low and left, with the moth above and to the right. On phones the moth sits above the headline.

### About (`#about`)
- Title: **About**
- "NALT is a small software studio in Prishtina, led by Anis Rashiti."
- "You talk directly to the people who build your project, from the first conversation to launch."
- Text fades in line by line with scroll.

### What we do (`#services`)
Each service gets its own moment in very large type, with one sentence below:
- **Websites**: "A site that explains what you do and makes it easy to get in touch."
- **Online stores**: "Sell your products online, from browsing to payment."
- **Custom software**: "Tools built around how your company already works."

### Work (`#work`)
Title: **Work**. A full-width list on plain black, with a thin line between rows:

| Name | Label |
| --- | --- |
| Onyx Silver | Online store |
| Villa Ada | Website |
| Avea Lighting | Website |
| Mind Nexus Portal | Custom software |
| Onyx Wholesale | Website |

- The name is huge, about 88 pixels at 1440 wide. The label is small and sits beside it on the baseline. On phones the label goes below.
- **Entrance:** each name goes from blurred and faint to sharp and ivory as its row scrolls in.
- **Hover (mouse only):** the row fills with orange, the text turns near black and the name shifts slightly right.
- Rows are not links yet, so use no pointer cursor, arrow or plus icon, and do not make them focusable. Phones get the entrance only.
- Keep the five projects in one typed array, so images and links can be added later.

### Contact (`#contact`)
- Title: **Have a project in mind?**
- **hello@nalt.studio**, large, as a `mailto:` link.
- **The landing:** the N, L and T travel from the corners into one large NALT wordmark. The corner A fades out, and the moth flies in, folds and lands in its place. As it settles, cross-fade to the real chevron from the SVG. The final frame must be the exact logo, not an approximation.
- On phones, the N, L and T fade in where they belong and the moth still lands.
- Scrolling back up plays all of this in reverse without jumps.

### Footer
Section links, the email, "Prishtina, Kosovo", "© 2026 NALT Studio" and Privacy. Add Instagram and LinkedIn only when Anis gives the real addresses. No dead links.

### Privacy (`/privacy`)
A quiet text page with the same type and colours, and no moth. Describe only what the site really does, and include the model credit. Anis must review the text before launch.

There are no separate About, Services or Contact pages. The homepage sections do that job.

## 9. Build stages

Each stage ends with a commit, screenshots, a short list of decisions and a **stop for approval**.

| Stage | Build | Approved when |
| --- | --- | --- |
| **0. Clear** | Section 3 | Old site is saved, new branch is empty and builds |
| **1. Moth** | A temporary `/lab` page with the model and character shader. Four still views: opening, head close-up, wing, folded | It is clearly a moth in all four and has real depth next to Dragonfly |
| **2. Opening** | Tokens, fonts, corners, menu, headline, button, idle movement | A stranger can say what NALT does in five seconds. It holds up beside dragonfly.com |
| **3. About and services** | The scroll timeline and both sections | The moth clearly travels in one continuous flight, with no jumps in either direction |
| **4. Work** | The five rows, and the scene fading out | Entrance and hover feel right. Rendering really stops |
| **5. Contact** | The landing, email and footer | The last frame matches the logo exactly |
| **6. Finish** | Privacy, page titles, share image, sitemap, 404, reduced motion and no-WebGL versions. Delete `/lab` | Every check in section 10 passes |

**Stage 1 is the real test.** If the moth is not convincing, stop and say so. Try a different angle, lighting or model before building anything else. Do not move on hoping that motion will fix it.

## 10. Final checks

- Widths: 360, 390, 768, 1024, 1280, 1440 and 1920. No sideways scrolling.
- Mobile Lighthouse 90 or higher, largest contentful paint under 2.5 seconds, layout shift near 0. Test a production build, not the dev server.
- Smooth scrolling on a real mid range phone. Browser phone emulation does not prove this, so ask Anis to test.
- Report the page weight of Three.js and the model separately.
- Keyboard only: everything reachable, focus always visible, tap targets at least 44 pixels.
- Text contrast of at least 4.5:1, measured over the brightest part of the moth that passes behind it.
- Reduced motion, WebGL off, slow network, hidden tab, and window resize halfway down the page.
- Reload halfway down the page, and open `/#work` directly. The moth must be in the right pose.
- Chrome, Safari or iOS Safari, and Firefox. List any browser that was not tested.
- Lint, typecheck and build pass. No console errors.

## 11. Suggested structure

```text
src/
  app/            layout, page, privacy, not-found, sitemap, globals.css
  content/site.ts all copy, links and projects, typed
  components/
    frame/        CornerLetters, Nav, MobileMenu, Footer
    sections/     Opening, About, Services, Work, Contact
    motion/       SmoothScroll, RevealText
  scene/
    MothScene.tsx client component: loads, mounts and disposes the scene
    renderer.ts   two-pass character renderer
    glyphs.ts     glyph atlas
    moth.ts       model loading and wing pose
    shots.ts      the flight path, for desktop and phone
    timeline.ts   the one scroll timeline
public/
  brand/  models/  fallback/
```

`scene/` knows nothing about page copy, and sections never touch Three.js. They meet only in `timeline.ts`, through section ids.

## 12. Needed from Anis

- **Before Stage 1:** download the Animated Peacock Moth in glTF/GLB format.
- **Before launch:** Instagram and LinkedIn addresses, a check of the Privacy text, approval of the two About sentences and the opening line, and a test on a real phone.
- **Later:** images and links for the five projects.

## Appendix A: new project CLAUDE.md

```markdown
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
- Orange only for the logo chevron, eye spots, links, focus outlines and the hovered Work row.
- Never redraw the logo. Use the SVGs in `public/brand`.
- Colours come from theme tokens. No hex values in components.
- Copy lives in `src/content/site.ts`. No dashes as sentence separators. No invented clients, results or numbers.
- Work in stages and stop for approval after each one.
- Do not push, merge, deploy or touch `main` unless asked.

## Quality bar
- Mobile Lighthouse 90+, LCP under 2.5s, CLS near 0.
- Respect prefers-reduced-motion. The page must be complete without WebGL.
- Semantic HTML, visible focus, keyboard accessible, tap targets of at least 44px.
```
