# NALT Studio: moth redesign, build plan

Handoff for Claude Code in VS Code. Written 22 December 2026.

This file is self-contained. It replaces `NALT_REDESIGN_BRIEF.md`, `docs/homepage-spec.md`, everything in `design/`, and the Figma file as the source for the new site. If any of them disagree with this file, follow this file.

**Status, 24 December 2026.** Stages 0 to 8, the quiet last screen and the web worker are built. Anis then asked for two things: it must be clear whether the moth comes closer or flies away, and the page needs an environment around it, as on dragonfly.com. Both are in section 5. Stage 9 is built, its garden was taken out again, and stage 10 is dropped. Part 1 of [`CLARITY_PASS.md`](CLARITY_PASS.md) is built and approved. Its Part 1B, the landing, is built and approved too. Both went live from `main` on 25 December 2026, before a test on real phones. Where the two files disagree, that one wins. On 28 December 2026 Anis approved new copy and a new Work section, see [`HANDOVER_COPY_AND_WORK.md`](HANDOVER_COPY_AND_WORK.md). Both are built. The same day Anis chose a new project list and a hover with pictures, see [`HANDOVER_WORK_HOVER.md`](HANDOVER_WORK_HOVER.md). That is built too, and section 8 below has the current words and rules. On 29 December 2026 Anis reviewed the site and agreed three stages, see "Review of 29 December 2026" below. Stage 11 in section 9 follows when its material arrives. Planning happens in a separate chat. All building happens in VS Code.

### Review of 29 December 2026

| Stage | What | State |
| --- | --- | --- |
| **1** | The moth is there with the text, one format for section names, About in three parts, the Work label beside the name | Live since 29 December 2026 |
| **2** | Work: a short silent clip of each real site in a wide frame on the right, in place of the square picture that follows the mouse. How it works: a small drawing in the characters of the moth at every step, from a few dots to a finished moth | Next, on Anis's go |
| **3** | A short page for each project with real text and images, one at a time | After stage 2 |

Needed from Anis: which projects to add to Work, access to the Onyx Silver shop, and which project gets the first page.

## 1. What we are building

A new nalt.studio, built from zero: one long scrolling page on near black. A moth drawn entirely in text characters lives on the page. **Scrolling** makes it fly around the page, in two flights through a garden at night, and the view follows it. The reference is https://dragonfly.com. Take its feel, pacing and sectioned structure. Do not take its content, code, fonts, model or icon.

**The idea.** In 1947 engineers taped a moth into the Harvard Mark II logbook as the "first actual case of bug being found". Moths also fly to light. So the page is a moth's flight: it sits on a branch, flies from section to section beside the text, and leaves for good after the last service. How it works has a growing stem and no moth. The page ends with one sentence on empty black.

**The site's job.** Get clients to write to hello@nalt.studio. Visitors are local business owners first and international clients second. Many are not technical.

### Decisions already made by Anis. Do not reopen them.

- Scroll drives the moth. The cursor does not affect it at all.
- The letters N, A, L, T sit in the four corners of the screen.
- Work shows five project names in big type, each with a small type label. With a mouse, a picture of the project follows the mouse over the list. On touch screens every project shows its picture.
- Work comes before the services, so visitors see proof early.
- Three projects get their own page, one per service. The other two open their live websites.
- Contact is by email and WhatsApp. No form.
- The page ends quietly: one small sentence in the middle of an empty black screen. The moth does not turn into the logo.
- No prices on the site. English only.
- No testimonials, statistics, blog, team section or common questions.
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

### Direction: closer, away or across

**Anis's feedback, 24 December 2026:** "I don't know if it's moving toward me or away from me."

**Why:** in flight the moth is almost always seen flat from above with its head up, like a pinned specimen. It stays nearly the same size, the view stands still, and the branches are switched off after the launch. Nothing on screen shows depth.

**What dragonfly.com does:** the view swings around the insect, its size changes a lot, its bright body points where it goes, and branches at several distances slide past at different speeds.

**Tested on our own model:** see `docs/build/plan/poses-that-read.webp` for the poses to use and `docs/build/plan/poses-tested.webp` for the ones that fail. Flying straight at the visitor or straight away flattens the moth into a line. So **it never flies straight in or out. It always moves on a diagonal.**

