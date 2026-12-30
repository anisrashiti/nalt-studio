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

> **Replaced on 23 December 2026.** The camera path described in Stages 3 to 6 and its screenshots no longer match the site. See "The flight" at the end.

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

## The flight (23 December 2026)

Anis reviewed the build: the moth stayed in one place while the camera zoomed into it. The shot table in the plan is replaced. Now the camera holds still and the moth flies around the page.

**Contact sheets:** [desktop, 1440 by 900](build/flight/sheet-desktop.webp) and [phone, 375 by 812](build/flight/sheet-phone.webp). 16 evenly spaced frames each, with the measured width of the moth above every frame.

### What changed

- **One flight path per screen shape** in `src/scene/shots.ts`. A point gives the moth's place on screen, its distance, and yaw, pitch and roll. The path is stored as a share of the screen, so it keeps its shape on every screen size.
- **The camera is fixed.** It changes once, while the screen is black behind Work, because the landing needs a straight view of the logo.
- **Wing beat follows the real speed on screen:** measured 1.2 beats a second hovering and 2.8 travelling. Stopping halfway through a crossing brings it back to 1.2 while the moth hovers in place.
- **Desktop text has its own half of the screen.** Online stores moved to the right. "Online stores" and "Custom software" break over two lines, and the type is slightly smaller (9.6% of the screen width, was 11.2%).
- **Phone text holds low on the screen** for each service, and the moth flies in the space above it. Text fades out when its hold ends, so it does not cross the moth.
- **Shorter page:** the services stand 80% of a screen apart (was 105%), and About is 200% of a screen tall (was 260%). The page is 8,248 pixels to scroll at 1440 by 900, down from 9,779.
- **The opening text fades earlier**, so the moth can dive past it instead of hiding behind it.
- **The opening moth is slightly smaller:** 56% of the screen width, was about 65%. The still pictures and the share image were taken again to match.
- **Characters react faster in flight.** The rule that stops flicker made moving wings fade into the dark. Nothing changes while the moth hovers.
- **Text that has faded out no longer dims the moth.**
- New tool: `scripts/flight.mjs` makes the contact sheets and measures the moth from the real model.

### Measured width of the moth

The range covers one wing beat in each frame. Limits: 50 to 60% then 30 to 45% on desktop, 60 to 80% on phones.

| Frame | Desktop | Phone |
| --- | --- | --- |
| 1 | 54 to 56% | 66 to 70% |
| 2 | 38 to 42% | 68 to 72% |
| 3 | 39 to 43% | 68 to 72% |
| 4 | 37 to 41% | 70 to 75% |
| 5 | 39 to 42% | 63 to 67% |
| 6 | 34 to 37% | 66 to 69% |
| 7 | 41 to 45% | 68 to 71% |
| 8 | 41 to 45% | 67 to 70% |
| 9 | 37 to 41% | 63 to 68% |
| 10, 11 | No moth (Work) | No moth (Work) |
| 12 | 34 to 39%, entering | 62 to 68% |
| 13 | 37 to 42% | 61 to 65% |
| 14 | 38 to 42% | 55%, folding to land |
| 15 | 34%, landed | 34%, landed |
| 16 | The logo | The logo |

**Outside the limits:** only the landing on phones, where the moth has to fold down to the size of the chevron. On upright tablets the moth is roughly 45% of the width, judged from a screenshot at 768, because the phone limits would make it cover the text.

### Compared with dragonfly.com

Both pages were scrolled with the wheel, one frame every 180 pixels. Dragonfly's creature drifts behind the text, often cropped, and is gone after the About section. Ours stays whole and changes sides, so its route is easier to follow.

### Checks on the production build

| Check | Result |
| --- | --- |
| Contrast over the moth, 4.5:1 | **Passed:** lowest 9.5 at 1440 and 12.3 at 375, measured at 96 scroll positions each. It was 4.73 |
| Reduced motion | **Passed:** still picture, all text visible, no animation |
| No WebGL | **Passed** on desktop and phone. Fixed on the way: a service name slid under the logo on phones |
| Resize halfway, scroll back, reload halfway | **Passed:** the same position and pose, apart from the hover |
| Open `/#about`, `/#services`, `/#work`, `/#contact` | **Passed** |
| Rendering stops in Work and after the landing | **Passed:** 0 draw calls |
| 360, 390, 768, 1024, 1280, 1920 and a phone held sideways | **Passed:** no sideways scrolling, no console errors |
| Lint, typecheck, build | **Passed** |
| Mobile Lighthouse | **Passed:** 94, 97 and 98. Accessibility, best practices and SEO are 100. Largest contentful paint 0.8 s, layout shift 0. The build before this change scored 97, 98 and 96 in alternating runs. While other projects used the processor, both builds dropped to 71 to 81 |
| Firefox and WebKit | **Passed** in Playwright's Firefox and WebKit, desktop and phone size. WebKit on Windows runs at about 32 frames a second at 1440 and 62 at 375. Firefox logs one general notice about scroll effects |

### Known limits

- The moth passes behind faint text for a moment during take-off.
- On phones the email address passes under the logo while the footer scrolls in. This was already so before this change.
- Still untested on a real phone and in Safari on an Apple device.

## Stage 7: content order (23 December 2026)

**Contact sheets:** [desktop](build/stage-7/sheet-desktop.webp) and [phone](build/stage-7/sheet-phone.webp), 20 frames each.

The page now reads Opening, About, Work, What we do, How it works, Contact. The menus and the footer follow the same order.

### Review of the work from the planning chat

| Part | Decision |
| --- | --- |
| How it works | Kept as it was |
| Copy email | Kept, one fix. On a page without https the browser has no clipboard, so the button did nothing. It now says "Could not copy" |
| Contact text fading under the logo on phones | Kept. It fixes a known limit from the last round |
| Search data | Kept. Every value comes from the site's own copy, and Anis was already named as founder on the old site |
| Preview on port 3101 | Kept |

### Fixed on the way

