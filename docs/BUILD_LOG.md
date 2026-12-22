# Build log: moth redesign

Decisions and results per stage. Anis approved Stage 0 and asked for Stages 1 to 6 without stops on 22 December 2026. Screenshots are in `docs/build/`.

## Stage 1: the moth

**Result: passes.** It reads as a moth in all four views: furry thorax, plumed antennae, banded wings, orange eye spots. Compared side by side with dragonfly.com, the moth is larger and more detailed, and the branch and leaves give similar depth.

Screenshots: [opening](build/stage-1/opening-desktop.webp), [opening on a phone](build/stage-1/opening-phone.webp), [head](build/stage-1/head-desktop.webp), [wing](build/stage-1/wing-desktop.webp), [folded](build/stage-1/folded-desktop.webp).

- **Licence:** the file itself states CC BY 4.0 by Osian3D. Credit is in `public/models/CREDITS.md` and goes on the Privacy page.
- **Size:** 31.8 MB down to 434 KB with `scripts/build-moth.mjs`, which can be rerun. 24,064 triangles and one greyscale texture.
- **The wings fold cleanly.** Each wing has its own root bone, so the landing uses the real skeleton. No fallback was needed.
- **Fur is made in code:** 5,200 short strands on the thorax, head and abdomen. This fixed the model's weak spot.
- **Changed from the real animal:** antennae are 1.45 times larger and the eye spot rings are wider, because both are thinner than one character.
- **Character size:** 6 by 10 pixels on desktop and 5 by 9 on phones. The plan's starting sizes (7 by 11 and 6 by 10) lost the antennae.

## Stages 2 to 5: the page

**These four stages share one commit.** The film needs the real height of every section to place its camera, so the opening could not run until the other sections existed. I then checked each stage against its own "Approved when" line.

### Stage 2: opening

**Passes.** The headline says what NALT does, and the moth fills the space above and to the right.
Screenshots: [desktop](build/stage-2/opening-desktop.webp), [phone](build/stage-2/opening-phone.webp), [phone menu](build/stage-2/menu-phone.webp).

- The menu links have no bar behind them. Text fades out just before it reaches them instead.
- The phone menu is a native dialog, so the browser handles Esc, focus and the page behind it.

### Stage 3: About and services

**Passes.** One camera path runs from the opening to the wing tip. Every value depends only on the scroll position, so scrolling back, reloading halfway and opening `/#work` directly give the same picture.
Screenshots: [About](build/stage-3/about-desktop.webp), [About on a phone](build/stage-3/about-phone.webp), [Websites](build/stage-3/websites-desktop.webp), [Online stores](build/stage-3/online-stores-desktop.webp), [Custom software](build/stage-3/custom-software-desktop.webp), [Online stores on a phone](build/stage-3/online-stores-phone.webp).

- **Different from the plan:** the shots are sampled from a smooth curve inside one ScrollTrigger, not a chain of GSAP tweens. Tweens would make the camera slow down at every point.
- The shots live in `src/scene/shots.ts`, separate from `timeline.ts`, so they can be retuned without touching the logic.

### Stage 4: Work

**Passes.** Zero draw calls were counted while the Work section was on screen.
Screenshots: [hover](build/stage-4/work-hover-desktop.webp), [phone](build/stage-4/work-phone.webp).

- Names sharpen from left to right, like Dragonfly's rows.
- **Different from the plan:** rows stop at the corner letters instead of touching the screen edges. Otherwise names and the orange fill would run under the N, L and T.

### Stage 5: Contact

**Passes.** The last frame is the original logo artwork, not a copy. The travelling letters are 0.00 pixels away from their final place when they swap.
Screenshots: [landing](build/stage-5/landing-desktop.webp), [end](build/stage-5/end-desktop.webp), [landing on a phone](build/stage-5/landing-phone.webp).

- The N slides down the left margin before it grows, so it never crosses the email address.
- The moth is about 12 characters tall on a phone, so the landing is simpler there.
