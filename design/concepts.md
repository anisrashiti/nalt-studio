# Directions: NALT Studio website

Based on: design/brief.md, design/research.md   Date: 2026-12-17
Mockups: design/concepts/a-full-measure/, b-drawing-sheet/, c-through-the-chevron/ (static concept pages, not production code).

Fixed for all three (brand): near-black ground, ivory text, signal orange only for state and one detail; Archivo + JetBrains Mono; the logo SVG as drawn; copy from src/lib/site.ts. The brand itself sits on a common default (dark ground, one vermilion accent), so the distinctiveness has to come from composition, type treatment and how the chevron is used. All three drop the floating 3D object over a small headline, the dimmed giant service list and the gradient card.

## A — Full measure
- Idea: The wordmark is the hero. NALT, set at the full width of the page, is the first and largest thing; everything else is plain sentences and ruled facts beneath it.
- Reference evidence: 08 Good Habit (wordmark at full measure, availability as fact), 01 Darkroom (type-only first screen with a small explanation row), 06 Wedge (positioning sentence at display size, email in the header), 03 Haikoo (founder named in the first sentence, work as a ruled index), 02 Oxide (orange only for state).
- Memorable move: the wordmark at 1344 px wide, its orange chevron rising into place once on load. Nothing else on the page is that large.
- Typography: Archivo 500 for the sentence at 3.5 rem / 1.08, −0.02 em; service names in Archivo at width 125 (expanded), 3 rem; body 1.0625 rem / 1.55. JetBrains Mono only for live data (local time, availability) and the work index's years, sentence case.
- Palette: Ground #0A0A09, Raised #141311, Ivory #EFECE5, Muted #8A867D, Line #2B2925, Signal #FF4D00.
- Grid and composition: 12 columns, 48 px margins. Wordmark spans 12; sentence spans 8 from the left; services as full-width ruled rows with name left (cols 1–6) and description + inclusions right (cols 7–12).
- Imagery: none above the fold. Founder portrait small, in the contact block.
- Motion language: one load moment (chevron rises 24 px and fades in, 600 ms, ease-out). Hover on rows brightens the rule to orange. Reduced motion: static.
- Mobile intent: wordmark still full width (≈350 px), sentence follows at 2 rem; service rows stack name over description.
- Homepage sketch:
  ```
  NALT Studio      About  Services  Contact          hello@nalt.studio
  ┌──────────────────────────────────────────────────────────────┐
  │ N  /\  L  T   (wordmark, full width)                          │
  └──────────────────────────────────────────────────────────────┘
  We design and build websites, stores and          ● Available for
  software for companies with somewhere to go.        new projects
  One small team, strategy to code.                   14:32 in Prishtina
  ──────────────────────────────────────────────────────────────
  Websites (expanded)        Fast, clear websites that turn …
  ──────────────────────────────────────────────────────────────
  ```
- Trade-offs: the most direct and the cheapest to build; depends on type quality alone. Least use of the existing 3D work.
- Generic-defaults check: first draft put mono caps eyebrows above every section; removed. The orange highlight on "somewhere to go" (a single accented phrase) is dropped.