| Movement | What the visitor sees | Starting values, to the right. Mirror yaw and roll for the left |
| --- | --- | --- |
| **Across** | Nose to the side, one wing up, one wing down. Size stays about the same | yaw 1.25, pitch -0.2, roll -0.5 |
| **Closer** | Face and antennae point down and to the side, towards the visitor. It clearly grows | yaw 1.7 to 2.1, pitch 0.45, roll -0.4 |
| **Away** | Nose up and to the side, the abdomen is the nearest part. It clearly shrinks | Start near yaw 1, pitch -0.35, roll -0.4 and test it. This one still needs work |
| **Resting in the air beside text** | The "across" pose with the nose towards the text. Never flat from above | yaw 1 to 1.3, towards the text |

**Rules**

- Work out the heading from the path in three dimensions, distance included. Do not set it by hand. While the moth travels, the nose is at most 20 degrees off the path.
- Each leg of the flight does one of the three movements. Growing always goes with the "closer" pose, shrinking always with the "away" pose. Never the other way round.
- Size changes a lot: 25 to 45% of the screen width while crossing, up to 60% for a moment when it comes close between two texts, down to about 12% when it leaves.
- Parts nearer to the visitor are brighter than parts further away. The head and antennae are the brightest part of the moth.
- It banks into every turn.
- The dust stays where it fell, so it leaves a short trail behind the abdomen.
- The view follows the moth, but slower, so the moth still travels across the screen and the plants slide past. It never zooms in until the moth fills the page.
- The six legs hold the perch, push off and fold in flight.
- Scroll drives everything and plays backwards. The cursor does nothing.

### The environment: one branch, no garden

**Changed by Anis, 24 December 2026, after seeing stage 9:** the garden was too complicated, "a whole video in the hero". The scene is the moth, the one branch it sits on, and its dust. The branch fades out before the About text arrives, and everything behind the text is plain black. The flight and its directions stay.

This replaces the garden everywhere in this file: the garden column of the trip, the flower, blossoms and fern in the services, the stem in How it works, and stage 10. The notes below are kept only as a record.

#### Dropped: a garden at night

One continuous place, drawn in the same characters. The moth flies through it.

- **Three distances.** Far plants are faint and slow. Middle plants are where the moth flies. A few large, very dim leaves pass close by at the edges of the screen. They move at different speeds.
- **Real detail.** Bark has grooves and knots, leaves have veins and torn edges, petals have folds. The characters change with the surface. No flat grey shapes.
- **Order of brightness:** text, then moth, then plants. Near plants reach at most half the brightness of the moth and far plants a quarter.
- **Quiet behind text.** Plants never cover the moth or the text. The existing quiet areas apply to them too.
- **Small life:** leaves sway a little, and move when the moth passes or takes off. A few specks of pollen drift.
- No orange on plants. Orange stays on the eye spots.
- Build the plants in code, as the branch is now. No new models or downloads.

### The trip

| Part | The moth | The garden |
| --- | --- | --- |
| **Opening** | Grips the branch, as now | The branch belongs to a tree: it forks, with twigs and clusters of leaves at all three distances |
| **Launch** | Crouches and jumps, as now | The branch springs back, and the leaves near it shake |
| **About** | Crosses to the right, swings **closer**, then rests beside the text with its nose towards it | Branches slide past and stay visible, faint, around the moth |
| **Leaving** | Flies **away** through the top right and shrinks | Its dust falls through the dark and fades above the Work title |
| **Work** | Gone | Plain black, no rendering. The names have the screen to themselves |
| **Websites** | Comes **closer** from the top right, then rests with its nose towards the text | One large night flower opens as you scroll |
| **Online stores** | Crosses to the left | A tall stem with many small blossoms |
| **Custom software** | Crosses back to the right | A fern unrolls: one shape that repeats at every size |
| **Leaving** | Flies **away** through the top right, for good | The plants sink out of the picture |
| **How it works** | Gone | One thin stem grows along the steps as you scroll, with a new leaf at each step. At "It goes live" its bud opens |
| **Contact** | Gone | Nothing. Plain black, no rendering |

**Phones:** the same story in the space above the text, with fewer plants. In How it works the stem may run along one edge. Leave it out if it crowds the text.

**Project pages and Privacy have no scene.**

**Done when**

- Someone who has not seen the site can say "closer", "away" or "across" for every still frame in which the moth travels. Test this with frames in random order.
- The measured heading stays within 20 degrees of the path, and size grows or shrinks as the table says.
- With the moth hidden, the frames still show a place with depth.
- The text is always the first thing you read. Contrast stays at 4.5:1 or more.
- Reduced motion and no WebGL show a new still picture with the garden in it.
- Median mobile Lighthouse of five runs is 90 or higher, and scrolling stays as smooth as before. If frames run slow, far plants go first.