- The copy button made Contact too tall for a phone held sideways, which pushed the landing off the screen. That layout is tighter now.

### Decisions

- The flight is cut into three parts: opening and About, the services, and the landing. The moth is away during Work and How it works. Stage 9 replaces this.
- WhatsApp, project pages and project links are left out, with no placeholders.

## Stage 8: the launch (23 December 2026)

**The launch in 8 frames:** [desktop, 1440 by 900](build/stage-8/sheet-desktop.webp) and [phone, 375 by 812](build/stage-8/sheet-phone.webp). The frames are evenly spaced over the first 87% of a screen of scrolling.

### What Dragonfly does

Watched every 60 pixels over the first two screens. Its body and legs are much brighter than its wings. The legs still hang down when it lifts off, and the branch falls out of the picture while the insect stays large.

### What ours does now

1. **Sits:** seen from the side and slightly from the front, nose to the upper right. Six feet hold the branch.
2. **Crouches:** the body sinks, the knees bend, the wings go up and the branch gives.
3. **Pushes off:** the legs stretch and kick the branch down. The wings stay up until the feet let go, because the near wing would hide the legs.
4. **Flies:** the wings open, the branch springs back, sheds bits of bark and drops away.

### How it is built

- **Legs** (`src/scene/legs.ts`): each leg bends at the knee so its foot stays on a fixed point of the branch, and stretches when the body moves away. In flight they tuck under the body.
- **One launch for both layouts** in `src/scene/shots.ts`. The moves are measured from where the moth sits, and phones use smaller ones.
- **The branch is placed under the sitting moth** on every screen, so the feet always meet it.
- **The black gap is gone.** The branch is drawn first and can no longer cover the moth.

### Decisions

- **Legs are 40% longer than on the model**, and slightly thicker and paler. At their real size the push does not show in characters.
- **The body and antennae are brighter and the wings dimmer** on the whole page, as the plan asks.
- **Half a screen of extra scrolling** between the opening and About gives the jump room. It is left out when there is no moving moth.
- **The opening text fades sooner**, before the moth crouches down into it.
- **The idle wing movement is smaller** while the moth sits. Before, it pushed the wing tip off the screen.
- The still pictures and the share image were taken again. The headline on the share image is smaller, so it does not cover the moth.
- `scripts/flight.mjs` can now photograph a part of the page.

### Measured width of the moth

| | Limit | Measured |
| --- | --- | --- |
| Desktop opening | 50 to 60% | 51% |
| Desktop, crouch and push | 30 to 45% | 41 to 48% |
| Desktop, in the air | 30 to 45% | 28 to 39% |
| Phone opening | 60 to 80% | 76 to 77% |
| Phone, crouch and push | 60 to 80% | 67 to 75% |
| Phone, in the air | 60 to 80% | 49 to 64% |

Outside the limits: for a moment after the jump the moth is seen from the side with its wings one above the other, so it is narrow but tall. In the crouch on desktop it is up to 3 points over.

### Checks on the production build

| Check | Result |
| --- | --- |
| Lint, typecheck, build | **Passed** |
| Contrast over the moth, 4.5:1 | **Passed:** lowest 10.4 at 1440 and 14.6 at 375, from the opening to the end of About |
| Reduced motion, no WebGL | **Passed.** Fixed on the way: without WebGL, the space for the launch left an empty stretch |
| Scroll back, reload and resize in the middle of the jump | **Passed:** the same pose |
| 360, 768, 1024, 1280, 1920 and a phone held sideways | **Passed:** no sideways scrolling, no console errors. Fixed on the way: on a phone held sideways the headline started half faded |
| Rendering stops in Work | **Passed:** 0 draw calls |
| Smoothness of the launch | Desktop: median 8.4 ms a frame, 95% under 17. Phone size with a 4 times slower processor: median 25 ms. The build before the launch, in alternating runs, took 17 to 50 |
| Mobile Lighthouse, 90 or higher | **Not passed today:** 70 and 71. The computer was at 96% load from other programs, and the build before the launch also scored 71 in alternating runs. Accessibility, best practices and SEO are 100, largest contentful paint 0.8 to 1.0 s, layout shift 0. It needs another run on a quiet computer |

### Known limits

- Not tested on a real phone or in Safari on an Apple device.
- After the launch the moth follows the old route. Stage 9 replaces it.

## The quiet ending, before stage 9

Anis approved the launch and asked for a minimal ending in place of the moth turning into the logo.

**Pictures:** the last screen on [desktop](build/ending/last-desktop.webp), [phone](build/ending/last-phone.webp) and [a phone held sideways](build/ending/last-phone-sideways.webp). The moth leaving on [desktop](build/ending/leaving-desktop.webp) and [phone](build/ending/leaving-phone.webp).

### What changed

- **Contact is one screen:** the sentence in the exact middle, a muted "Copy email" below it, and nothing else. The sentence fades in once.
- **The footer shares that screen.** It is small and muted, level with the L and T on large screens. Where it needs more room it follows below.
- **The moth leaves for good** after Custom software, out through the top right, nose first.
- **Removed:** the landing, the big wordmark, the travelling letters, the extra scroll length, and the code that only served them.

### Decisions

- **The footer no longer repeats the email**, on any page. On the homepage it would show twice on one screen, and Privacy has it in its text. The 404 page links to Contact.
- **More room after Custom software,** about 40% of a screen. Without it, How it works came in while the moth was still flying out.
- **Contact is as tall as the phone screen with its browser bars hidden,** so the sentence is in the middle at the end of the scroll. If the menu's Contact link is used while the bars show, it sits slightly lower.
- **WhatsApp** will go in the menu and the footer once there is a number, not in the middle.

### Checks on the production build