## B — Drawing sheet
- Idea: The site is a technical drawing of the studio. The chevron appears as measured construction geometry, and the page carries the title block, parts list and sheet numbers of an engineering drawing: "Technical Craft" made literal.
- Reference evidence: 02 Oxide ("FIG. 1" captions, facts on hairlines, colour as state), 10 Iris (sign-off as a title block with signature and date), 09 Maxime Heckel (coordinate readouts around an object), 01 Darkroom (hairlines and boxed utility labels).
- Memorable move: FIG. 1, the logo chevron drawn as a construction drawing with its real geometry (59.2° base angle, apex, leg width), one outer edge in orange; its lines draw themselves once on load.
- Typography: Archivo 500 headline 4 rem / 1.02, −0.03 em; JetBrains Mono for annotations, dimensions and the title block (this is where mono belongs: it's data on a drawing). Body Archivo 1.0625 rem.
- Palette: same tokens; Line #2B2925 does more work here (sheet frame, guides at 50 % opacity).
- Grid and composition: page framed by a sheet border with registration marks; 12-column guides visible faintly. First screen: headline left (cols 1–5), FIG. 1 right (cols 6–12), title block anchored bottom right. Services as a parts list table; work as "Sheet 02" table; contact as an enlarged title block.
- Imagery: the chevron as line drawing; founder portrait as a small plate in the title block.
- Motion language: construction lines draw in sequence (stroke reveal, 1.2 s total), then nothing moves except the live clock. Reduced motion: drawn state.
- Mobile intent: the drawing goes above the headline at full width; the title block becomes a stacked data list.
- Homepage sketch:
  ```
  ┌ NALT  About Services Contact ─────────────── Sheet 01 / 03 ┐
  │ We're NALT              ╱╲   FIG. 1                        │
  │ Software studio        ╱  ╲  59.2° ◜                       │
  │ in Prishtina          ╱ ╱╲ ╲ ←── 349 ──→                    │
  │                       ┌──────────────────────────────┐      │
  │                       │ Drawn by Anis Rashiti        │      │
  │                       │ 42.66° N 21.17° E  14:32     │      │
  │                       │ ● Available for new projects │      │
  └───────────────────────┴──────────────────────────────┴──────┘
  ```
- Trade-offs: the strongest fit for "Technical Craft"; risks tipping into the hairline-broadsheet cliché if the drawing isn't precise. More content to maintain (sheet numbers, table structure).
- Generic-defaults check: first draft used a dense newspaper column grid; replaced with a single drawing sheet where lines are dimensions and frames, not decoration. Mono is kept only for drawing data.

## C — Through the chevron
- Idea: The chevron becomes architecture. A single huge chevron fills the first screen like a gate, and scrolling carries you through its opening into the studio.
- Reference evidence: 05 Analogue (one lit object carries the screen, tiny nav), 07 Sort Office (one element, one idea, then the page), 09 Maxime Heckel (the object recedes as a signed letter arrives), 02 Oxide (orange only as an edge or state).
- Memorable move: the chevron at about 1.5× the viewport, matte dark with an orange outer edge (the material of the current 3D chevron), framing "We're NALT" in its opening; on scroll it scales past the camera.
- Typography: Archivo 600 at width 112 for the hero line, 5 rem; the rest of the page quiet Archivo 500. Mono only for the live clock.
- Palette: same tokens, plus a matte gradient on the chevron faces (#1B1A17 → #0A0A09).
- Grid and composition: hero is a full-bleed stage; after it, a calm 12-column page: intro sentence across 8 columns, services as three short columns of ruled facts, a signed note from the founder, contact.
- Imagery: the chevron (SVG from the logo path, later the existing 3D model); founder portrait with the note.
- Motion language: one scroll-linked move (chevron scales 1 → 6 over one screen while the intro fades in). Reduced motion and mobile: static chevron, no scale.
- Mobile intent: chevron narrower and taller in the frame; hero line inside the opening at 2.5 rem.
- Homepage sketch:
  ```
  NALT                                   ● Available   Contact
                       ╱╲
                     ╱    ╲
                   ╱  ╱╲    ╲
                 ╱  ╱We're╲   ╲
               ╱  ╱  NALT  ╲    ╲
             ╱  ╱ Software  ╲     ╲   (legs run off the screen)
  ```
- Trade-offs: the boldest and most memorable; the most motion and performance work, and closest to the current site in spirit (it still makes the chevron the hero). Scroll-linked motion needs care on mobile.
- Generic-defaults check: first draft centred a glowing chevron over a small headline (the current site's pattern); changed so the headline sits inside the chevron's opening and the chevron is architecture, not an object.

## Recommendation
B. It is the only direction that could not belong to another studio: the drawing grows from NALT's own mark and its "Technical Craft" positioning, and it gives the missing proof a structure (sheets) that fills as projects are cleared. The owner decides.