### Performance and fallbacks

- The headline is real HTML and paints first, together with a still picture of the opening shot. The scene loads behind the picture, which fades away in 0.3 seconds once the canvas shows the same. The pictures are cropped around the moth just as the scene places it, so it does not jump. After a change to the opening shot or its text, run `scripts/stills.mjs` again and give the pictures new names.
- The whole 3D scene runs in a web worker, so loading and drawing it never hold up the page. Browsers without WebGL in workers run the same code in the page.
- Limit pixel ratio to 2. Lower the cell count if frames run slow.
- Stop rendering when the tab is hidden or the scene is not visible. Dispose of everything on unmount.
- **Reduced motion:** no scrubbing, smooth scroll or idle movement. Show one still moth in the opening. The sentence in Contact is there from the start, without its fade.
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
- **Archivo** for headlines and body: large, tight tracking, weights 400 and 500. **JetBrains Mono** for the moth and the small labels in Work only.
- Orange is for the logo chevron, eye spots, links, focus outlines and the View circle in Work. Nowhere else. The "Start a project" button is ivory with near black text.
- Structure comes from thin lines and space. No cards, gradients, glows or shadows.
- Keep text readable over the moth by dimming the characters behind it in the shader, not with a box behind the text.

**Things that would make it a Dragonfly copy. Avoid them:** numbered sections, the small boxed menu in the centre, a big orange title, a mirrored corner letter, small plus marks, serif type.

## 7. The frame around the page

**Corners.** N top left, A top right, L bottom left, T bottom right. Fixed through the whole page on screens 1024 pixels and wider. Cut them from the paths in `public/brand/wordmark.svg` or `logo.svg`; never redraw them. The A is the orange chevron. They are decoration, so hide them from screen readers. The N doubles as a link to the top, labelled "NALT Studio, back to top".

**Menu, desktop.** Plain text links beside the A, with no box: About, Work, Services, Contact.

**Below 1024 pixels.** No corner letters. Show the normal NALT logo top left and a "Menu" button top right that opens a full-screen menu. It also holds the email, and WhatsApp once Anis gives the number. Esc closes it, focus stays inside while it is open, and the page behind does not scroll.

Content must never run underneath the corners or the menu in a way that makes either hard to read. Work runs out to the edges, so there the L and T step aside. See Work in section 8.

## 8. Page content, in order

**Order:** Opening, About, Work, Services, How it works, Contact, Footer.

Use this copy exactly. Never use dashes as sentence separators. Never invent clients, results, reviews or numbers. The tone is calm statements in simple English, without jokes or sales talk. Write as "we", but never say how many people work at NALT or suggest that there is a team. Do not mention clients abroad.

### Opening (`#top`)
- H1: **There are enough average websites.**
- Line: "We make the other kind, in Prishtina. Websites, online stores and custom software."
- Button: **Start a project**, which goes to Contact.
- One full screen. The headline sits low and left, with the moth above and to the right. On phones the moth sits above the headline.

### About (`#about`)
- Title: **About**
- "Average happens when nobody asks questions." It is 42 pixels at 1440, clearly smaller than the title.
- Below it, in body size: "We ask a lot of them before we build anything."
- Muted: "Before we start, you know". Then three points side by side, each under a thin line: "What we will build", "What it costs", "How long it takes".
- The text fades in line by line with scroll, and then the three points.

### Work (`#work`)
**Section titles** (30 December 2026, asked for by Anis, who tried small labels and large capitals after DEPT before coming back to these): **About**, **Work**, **Services** and **How it works**, written in the small characters of the moth, with the letters N, A, L and T inside the strokes. Always at the left and in the same place, above the content, which stays in plain Archivo. One size: 11% of the screen width, 17% on upright tablets and 24% on phones, less on low screens. Nothing moves: every character brightens in its place from left to right while the title scrolls into view, and then it stays. With less motion the finished word is there at once, and without a script it is plain text. A link to a section ends with the title 128 pixels below the top of large screens and 104 on others, and it fades just before it reaches the menu. The moth never flies over a title that stands still.

Below it, a full-width list on plain black, with a thin line between rows:

| Name | Label | Link |
| --- | --- | --- |
| Onyx Silver | Online store | None yet |
| Avea Lighting | Website | https://avea-kappa.vercel.app |
| Trapstarzz | Website | None yet |
| Villa Ada | Website | https://www.villaada.info |
| Punopak | Custom software | https://punopak.vercel.app |