| Check | Result |
| --- | --- |
| Lint, typecheck, build | **Passed** |
| Sentence in the middle at the end of the scroll | **Passed:** within half a pixel at 1920, 1440, 1024, 768, 390, 375, 360, 844x390 and 667x375 |
| Footer never overlaps | **Passed.** At 320 wide it needs one more row and follows below, so there the sentence ends 36 pixels above the middle |
| Menu link to Contact, opening `/#contact`, scrolling back up, resizing | **Passed** |
| No rendering in How it works or Contact | **Passed:** 0 draw calls |
| Reduced motion, no WebGL, no script | **Passed:** the sentence is there from the start without its fade when motion is reduced or scripts are off |
| Keyboard focus and 44 pixel tap targets | **Passed** |
| Sideways scrolling, console errors | **None** |

Not run again: mobile Lighthouse, because the computer was at full load. Not tested: a real phone, where the browser bars matter for the exact middle.

## Mobile loading speed (24 December 2026)

The live site scored 71 to 79 on mobile Lighthouse. Largest contentful paint was fine; the main thread was blocked for too long.

### Result

Five runs each, taken in turns on the same computer, with Lighthouse 13.9.1 and its standard phone settings. The moth loaded in all fifteen.

| Median of five | Live site | Before, local | After, local |
| --- | --- | --- | --- |
| Performance score | 73 | 74 | **91** |
| All five scores | 73, 71, 73, 73, 75 | 74, 71, 74, 72, 74 | 90, 89, 91, 91, 93 |
| Total blocking time | 1,662 ms | 1,627 ms | **387 ms** |
| Largest contentful paint | 0.93 s | 0.77 s | 0.80 s |
| Layout shift | 0 | 0 | 0 |

Other programs kept the computer busy, with a median load of 75 to 98%. The scores should be higher on a quiet one.

### What blocked the page

Lighthouse multiplies every task by four and counts what passes 50 ms, so each task over about 12 ms costs points. Loading the moth was about ten such tasks in a row: starting Three.js, reading the model, growing the fur and the branches, opening WebGL, compiling shaders and the first draws. That was a little over half of all blocking. The rest was React and Next.js, and all scroll effects being set up in one go.

This also explains the 99 on localhost. Older saved runs of nearly the same code scored 94 to 99 when Lighthouse rated the computer's speed at about 3,000, and 72 to 75 when it rated it at 1,300 to 2,000. Many tasks sat just around the limit.

### What changed

- **The 3D scene runs in a web worker.** Loading and drawing no longer happen on the page's main thread, also while scrolling.
- **Each scroll effect starts in a turn of its own.**
- **Where a worker cannot use WebGL,** the same code runs in the page as before.
- **When the moth has left, it stops on an empty frame,** so coming back never shows an old picture.

### Checks on the production build

| Check | Result |
| --- | --- |
| Lint, typecheck, build | **Passed** |
| The opening, old and new side by side | **Passed:** 0.5% of pixels differ at 1440 and 0.2% at 390, from the idle movement |
| Six points along the scroll, desktop and phone | **Passed:** same place and pose. Only the wing beat differs |
| Chrome and Firefox in the worker, WebKit with the fallback | **Passed** |
| No WebGL, reduced motion, missing model | **Passed:** the still picture, no layout shift |
| Work, How it works, Contact | **Passed:** 0 draw calls |
| Reload halfway, `/#work`, resizing, Privacy and back, the last screen | **Passed** |

Not tested: Safari on an Apple device. Playwright's WebKit has no worker canvas, so it only covers the fallback. The live site gets this only when it is published.

## Stage 9: direction and the first garden (24 December 2026)

Desktop only, from the opening to Work. **[16 frames from the opening to Work](build/stage-9/sheet-desktop.webp)**, taken from the production build. The [frames of the direction test](build/stage-9/direction-test.webp) and [the garden with the moth hidden](build/stage-9/garden-only.webp).

Two small worker fixes came first, in their own commit, `cbed5dc`.

### What Dragonfly does

Scrolled 120 pixels at a time over the first three screens. The view swings around the insect, from behind it to its face and then above it. It goes from a small part of the screen to wider than the screen and back. Behind it are whole boughs with leaves, far dimmer than the insect, and they pass at different speeds.

### What ours does now

1. **Launch:** the crouch and the jump are as they were. The branch springs back and stays, and the leaves near it shake.
2. **Away:** the moth flies up to the right and gets smaller.
3. **Closer:** it turns round and comes back down towards the text, face first, and grows.
4. **Beside About:** nose towards the text, drifting slowly. Never flat from above.
5. **Away again:** it turns and leaves through the top right, getting smaller. Its dust stays behind and fades above the Work title.

The view follows more slowly and swings about 40 degrees in all, so near leaves, boughs and a far trunk slide past at different speeds.

### How it is built

- **One path decides everything** (`src/scene/path.ts`). The points only say where the moth is on screen and how far away. The nose, the bank and the movement of the view are worked out from that, so size and pose cannot disagree.
- **The garden** (`tree.ts`, `plantInk.ts`, `place.ts`): boughs, twigs and clusters of leaves at three distances, with grooves and knots in the bark, and veins and torn edges on the leaves.
- **`scripts/heading.mjs`** measures the nose against the real path.

### Decisions

- **The away pose:** nose up and to the side as planned, but with raised wings and a shallower beat. At other moments of the beat the wings turned into a line. 60 variants were compared.
- **Nearer parts of the moth are brighter,** and the head and antennae stay bright from every side.
- **Plants are darker right behind the moth,** so its outline stays clear.
- **The Work title and names now dim what is behind them,** like the other texts. Work itself looks the same.
- **The moth stays under about 45% of the width.** The plan allows 60% for a moment between two texts, but at that size it is taller than the screen.

### Done when, for this part

| Check | Result |
| --- | --- |
| Say closer, away or across for frames in random order | **15 of 15 right.** Judged by Claude, who also built it, so Anis should repeat it |
| Nose within 20 degrees of the path | **Passed:** 17.4 at most, every 18 pixels |
| Size follows the pose | **Passed:** every frame that grows shows the closer pose, and every frame that shrinks the away pose |
| A place with depth without the moth | **Passed** |

### Checks on the production build

