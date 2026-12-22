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

## Stage 6: finish

**Two checks are open:** scrolling on a real phone, and Safari on a real Apple device. Every other check in section 10 passes on the production build.

Every section on the final build, in `docs/build/stage-6/`:

| | Desktop | Phone |
| --- | --- | --- |
| Opening | [view](build/stage-6/1-opening-desktop.webp) | [view](build/stage-6/1-opening-phone.webp) |
| About | [view](build/stage-6/2-about-desktop.webp) | [view](build/stage-6/2-about-phone.webp) |
| Websites | [view](build/stage-6/3-websites-desktop.webp) | [view](build/stage-6/3-websites-phone.webp) |
| Online stores | [view](build/stage-6/4-online-stores-desktop.webp) | [view](build/stage-6/4-online-stores-phone.webp) |
| Custom software | [view](build/stage-6/5-custom-software-desktop.webp) | [view](build/stage-6/5-custom-software-phone.webp) |
| Work | [view](build/stage-6/6-work-desktop.webp) | [view](build/stage-6/6-work-phone.webp) |
| Landing | [view](build/stage-6/7-landing-desktop.webp) | [view](build/stage-6/7-landing-phone.webp) |
| Contact | [view](build/stage-6/8-contact-desktop.webp) | [view](build/stage-6/8-contact-phone.webp) |
| Footer | [view](build/stage-6/9-footer-desktop.webp) | [view](build/stage-6/9-footer-phone.webp) |
| Privacy | [view](build/stage-6/privacy-desktop.webp) | [view](build/stage-6/privacy-phone.webp) |
| 404 | [view](build/stage-6/not-found-desktop.webp) | [view](build/stage-6/not-found-phone.webp) |
| Reduced motion | [view](build/stage-6/reduced-motion-desktop.webp) | [view](build/stage-6/reduced-motion-phone.webp) |
| No WebGL | [view](build/stage-6/no-webgl-desktop.webp) | [view](build/stage-6/no-webgl-phone.webp) |

### Decisions

- **Start-up is split into short steps.** The first mobile Lighthouse runs scored 72 to 76, because the first frame compiled the shaders, uploaded the texture and grew the fur in one go. Shaders now compile in the background where the browser allows it.
- **No graphics card means the still picture.** Drawn in software, the scene froze the page for over two minutes. The site now asks the browser first.
- **Smaller texture:** 1024 pixels instead of 1536. No visible difference in characters. The model is now 374 KB, not the 434 KB noted in Stage 1.
- **One still per screen shape** serves both reduced motion and no WebGL. `scripts/stills.mjs` takes them, and the share image, from the real scene.
- **The blurred project names are slightly stronger** (opacity 0.42, was 0.34), because Lighthouse measured them below 3:1.
- **The 404 and Privacy text is new.** The plan gave no wording. The Privacy text needs a check by Anis.
- **No Instagram or LinkedIn links**, because there are no addresses yet.

### npm security warnings

There were 8: 7 moderate (`minimatch` and packages that use it) and 1 critical (`cross-spawn`). `npm audit fix` cleared all of them without breaking upgrades. Only the lockfile changed. None remain.

### Section 10 checks

| Check | Result |
| --- | --- |
| Seven widths, no sideways scrolling | **Passed** on the homepage and Privacy |
| Mobile Lighthouse 90 or higher | **Passed:** 99, 96 and 95. Accessibility, best practices and SEO are 100. Without a graphics card: 100 |
| Largest contentful paint, layout shift | **Passed:** 0.8 s and 0 |
| Smooth scrolling on a real phone | **Not passed: not tested.** Needs Anis. In desktop Chrome at phone size with the processor slowed 4 times, 95% of frames took 25 ms or less and the worst took 67 ms |
| Page weight | Three.js with the scene code: 169 KB. Model: 250 KB. Whole page: 675 KB. All compressed |
| Keyboard, focus, tap targets | **Passed.** The corner N is drawn 36 pixels high, with padding that takes its tap area past 44 |
| Text contrast over the moth, 4.5:1 | **Passed:** lowest is 4.73, on "Websites" at 1440 |
| Reduced motion and WebGL off | **Passed** |
| Slow network | **Passed:** at 400 kbit/s the text shows after 1.4 s and the moth after about 16 s. A blocked model shows the still |
| Hidden tab | **Passed:** 0 draw calls. Simulated, not a real background tab |
| Resize and reload halfway, open `/#work` | **Passed:** same scroll position and pose |
| Chrome | **Passed** |
| Firefox | **Passed** in Playwright's Firefox |
| Safari and iOS Safari | **Not passed: not tested on an Apple device.** Playwright's WebKit on Windows works, but only at about 26 frames a second at 1440 |
| Lint, typecheck, build, console errors | **Passed.** The browser itself logs the 404 status on the 404 page |

Lighthouse needs a quiet computer. While another project was using the processor, the same build scored 72 to 75, and Lighthouse's own speed measure of the computer had dropped by half.

### Needed from Anis

- Instagram and LinkedIn addresses.
- A check of the Privacy text. "You can ask us to delete your messages" is a promise the studio has to keep.
- Approval of the opening line and the two About sentences.
- A scroll test on a real mid range phone, and one on an iPhone.
- Later: images and links for the five projects.