- Every project has a square picture of 880 pixels in `public/work`: a close-up of the live site that fills the square, with one big shape, one or two colours and very few words. It is always shown whole, without a frame, shadow or rounded corners. The bottom right corner stays free of letters that matter, because the "View" circle stands there on touch screens. The Punopak picture shows a map, so its credit stays in the picture. A picture that changes gets a new file name, or the image cache keeps showing the old one.
- The name is huge, about 88 pixels at 1440 wide. The label is small and stands right after the name, on the same baseline, as on dragonfly.com. It goes below the name only when there is no room.
- **Positions, from 1024 pixels wide** (asked for by Anis, 24 December 2026, after Dragonfly's list. Positions only: fonts, sizes, capitals and colours stay ours):
  - The section does not use the page gutter. Title, names and lines start 24 pixels from the left, in line with the corner N and L. The lines end 24 pixels from the right, in line with the A and T.
  - Rows are about 10% of the screen width high, so 144 pixels at 1440 wide. The tails of g and y never touch the line.
  - The space to the right of the label stays empty for the picture.
  - The corner L and T fade out while rows pass behind them, and come back after the list. Names and lines fade out before they reach the N, the menu and the A. So does the title, over a longer distance because it is so tall.
  - Below 1024 pixels nothing changes.
- **Entrance:** never blurred. A row fades in over the first 66 pixels after its top edge enters the screen, name, label and line together. After that it is fully lit, the same on the way down and on the way up.
- **Hover (mouse only),** after the "Recent work" list on dennissnellenberg.com, with our own code:
  - The picture of the project, about 24% of the screen width, grows out of the mouse in 0.4 seconds and follows it softly. It shrinks away in 0.4 seconds when the mouse leaves the list.
  - Between two rows, the pictures slide past in one strip in 0.5 seconds.
  - A row with a link also shows an orange circle with the word "View" in the middle of the picture. The circle follows faster than the picture, and the word faster than the circle.
  - The text of the row under the mouse fades to 33%. The name and the label move 20 pixels to the right together.
  - The picture stays inside the window and below the menu. It follows when the page scrolls under a still mouse, and closes when the list has gone.
  - With the keyboard, the picture stands at the right end of the focused row, clear of the name and the label, which has an orange outline.
  - With less motion it appears and changes at once, and nothing moves or trails.
- **Touch screens:** every row shows its picture below the name and the label, as wide as the text. In landscape there are two columns. A row with a link shows the orange "View" circle in the corner of its picture. The pictures do not fade like the text: they dissolve under a dark edge just before they reach the menu. Below the last one there is 40% of a screen of black, so it has left before the moth comes back.
- **Rows become links only when their site is public.** The whole row is the link. It opens in a new tab, and screen readers hear "opens in a new tab". A row without a link does not promise a click: no pointer cursor, no "View", not focusable. Never show a placeholder.
- The projects are one typed array in `src/content/site.ts`. Adding a link later is one line.

### Project pages (`/work/<name>`)
Later, and only if Anis wants them: at the moment linked rows open the live site. Short, quiet pages in the same type and colours, using the same frame as Privacy.
- The name in very large type, with the small type label beside it.
- One large image. Images are sharp and in full colour, never turned into characters.
- "What they needed": two or three sentences.
- "What we built": two or three sentences.
- Three to five more images.
- A link to the live site, if it is public.
- At the end, a link to the next project page and "Start a project".
- Own title, description and share image. Add the pages to the sitemap.
- Text comes from Anis and is only polished. Never invent results.

### Services (`#services`)
Each service gets its own moment in very large type, with one sentence below:
Under each sentence, one small muted line in the style of the Work labels says what kinds of things we build (asked for by Anis, 24 December 2026).
- **Websites**: "In a few seconds, people should know what you do and how to reach you." Company sites, landing pages and catalogues.
- **Online stores**: "Buying should be easy. Customers browse, order and pay at any hour." Product pages, checkout, stock and orders.
- **Custom software**: "Software should fit your company, not the other way around. When nothing ready-made fits, we build it." Client portals, booking systems and internal tools.

### How it works (`#process`)
Approved by Anis on 28 December 2026. Add what help there is after launch once Anis answers. Four steps on near black. On large screens each step starts further right, so the order shows without numbers.

The name has the shared format, see "Section names" under Work. It has clear black space above it.

- **You write to us**: "Say what you need in your own words. A few sentences are enough."
- **We agree on a plan**: "We send you the plan, the price and the timing. Nothing starts until you say yes."
- **You see it take shape**: "We show you working versions along the way, while changes are still easy."
- **It goes live**: "We put it online and show you how to use it. It's yours."

### Contact (`#contact`)
One screen of plain near black. The empty space is the design, so nothing fills it: no moth, large type, lines or effects. **Changed on 25 December 2026:** one very small moth lands on the text at the bottom, which also gets new words. See Part 1B of [`CLARITY_PASS.md`](CLARITY_PASS.md).
- In the exact middle, small and calm: **"Have a project in mind? Write to hello@nalt.studio"**. It is the h2 of the section, 22 pixels on large screens and 18 below that. The email is a `mailto:` link with an orange underline.
- Below it, a small muted **Copy email** button for visitors without a mail app. Nothing else in the middle.
- At the very bottom, just above the footer, one small light line, 16 pixels on large screens and 14 below that: "In 1947, engineers found a bug in their computer. It was a moth." It explains the moth. Draft for Anis to confirm.
- The sentence may fade in softly once. No other animation.
- N, A, L and T stay in their corners.
- The footer lies along the bottom of this same screen. At the end of the scroll the sentence is still in the exact middle. If the footer needs more room, it follows below and never overlaps the sentence.
- WhatsApp goes in the menu and the footer, not in the middle. A `https://wa.me/` link that opens a chat. Leave it out until Anis gives the number.

### Footer
Small and muted. Section links, WhatsApp, "Prishtina, Kosovo", "© NALT Studio" and Privacy. Add Instagram and LinkedIn only when Anis gives the real addresses. No dead links.

### Privacy (`/privacy`)
A quiet text page with the same type and colours, and no moth. Describe only what the site really does, and include the model credit. When WhatsApp goes live, say that messages sent there also go through WhatsApp. Anis must review the text before launch.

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
| **5. Contact** | The landing, email and footer. Replaced after stage 8 by the quiet last screen in section 8 | The sentence is in the exact middle at the end of the scroll |
| **6. Finish** | Privacy, page titles, share image, sitemap, 404, reduced motion and no-WebGL versions. Delete `/lab` | Every check in section 10 passes |
| **7. Content order** | Review the uncommitted work from the planning chat: How it works, Copy email, the phone fix in Contact and the search data. Keep, fix or simplify it. Move Work above the services, in the page and both menus. Keep the current flight working in the new order, but do not polish it | The page reads in the new order on desktop and phone, with nothing broken |
| **8. The launch** | Step 1 of the trip, and the branch fix | **Stop and show Anis.** It reads as a moth pushing off a branch |
| **9. Direction and the first garden** | Opening, launch, About and leaving, on desktop: the new directions, the view that follows, and the tree at three distances | **Stop and show Anis** before building the rest. The first three "Done when" checks pass for this part |
| **10. Dropped** | Was the rest of the garden. See section 5 | |
| **11. Real content** | WhatsApp, project pages, live links, social links, and the final answers in How it works. Build each part when its material arrives | Nothing on the site is a placeholder or a guess |

Stages 0 to 9, the quiet last screen and the web worker are done, and stage 10 is dropped. Part 1 of [`CLARITY_PASS.md`](CLARITY_PASS.md) is done too. So is its Part 1B, the landing. Both are live. **Next is stage 11,** when its material arrives.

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
    MothScene.tsx client component: mounts the canvas and picks worker or page
    workerPlayer.ts, player.worker.ts  the two ends of the worker
    player.ts     loads the scene and draws it while it is on screen
    renderer.ts   two-pass character renderer
    glyphs.ts     glyph atlas
    moth.ts       model loading and wing pose
    legs.ts       the six jointed legs
    place.ts      the branch, leaves, bark and dust
    shots.ts      the flight path, for desktop and phone
    timeline.ts   the one scroll timeline
public/
  brand/  models/  fallback/
```

`scene/` knows nothing about page copy, and sections never touch Three.js. They meet only in `timeline.ts`, through section ids.

## 12. Needed from Anis

None of this blocks stages 9 and 10.

- **WhatsApp:** the work number.
- **Project pages:** images and a few rough sentences for each of the three, in `assets-source/projects/<name>/`. That folder stays out of git. The site uses smaller copies.
- **Links** to the live websites.
- **How it works:** what help is there after launch?
- **Text to approve:** the Privacy page.
- **Instagram and LinkedIn** addresses.
- **A scroll test** on a real iPhone and a real Android phone after stage 9.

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
- Orange only for the logo chevron, eye spots, links, focus outlines and the View circle in Work.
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