| Check | Result |
| --- | --- |
| Lint, typecheck, build | **Passed** |
| Worker: normal, foreign stylesheet, cannot start, silent before and after it gets the canvas | **Passed:** the last one shows the still picture after 25 seconds, the two before it draw in the page |
| Contrast, 4.5:1 | **Passed:** lowest 6.9 at 1440 and 10.5 at 375, against the brightest pixel behind each text |
| Mobile Lighthouse, median of five | **Passed:** 100, in all five runs, with the moth loaded in each. The build before this stage also scored 100 in alternating runs, so the rise from 91 comes from a quieter computer. Total blocking time 64 ms, largest contentful paint 0.76 s, layout shift 0. Accessibility, best practices and SEO are 100 |
| Smoothness while scrolling | **Passed:** 8.3 ms a frame, 95% under 8.6, the same as before this stage |
| No drawing in Work, How it works and Contact | **Passed:** 0 draw calls |
| Scroll back, reload halfway | **Passed:** the same place, within 2% of the screen from hovering |
| Reduced motion, no WebGL | **Passed:** the still picture |
| 360, 390, 768, 1024, 1280, 1920 and a phone held sideways | **Passed:** no sideways scrolling, no console errors |

### Known limits

- **The still picture and the share image show the old branch.** Stage 10 replaces them, once phones have their garden.
- **Phones keep their old flight.** Their opening already shows the new tree.
- **The services on desktop keep the old flight** and have no garden yet.
- Not tested on a real phone or in Safari on an Apple device. The processor slowdown used for the phone test does not reach the worker, so it proves little about real phones.

## Work: new positions on large screens, 24 December 2026

Asked for by Anis between stages 9 and 10. Positions only, from 1024 pixels wide. Fonts, sizes, capitals, colours, the blur entrance and the hover are as they were.

- **Sides:** title, names and lines start 24 pixels from the left, and the lines end 24 pixels from the right, level with the corner letters.
- **Rows:** the name's line height sets the row height, so it grows with the name.
- **Corner letters:** L and T fade out just before the title reaches them and come back once the last line is above them.
- **Top of the screen:** title, rows and the orange fill are gone 84 pixels from the top. The A ends at 80.
- **Less motion:** these fades also run for visitors who asked for less motion. Nothing moves, and without them the rows would cross the letters.

| Check | 1024 | 1440 | 2000 |
| --- | --- | --- | --- |
| Row height | 79 | 111 | 146 |
| Smallest space between a tail and the line | 6 | 10 | 12 |
| Label after the name, measured from the visible letters | 10 to 16 | 10 to 17 | 11 to 19 |
| Something visible crossing a letter or the menu, every 6 pixels of scroll, normal and less motion | None | None | None |

- **Below 1024:** 390, 768 and 1023 have the same layout as before, and no pixel differs at six scroll positions each. The moth was hidden for this comparison.
- **Moth:** it still leaves through the top right, before the title reaches the upper half of the screen. Lowest text contrast up to Work at 1440 is 10.4:1.
- Lint, typecheck and build pass. Lighthouse was not run again.

Pictures: `docs/build/work-positions`.

## Calmer opening and two small details, 24 December 2026

Anis found the garden of stage 9 too complicated, "a whole video in the hero". Work was approved.

- **Garden removed:** the trunks, far trees, large leaves and pollen are gone. What stays is the moth, its one branch and its dust. The branch fades out before the About text arrives. The flight is unchanged.
- **Services:** one small line under each service says what kinds of things we build, in the style of the Work labels.
- **Contact:** one small line above the footer about the moth found in a computer in 1947. First 12 pixels and grey, which Anis could not see, so now 16 pixels (14 on phones) and lighter.
- **Stage 10 is dropped** from the plan, because it was the rest of the garden.

The wording of the new lines is a draft for Anis to confirm.

| Check on the production build | Result |
| --- | --- |
| Lint, typecheck, build | Passed |
| Lowest text contrast, whole page, 1440 and 375 | 5.5:1, on the new small lines |
| Sentence in Contact, distance from the exact middle | Under 1 pixel at 360, 390, 844x390, 1024 and 1440 |
| Sideways scrolling, console errors at those sizes | None |
| Mobile Lighthouse, three runs | 99, 100, 100 |

Pictures: `docs/build/calmer`.

## Clarity pass, part 1, 25 December 2026

Everything under Part 1 of [`CLARITY_PASS.md`](CLARITY_PASS.md) is built, in three commits plus one fix from the code review. Part 1B and Part 2 are not started.

**Before and after:** [Services and the way to How it works](build/clarity/services-desktop.webp), [short laptop](build/clarity/short-laptop.webp), [Work and Contact](build/clarity/work-and-contact.webp), [the moth on phones](build/clarity/phone-moth.webp), [phone page](build/clarity/phone-page.webp).

**Every half screen, final build:** [1440x900](build/clarity/page-1440x900.webp), [1366x650](build/clarity/page-1366x650.webp), [390x844](build/clarity/page-390x844.webp), [375x553](build/clarity/page-375x553.webp).

### Decisions

- **Short laptops:** wide screens lower than 760 pixels, not 720, get a smaller moth further up and to the right. At 1536x730, a common laptop window, the headline still covered its legs. Only the opening and the first moment after the jump differ.
- **Phone characters are 4 by 7 pixels,** were 5 by 9. The eye spots now read as rings, and the antennae and legs are separate. 3 by 5 was tried too, but there the characters turn into thin, dim lines.
- **Work on phones starts 64 pixels earlier,** and the moth leaves About a little more slowly. The page was nearly empty there too, up to 63% of the screen.
- **On short phones the services hold higher up,** so the longer text fits. The last line used to be cut off at 375x553.
- **The About text is fully lit slightly sooner,** because it is longer now.
- **The moth is darker behind the muted service lines.** Their contrast dropped to 3.4:1 at 1366x650, also before this pass.
- **Still pictures:** a new one for short laptops, and new ones for phones and large screens, without the old garden. The share image is unchanged.
- **The orange hover is kept for rows that contain a link,** so it comes back by itself in Part 2.

