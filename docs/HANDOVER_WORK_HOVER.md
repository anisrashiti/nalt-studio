# Handover: the new project list and the picture hover

Written 28 December 2026 by the planning chat, for the agent that builds it. **Built on 28 December 2026.** Results and pictures are in [`BUILD_LOG.md`](BUILD_LOG.md).

## The job

1. Change the list of projects.
2. Replace the orange row hover with the hover from https://dennissnellenberg.com ("Recent work" on the homepage). Anis: "let's do it exactly like dennis's approach for the hovering concept".
3. Show the pictures on phones too, where there is no hover.
4. Test it, push it to `main` and check the live site.

Read `CLAUDE.md` first. This file wins over older documents, including the hover part of `HANDOVER_COPY_AND_WORK.md`. Everything else from that file stays: the big "Work" title, the space above it, and names that are sharp in both directions.

**Before you start:** the work from `HANDOVER_COPY_AND_WORK.md` is live (commit `e76b693`). This file and `public/work` are the only things not committed yet.

## 1. The projects

In `src/content/site.ts`, in this order:

| Name | Label | Picture | Link |
| --- | --- | --- | --- |
| Onyx Silver | Online store | `/work/onyx-silver.webp` | None yet, the store still has a password |
| Avea Lighting | Website | `/work/avea-lighting.webp` | https://avea-kappa.vercel.app |
| Trapstarzz | Website | `/work/trapstarzz.webp` | None yet, the site is still a preview |
| Villa Ada | Website | `/work/villa-ada.webp` | https://www.villaada.info |
| Punopak | Custom software | `/work/punopak.webp` | https://punopak.vercel.app |

- Mind Nexus Portal and Onyx Wholesale come off the list.
- Make the link optional in the `Project` type, so a link can be added later in one line. More projects will follow.
- Links open in a new tab with `rel="noopener"`, and screen readers are told that they do.
- The pictures are final: 880 by 880 pixels, each a screenshot of the live site on a plain background in that project's own colour, as on Dennis's site. The frame is part of the picture, so show the whole square and add no frame, shadow or rounded corners.
- For a project that is added later, make the picture the same way: one bold screen of the live site, 752 by 470 pixels, in the middle of a plain square of 880. For Trapstarzz, only use photos with a free licence. The one in the picture now is a public domain photo of the U.S. Navy.

## 2. The hover on computers

Look at Dennis's list first and move the mouse over it. Build the same behaviour with your own code. Do not copy his code, pictures or font.

**What happens there,** measured on 28 December 2026 in a window of 1440 by 900:

| Part | Behaviour |
| --- | --- |
| Picture | A square of 396 pixels (27.5% of the window width), centred on the mouse and lying over the list. It grows from 0 to full size in about 0.35 to 0.4 seconds and shrinks to 0 in about 0.4 when the mouse leaves the list |
| Following | The picture trails behind the mouse and needs about 0.6 seconds to catch up. The circle is faster, about 0.35. The word "View" is the fastest, about 0.25. This difference is what makes it feel soft |
| From row to row | The picture does not close. All pictures are in one tall strip behind the square, and the strip slides up or down to the next one in about 0.5 seconds, slow at both ends (`cubic-bezier(0.65, 0, 0.35, 1)`) |
| Circle | 79 pixels wide (5.5% of the window width), in one accent colour, with the word "View", in the middle of the picture. It grows and shrinks together with the picture |
| Hovered row | Its text fades to 33% and moves about 19 pixels, in about 0.25 seconds. The other rows do not change |

**What is different on NALT:**
- The circle is `--color-signal` and the word on it is `--color-background`.
- **The row no longer fills with orange.** The orange moves to the circle. Remove the old hover styles.
- On Dennis's site the name moves out to the left. On NALT the names start at the edge of the screen, so the name moves 1.25rem to the right, and the label the same distance to the left.
- The circle only appears on rows with a link. Onyx Silver and Trapstarzz show their picture without a circle and with the normal cursor, so they do not promise a click. When the mouse moves between a row with a link and one without, the circle grows or shrinks by itself.
- The label moves to the right end of the row, as on Dennis's site. That keeps it readable beside the picture more often.
- The rows become taller, about 10vw, so 144 pixels at 1440. Otherwise the picture covers too many names. The picture is 24vw, so about 346 pixels at 1440, and never taller than 60% of the window. These sizes are a proposal: adjust them a little if it looks better.

**Details that are easy to miss:**
- Only for `(hover: hover) and (pointer: fine)`.
- The picture and the circle never catch the mouse (`pointer-events: none`). The whole row is the link.
- When the page scrolls and the mouse stays still, the row under the mouse changes. The picture has to follow that, and close when the list has scrolled away.
- When the mouse enters the list, the picture starts at the mouse. It must not fly in from a corner or from where it was last time.
- The picture stays below the menu and the corner letters.
- With the keyboard, a focused row shows its picture in the middle of that row, and the focus outline stays visible.
- With reduced motion, the picture appears and changes at once, without growing, sliding or trailing. The text fades but does not move.
- Load the pictures when Work comes near, not at the start, so the opening does not get slower.
- The pictures are decoration here, because the name says the same: use an empty `alt`.
- The rule that the mouse never moves the moth still counts.

## 3. Phones and other touch screens

- Every row shows its picture under the name and label, as wide as the text column and square. Nothing is hidden behind a tap.
- Rows with a link are one large link. Give them a visible "View", in orange, because there is no hover to explain it.
- Rows without a link do nothing when tapped.
- Reserve the space for the pictures, so the page does not jump while they load.
- The fades at the top and the bottom edge were made for low rows. With a tall row, the picture must not become faint while most of it is still on the screen. Fade the text and the picture separately if needed.
- On wide touch screens, such as a tablet held sideways, use two columns if one square picture would fill the whole screen.

## Done when

- The list has the five projects, in this order, and the old two are gone from `src`.
- Side by side with Dennis's site, the hover feels the same: growing, trailing, sliding between projects, and shrinking.
- It stays smooth when the mouse moves fast over all five rows, enters from every side, leaves, and comes back halfway.
- Scrolling with the mouse on the list shows the right picture.
- No picture is stretched, cut off by the window in an ugly way, or left on the screen after leaving Work.
- Checked at 390x844, 768x1024 and 1440x900, and also at 375x553, 844x390, 1366x650 and 1920x1080.
- Checked with the keyboard, with reduced motion and without JavaScript. Without JavaScript, the names and links still work.
- Names are still sharp in both scroll directions, and the start of Work still looks the same.
- The page is taller on phones now. The menu links still end in the right place, and the moth still lands on the word "Harvard": after scrolling, from the menu, on `/#contact` and after a reload at the bottom.
- No sideways scrolling and no errors in the console.
- Build, lint and typecheck pass. The median mobile Lighthouse score of five runs is at least 90, with the laptop plugged in.

## Finish

1. In `CLAUDE.md`, change "the hovered Work row" in the orange rule to "the View circle in Work". Update the Work parts of `MOTH_REDESIGN_PLAN.md` and `CLARITY_PASS.md`: the list of projects, the hover, and the links.
2. Add an entry with pictures to `docs/BUILD_LOG.md`.
3. Commit everything, including this file and `public/work`, and push straight to `main`. No branch, pull request or preview link.
4. Check https://www.nalt.studio itself, on desktop and phone sizes.
5. Tell Anis in plain, short words what changed and what could not be tested. Send a short screen recording or three pictures of the hover, and one picture of Work on a phone.

## Not part of this job

- Separate pages for the projects.
- Links for Onyx Silver and Trapstarzz. They follow when those sites open.
- A test on a real phone.