### Checks on the production build

| Check | Result |
| --- | --- |
| No more than half a screen without text or moth, every half screen at four sizes | **One picture over:** 54% at 390, one screen down, just before the About title comes in. About the same as before. The space around Contact is left out, as planned |
| Work does not react to the mouse | **Passed:** none of the five rows |
| "Copy email" never without its sentence | **Passed:** the same opacity at every step of 12 pixels, at 1440, 1366 and 390 |
| Text contrast, 4.5:1 | **Passed:** lowest 4.7, against the brightest pixel behind each text |
| Mobile Lighthouse, median of five | **Passed:** 93. The runs were 93, 99, 99, 74 and 87, with other programs keeping the computer busy. Largest contentful paint 0.8 s, layout shift 0, the other categories 100 |
| Smoothness on phones, old and new in turns | **Passed:** about 8 ms a frame for both, on this computer |
| Nose within 20 degrees of the path at 1366x650 | **Passed:** 16.6 at most |
| Less motion, no WebGL | **Passed:** all text is there, with the still picture |
| Sideways scrolling and console errors at 360, 375, 390, 768, 844x390, 1024, 1280, 1366, 1440 and 1920 | None |
| Lint, typecheck, build | Passed |
| Codex review | One real problem, fixed: with the keyboard, "Copy email" could be reached while still invisible |

Not tested: a real phone, and Safari on an Apple device.

## Clarity pass, part 1B: the landing, 25 December 2026

The two fixes left over from the review of Part 1 and everything under Part 1B of [`CLARITY_PASS.md`](CLARITY_PASS.md) are built. Part 2 is not started.

**The last screen:** [1440x900](build/landing/last-desktop.webp), [390x844](build/landing/last-phone.webp).

**The landing:** [desktop](build/landing/flight-desktop.webp), [phone](build/landing/flight-phone.webp), [close up at 1440](build/landing/close-up.webp).

### The two fixes

[After a click on About, and the old and the new share image](build/landing/about-and-share.webp).

- **About:** a link now ends half a screen further down, where all the text is lit. Checked by click, from the footer, from the privacy page and by opening `/#about`, at 1440, 1366, 768, 390 and 375.
- **Share image:** taken again from the current opening.

### The test with still pictures

[Three sizes of characters, at 1440 and 390](build/landing/character-sizes.webp), from 1.5 by 2.25 pixels in the top row to 3 by 4.5 in the bottom row. All three are clearly a moth. 2 by 3 was chosen: in the largest size the legs break up. The pose was then improved with larger wings and finer legs.

### Decisions

- **It stands on "Harvard".** The letters "arvar" are equally high and just wide enough for the feet. That is 52% along the line on large screens and about 69% on phones.
- **The moth is always 78 characters wide,** so its characters shrink with it, without steps. They are 2 by 3 pixels at the end on large screens and about 1.6 by 2.3 on phones.
- **Below 1024 pixels wide it is the phone size,** because the text is smaller there too.
- **The flight is counted back from the end of the page,** so the moth has always landed there, also when a phone hides its bars.
- **Contact holds still for half a screen.** The footer comes in at the end of that.
- **Links to Contact and "Start a project" end at the bottom of the page,** with the moth landed.
- **On phones held sideways, and in small windows,** there is no room for that. A link ends with the email in the middle, and the moth lands as you scroll on. Checked in 864 window sizes: the email is always clear of the menu.
- **With enlarged text on a narrow phone** "Harvard" moves to the second line. Nothing lands then, because the moth would cover the first line.
- **On phones the moth comes down along the right edge,** partly outside the screen and with its wings half folded, so that it stays clear of the email.
- **The text dips by two pixels** when the moth touches it. Scroll drives that too.

### Checks on the production build

| Check | Result |
| --- | --- |
| Feet touch the text at 360, 390, 768, 1024, 1440 and 1920 | **Passed:** no gap, and at most 4 pixels of the display touch a letter. Also at 1280, 1366, 1536, 2560, 375, 412, 320 and three sizes held sideways |
| Size when it sits | 90 by 75 pixels on large screens, about 70 by 58 on phones |
| No jump in either direction | **Passed:** the same place both ways. The size changes by less than 1% for every 6 pixels of scroll |
| Never crosses the email or "Copy email" | **Passed,** checked every 8 pixels of scroll on six phone sizes and every 24 to 48 on the others |
| Sentence in the exact middle | **Passed:** at most 0.4 pixels off. On screens too short for everything it ends higher: 13 pixels at 360x640, 57 at 375x553, 106 at 320x568 and 80 at 844x390 |
| At least 24 pixels under "Copy email" | **Passed:** 25 at least |
| How it works draws nothing | **Passed:** the moth comes in after its last step has faded |
| Landed after a reload, `/#contact`, the menu, "Start a project" and the End key | **Passed** at 1440 and 390 |
| Less motion, no WebGL | **Passed:** the still picture stands on the same letters at seven sizes, and all text is there |
| Smoothness against the opening | **Passed:** as smooth or smoother, also with the processor slowed down six times |
| Mobile Lighthouse, median of five | **Passed** with the laptop plugged in: 100, from runs of 100, 99, 100, 100 and 100. After the last small fixes the laptop ran on battery, at about half its speed: 85, and 96 with Lighthouse set to match that speed. Layout shift 0 |
| Text contrast, 4.5:1 | **Passed:** lowest 4.8. On "Harvard" the feet stand between the tall letters, without covering them |
| The rest of the flight | Looks the same as before, side by side at 1440 and 390 |
| Sideways scrolling and console errors | None |
| Lint, typecheck, build | Passed |
| Codex review, two rounds | Three real problems, all about small screens, all fixed: the email could end up under the menu on low screens, the same in small upright windows, and the moth could cover the first line when the text is enlarged. The last fix came after the second round, so Codex has not seen it |

### Open

- **Chrome sometimes crashed during the tests,** with a memory error inside the browser (0xC0000005). It happened several times in the script that measures the landing from many pictures, and once while the version from before the landing was only loading. Opening the new version about 290 times, and scrolling it 65 times, gave no crash. The cause is not known.
- Not tested: a real phone, Safari and Firefox.
- Nobody outside the project has seen the last screen yet, so "someone says: a moth sitting on the text" is still our own judgment.

## New copy and a new Work section, 28 December 2026

Everything in [`HANDOVER_COPY_AND_WORK.md`](HANDOVER_COPY_AND_WORK.md) is built. Anis approved the copy before it was built. The design of the Work title is a proposal that Anis has not seen yet.

**Before and after:** [the opening](build/copy-and-work/opening-before-after.webp), [Work comes in](build/copy-and-work/work-comes-in-before-after.webp), [the start of Work](build/copy-and-work/work-before-after.webp), [phone](build/copy-and-work/phone-before-after.webp).

**New:** [opening](build/copy-and-work/opening-desktop.webp), [Work](build/copy-and-work/work-desktop.webp), [a row under the mouse](build/copy-and-work/hover.webp), [the trail after a quick pass down the list](build/copy-and-work/hover-trail.webp), [phone](build/copy-and-work/phone.webp).

### Decisions

- **The Work title** is 317 pixels at 1440 and 112 on phones. On narrow screens with enlarged text it stops at 36% of the width, so it never runs off the screen.
- **The space above it** is 30% of the screen height on wide screens and 25% on upright ones. By the time the title comes in, the About text has gone. The flight is the same as before.
- **A link to Work ends with the title fully lit** and the first projects below it. The title starts to fade as soon as it goes higher than that, and is gone before it reaches the menu.
- **The rows fade in with a small part of their own,** `ArriveAtFoot`, which replaces `SharpenRows`. It sits on another element than the fade at the top, so the two cannot fight. It reads the height of the screen on every scroll, because phones change it when they show or hide their bars.
- **A link to Services ends 88 pixels earlier on wide screens.** On low ones, such as 1366x650, its title was already almost faded out under the menu. The live site had this before too.
- **On screens lower than 600 pixels the fade at the top is shorter,** so a phone held sideways can show more text at once.

### Checks on the production build

| Check | Result |
| --- | --- |
| Every approved line, letter for letter, on the page and in `src` | **Passed:** 14 of 14, and none of the replaced lines is left |
| A row more than 66 pixels into the screen is fully lit, both ways | **Passed:** the same value down and up at every step, at nine sizes. No blur anywhere |
| The same place at 1440x900 from above, from below and after a reload | **Passed:** the three pictures have no differing pixel |
| Title and rows gone before the N, the menu and the A. L and T gone before the title | **Passed** |
| The first project is visible when the title is in the middle | **Passed** at 1440, 1366, 1024, 768, 390, 375, 320 and 844x390 |
| Hover: all five rows turn orange | **Passed:** full colour after 0.12 seconds, 24 pixels to the right after 0.4. With less motion the colours change and nothing moves |
| A tap on a phone | **Passed:** nothing changes |
| Custom software text fits | **Passed:** 55 pixels to spare at 390x844, 38 at 375x553 and 13 at 320x568 |
| Menu and direct links to all four sections, seven sizes | **Passed:** they end in the right place, with the text lit |
| The moth lands on "Harvard" after scrolling, a reload, the menu and `/#contact` | **Passed** at 1440, 768 and 390, and the still picture stands there too |
| Less motion, no WebGL, no script | **Passed:** all text is there |
| Text contrast | **Passed:** 4.7 at the lowest, the same as the live site before |
| Sideways scrolling and console errors at eleven sizes | None |
| Lint, typecheck, build | Passed |
| Codex review, two rounds | Three real problems on small screens, all fixed: the row fade did not follow a phone's bars, a hovered row could make a narrow window 4 pixels too wide, and text vanished at once on screens lower than 300 pixels. The last fix came after the second round, so Codex has not seen it |
| Mobile Lighthouse, median of five, plugged in | **Passed, but only just:** 90, from runs of 93, 97, 90, 75 and 78, all with the computer at full speed at the start of the run. Two earlier sets gave 84 and 85 while other programs slowed the computer to less than half its speed. In turns with the version before this one, under the same load, the new version scored 91, 87 and 85 and the old one 84, 84 and 78, so this change did not make the page slower. Largest contentful paint 0.8 to 0.9 s, layout shift 0, the other categories 100 |

### Open

- Not tested: a real phone, Safari and Firefox.
- With the text of the browser set to twice its size, the word "Websites" is wider than a phone and the page scrolls sideways. This was so before, and Work is not the cause.
- **The titles of About, Services and How it works** kept their size, as asked. They are 51 pixels at 1440, next to 317 for Work.

## A new project list and pictures in Work, 28 December 2026

Everything in [`HANDOVER_WORK_HOVER.md`](HANDOVER_WORK_HOVER.md) is built. Anis chose the hover, after dennissnellenberg.com, and the five pictures. The sizes and the layout on touch screens are a proposal that Anis has not seen yet.

**With a mouse:** [a project with a link](build/work-hover/hover-link.webp), [between two projects](build/work-hover/hover-between.webp), [a project without a link](build/work-hover/hover-no-link.webp).

**On touch screens:** [phone](build/work-hover/phone.webp), [tablet held sideways](build/work-hover/tablet.webp).

### Decisions

- **`PictureTrail` is new and our own code.** GSAP moves the picture, the circle and the word, each with its own delay. CSS lets them grow and shrink. These are separate boxes, because GSAP takes over the scale of everything it moves.
- **The curves are measured on the reference site:** the picture opens fast and settles, and closes slowly and then snaps shut. While it closes it still follows the mouse, as it does there.
- **The picture stays inside the window** and at least 96 pixels from the top. A light picture behind the menu would make the menu hard to read. Near an edge the mouse is therefore not in the middle of the picture.
- **A row that has faded out at the top cannot be clicked,** so nobody opens a site by clicking on empty black.
- **Touch screens show the picture in every row.** It does not fade like the text, or it would be faint while most of it is still on the screen. It dissolves under a dark edge that sticks to the top.
- **The "View" circle on touch screens** stands in the plain corner of the picture, so it never covers the screenshot.
- **In landscape, touch screens get two columns,** phones included. One square picture would be higher than the screen.
- **Below the last picture there is 40% of a screen of black on touch screens.** Without it, the moth would come back behind the picture.
- **No arrow.** The word "View" and the pointer say the same.

### Checks on the production build

| Check | Result |
| --- | --- |
| Five projects in the right order, the old two gone from `src` | **Passed** |
| The movement next to the reference site | **Passed:** the picture is there after about 0.6 seconds and the circle after 0.35, it opens and closes in 0.4, and the strip slides in 0.5 |
| The right picture in the right place: from every side, fast passes, back halfway, scrolling under a still mouse, past the end and back | **Passed:** 95 of 95 at five sizes. None is ever left behind |
| The whole row is the link, also on the moving label | **Passed:** 30 of 30 clicks and 60 of 60 taps. Rows without a link do nothing |
| New tab, `rel="noopener"`, read out by screen readers | **Passed** |
| Keyboard | **Passed:** the picture is in the focused row, with a visible outline. 48 of 48 times the row was clear of the fade |
| Less motion | **Passed:** picture and strip change at once, the text fades and does not move |
| No script | **Passed:** names and links work, and touch screens show the pictures |
| Pictures load late | **Passed:** none before the visitor scrolls. Layout shift 0 |
| Names sharp and equally bright in both directions | **Passed** at five sizes |
| The start of Work | **Passed:** title and first line at the same pixel as on the live site before, at 1440x900, 390x844 and 844x390 |
| Menu and direct links | **Passed** at seven sizes |
| The moth lands on "Harvard" after scrolling, a reload, the menu, `/#contact` and in the still version | **Passed** at 1440, 768 and 390 |
| The moth and the pictures | **Passed:** never on the screen in the same place, at 390x844, 768x1024 and 844x390 |
| Text contrast | **Passed:** 4.7 at the lowest, as before |
| Sideways scrolling and console errors at eleven sizes | None |
| Lint, typecheck, build | Passed |
| Codex review, two rounds | Three real problems, all fixed: a picture opened with the keyboard stayed on the screen after scrolling away, faded rows could still be clicked, and the moving label swallowed clicks. Two more points did not hold up when tested. The label fix came after the second round, so Codex has not seen it |
| Mobile Lighthouse, median of five, plugged in | **Passed:** 100, from runs of 87, 100, 99, 100 and 100. Largest contentful paint 0.8 s, layout shift 0, the other categories 100 |

### Open

- Not tested: a real phone, Safari and Firefox.
- Links for Onyx Silver and Trapstarzz, when their sites are public. Each is one line in `src/content/site.ts`.
- With the text of the browser set to twice its size, phones still scroll sideways. This was so before, and Work is not the cause.

## Close-ups in Work, 28 December 2026

Anis found the screenshots too much like landing pages and chose close-ups of the same live sites. Only the five files in `public/work` and their names changed. This replaces the screenshots on a plain colour from the section above.

- **What they show:** the logo, ribbon and earring of Onyx Silver, a lamp above the word "Pearl" for Avea Lighting, the end of the Trapstarzz logo, the letters of Villa Ada over the pool, and the map of Punopak.
- **They are crops of the live sites.** Nothing is drawn or added, except the map credit in the Punopak picture: "© OpenMapTiles, data from OpenStreetMap".
- **New file names,** ending in `-detail`. With the old names, the image cache kept showing the old pictures. A picture that changes always needs a new name.
- **Open:** Onyx Silver shows its holiday homepage. It needs a new picture when that changes.

## Openings of Work and How it works, 29 December 2026

> **Replaced on the same day** by the section below.

Anis found that both titles looked the same as their content, and approved a new start for the two sections.

- **The idea:** the moth leaves through the top right corner just before both sections. What it leaves behind falls and settles into the title, in the moth's own characters. Scroll drives it, also backwards.
- **Only these two.** In About and Services the moth itself is on the screen, so their titles stay plain.
- **How it works is now a large title** with clear space above it, like Work. The size and place of the Work title did not change.
- **The title is still ordinary text** with a canvas drawn over it (`src/components/motion/CharacterTitle.tsx`). Screen readers read it, and without a script it is plain text.
- **Only the characters that change are drawn again.** Drawing all of them made scrolling on a slow phone clearly heavier.

### Checks on the production build

| Check | Result |
| --- | --- |
| Computer, tablet, phone upright and sideways | **Passed** |
| Less motion, no script, resizing, the menu link to Work | **Passed** |
| The moth still lands on "Harvard" | **Passed** |
| Sideways scrolling and console errors | None |
| Time per frame on a phone slowed four times, middle value | 19.7 ms in Work and 17.1 ms in How it works. The site before had 15.7 and 11 |
| Lint, typecheck, build | Passed |

### Open

- Not tested: a real phone, Safari and Firefox.
- Not run for this change: Lighthouse and a Codex review.

## One calm title for all four sections, 29 December 2026

Anis found the falling characters too flashy, liked the letters inside the words, and wanted About and Services to start the same way.

- **One component for all four:** `src/components/motion/SectionTitle.tsx` replaces `CharacterTitle.tsx`. The size is `type-section` in `globals.css`.
- **Nothing moves.** Every character stays in its place and brightens from a dot, from left to right. Once the title is there it stays, also when scrolling back.
- **A link to Services ends a little earlier than before,** so that on low screens the larger title is not already fading under the menu.

### Checks on the production build

| Check | Result |
| --- | --- |
| 1440x900, 1280x640, 768x1024, 390x844, 375x667, 320x568 and 844x390 | **Passed,** no sideways scrolling |
| Menu links, less motion, no script, resizing, the landing on "Harvard" | **Passed** |
| Console errors | None |
| Time per frame on a phone slowed four times, middle value of two runs, new and before | About 24 and 22 ms, was 16 and 15. Work 26 and 16, was 24 and 22. Services 15 and 12, was 9 and 9. How it works 12 and 10, was 46 and 24. The numbers vary a lot between runs |
| Lint, typecheck, build | Passed |

### Open

- Not tested: a real phone, Safari and Firefox.
- Not run for this change: Lighthouse and a Codex review.

## Stage 1 of the review: a faster moth and one format, 29 December 2026

Anis found that the moth took a while to appear, that About was badly structured, that the section names had no format, and that the type of a project should stand beside its name.

- **Why it was slow:** the scene waited for the whole page, then loaded, and then faded in over 1.4 seconds.
- **A still picture stands in.** There are five, for wide, low, almost square, tablet and phone screens, taken from the scene itself by `scripts/stills.mjs`. They are also what visitors without WebGL or with less motion see.
- **The model loads next to Three.js,** no longer after it.
- **Section names:** `src/components/sections/SectionTitle.tsx` replaces the titles in characters.
- **`scripts/stills.mjs` works one picture at a time.** With five scenes at once, Chrome sometimes crashed or never drew. The version before did the same.

### Loading, in seconds after opening the page

| | Before, live site | Now, live site |
| --- | --- | --- |
| A moth on the screen, computer | 3.1, fully visible | 0.3 to 1.0 |
| A moth on the screen, slow phone connection | 8.0, fully visible | 1.1 |
| The live moth, computer | 1.7, start of the fade | 1.1 to 2.8, the slowest was the first visit after publishing |
| The live moth, slow phone connection | not noted | 6.3 |

Measured on nalt.studio right after publishing commit 131b630.

### Checks on the production build

| Check | Result |
| --- | --- |
| 1920x1080, 1440x900, 1366x650, 1024x768, 768x1024, 390x844, 375x553 and 844x390 | **Passed,** no sideways scrolling, every section name 104 pixels from the top |
| The still picture lies on the live moth | **Passed** at 1920, 1440, 1366, 1024, 768 and 390 |
| Hover in Work, less motion, no script, no WebGL, `/#work`, the landing on "Harvard" | **Passed** |
| Mobile Lighthouse, three runs | 100 in all categories. Largest contentful paint 0.9 s, layout shift 0 |
| Lint, typecheck, build | Passed |
| Codex review, two rounds | Five real problems, all fixed: two in `scripts/stills.mjs`, About did not fit very low windows, the picture for the keyboard covered the label in Work, and exactly square windows got the wrong still picture. The last three fixes were checked in the browser, not reviewed again |

### Open

- **An older bug, also on the live site before this:** use the menu, open Privacy and go back. The address changes, but Privacy stays on the screen. The menu links change the address without telling Next.js.
- Not tested: a real phone, Safari and Firefox.

## Titles like DEPT, 30 December 2026

Anis rejected the small section names of stage 1 ("the way these sections are named is shit") and chose deptagency.com from three real sites.

- **New names:** Who we are, Selected work, What we build, How it works. Large, heavy and in capitals, see "Section names" in the plan.
- **What stands below is smaller,** so the title leads: the names of the services, and the statement in About.
- **The moth reaches Services a little earlier and lower,** so its wings do not touch the title.
- **On phones "Websites" keeps its distance from the title** while it scrolls in.

| Check | Result |
| --- | --- |
| Eight sizes from 375x553 to 1920x1080, and widths from 320 | **Passed,** no sideways scrolling, titles in the same place, no title cut off |
| Hover, keyboard, less motion, no script, no WebGL | **Passed** |
| Lint, typecheck, build | Passed |
| Mobile Lighthouse | 84 to 92 on a busy computer, the version before scored 76 and 83 minutes apart on the live site. To repeat on a quiet one. Accessibility 100, largest contentful paint 0.9 s, layout shift 0 |
| Codex review | No problems found. Two small spacing fixes came after it |

Still open: the older bug with Privacy and the back button, and a real phone, Safari and Firefox.

The titles went live in commit 4ed0977. On the live site: the same at 1440, 768 and 390, and mobile Lighthouse 95 and 95 on a quiet computer.

## Back to the titles in the characters of the moth, 30 December 2026

After seeing the DEPT titles live, Anis asked for the earlier titles with the letters N, A, L and T, and only the titles. Everything else from stage 1 stays: the fast moth, About in three parts, the labels beside the names.

- **`src/components/motion/SectionTitle.tsx` is back** with the names About, Work, Services and How it works, in the place the titles have had since stage 1. Archivo 800 is no longer loaded.
- **On phones and tablets the moth stays below the title of About** until the text leaves. It used to rise into it.
- **Short phones** get a slightly smaller title, and under 768 pixels high a film of their own, `short` in `shots.ts`, with the moth lower and further away.
- **An error is fixed** that came back with the old titles: opening Privacy made the hidden titles draw themselves without a width.

| Check | Result |
| --- | --- |
| Eight sizes from 375x553 to 1920x1080 | **Passed,** no sideways scrolling, titles in the same place |
| Scrolling through About and into Services at 375x553, 375x667, 390, 768, 1366 and 1440 | **Passed,** the moth does not cover a title |
| Hover, less motion, no script, no WebGL, resizing, Privacy and back | **Passed** |
| Lint, typecheck, build | Passed |
| Codex review, two rounds | Three real problems, all fixed and checked in the browser, the last two not reviewed again: a title was not drawn again when only its height changed, stayed English on a translated page, and stayed empty in browsers without font metrics such as Firefox 115 |
| Mobile Lighthouse, local | 95 and 97, and 89 and 95 after the last fixes. To repeat on the live site. Other categories 100, largest contentful paint 0.9 to 1.0 s, layout shift 0 |

Still open: after using the menu, Privacy and then back leaves Privacy on the screen (older bug). Not tested: a real phone, Safari and Firefox.
