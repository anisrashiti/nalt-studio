# Handover: new copy and a better Work section

Written 28 December 2026 by the planning chat, for the agent that builds it. **Built on 28 December 2026,** see the end of [`BUILD_LOG.md`](BUILD_LOG.md). It was written against commit `be55493` on `main`, which is what is live on https://www.nalt.studio.

## The job

1. Put in the new copy that Anis approved.
2. Fix three things in the Work section that Anis noticed on the live site.
3. Test it, push it to `main` and check it on the live site.

Read `CLAUDE.md` first. Where this file disagrees with `CLARITY_PASS.md` or `MOTH_REDESIGN_PLAN.md`, this file wins.

**Do not change** the flight of the moth, the landing at the end, the colours, the fonts, the order of the page, the project names and labels, the menu or the Privacy page.

## Part 1. Copy

Anis approved every line below. Use the words exactly. All of it lives in `src/content/site.ts`, except the text for the share image.

### Opening
- `opening.title`: There are enough average websites.
- `opening.line`: We make the other kind, in Prishtina. Websites, online stores and custom software.
- `opening.action`: Start a project (unchanged)

### About
1. Average happens when nobody asks questions. We ask a lot of them before we build anything.
2. Before we start, you know what we will build, what it costs and how long it takes.

### Services
The names and the small lines (`kinds`) stay the same. Only `line` changes.

| Service | New line |
| --- | --- |
| Websites | In a few seconds, people should know what you do and how to reach you. |
| Online stores | Buying should be easy. Customers browse, order and pay at any hour. |
| Custom software | Software should fit your company, not the other way around. When nothing ready-made fits, we build it. |

### How it works

| Step | Line |
| --- | --- |
| You write to us | Say what you need in your own words. A few sentences are enough. (unchanged) |
| We agree on a plan | We send you the plan, the price and the timing. Nothing starts until you say yes. |
| You see it take shape | We show you working versions along the way, while changes are still easy. |
| It goes live | We put it online and show you how to use it. It's yours. |

### Small texts
- `site.copyright`: © NALT Studio (no year)
- `search.description`: NALT Studio builds websites, online stores and custom software in Prishtina, Kosovo. You know the price and the timing before we start.
- `search.title`, the contact sentence, the 1947 note and the page not found text stay the same.

### Share image
- It shows the old headline. Take it again with `scripts/stills.mjs`. The headline must not cover the moth.
- Update `src/app/opengraph-image.alt.txt` to match: The NALT Studio homepage: a moth drawn in text characters above the words There are enough average websites.

### Rules for the words
- The tone is calm statements in simple English. No jokes and no sales talk.
- Write as "we". Never mention how many people work at NALT, and never suggest that there is a team.
- Do not mention clients abroad.

### Check after the change
- The new Custom software line is longer than the old one. On upright screens that text is held low on the screen, so check that all of it fits at 390x844, 375x553 and 320x568.
- The headline is shorter than before. Check that it breaks into balanced lines and still sits well beside the moth.

## Part 2. The Work section

Files: `src/components/sections/Work.tsx`, `src/components/motion/SharpenRows.tsx`, `src/components/motion/LeaveAtTop.tsx` and the "Work rows" part of `src/app/globals.css`.

### 1. Work must feel like a new section

**What Anis said:** the word "Work" is too small, and more than that, it does not show that a new section has started. It needs a different approach.

**What is wrong:** at 1440 wide the title is 51 pixels and the project names below it are 88. The heading is smaller than the things it introduces, so it reads like one more label.

**What to build** (the design is the planning chat's proposal, Anis has not seen it):
- Give Work an opening of its own. The word "Work" becomes the largest type on the page, about 22vw: roughly 315 pixels at 1440, and at least 7rem on phones. Same font, weight and ivory colour as now.
- It starts on the left edge of the list, in line with the names. Leave clear black space above it, so that About is finished before Work begins.
- The list follows closely. When the title is in the middle of the screen, the first project is already visible below it.
- It is still the `h2` of the section, and the word stays "Work".
- It scrolls with the page. No pinning and no letter animation.
- It must never overlap the moth, which leaves at the top right on wide screens and above the text on upright ones. It must be gone before it reaches the N, the menu or the orange A. `LeaveAtTop` already fades it between 150 and 84 pixels from the top. A title this tall may need a longer fade.
- The corner L and T fade out when `#work h2` comes in. Check that this still happens in time.

**Not allowed,** because it would copy Dragonfly: a section number, an orange title, a centred title, or small plus marks.

### 2. The names must react to the mouse

**What Anis said:** hovering over the projects does nothing, and it should work as on Dragonfly.

**Why it does nothing:** the hover already exists in `globals.css`, but only for rows that contain a link (`.work-row:has(a):hover`), and no row has a link yet. That was an earlier decision. Anis has now changed it: **every row reacts, with or without a link.**

**What Dragonfly does,** measured on dragonfly.com on 28 December 2026: the row fills with orange, the text turns black and the name moves a little to the right. It comes in very fast (0.12 seconds) and goes out slowly (0.6 seconds). The movement takes 0.4 seconds. The fast start is what makes it feel alive.

**What to build:**
- The whole row fills with `--color-signal`, from the left end of its line to the right end. The name and the label turn `--color-background`.
- The colour comes in over 0.12 seconds and goes out over 0.6. The name and label move right by 1.5rem over 0.4 seconds.
- Moving quickly down the list leaves a short trail of rows fading out.
- Mouse only: keep `@media (hover: hover) and (pointer: fine)`. Nothing changes on touch.
- With reduced motion the colours still change, but nothing moves.
- Rows without a link keep the normal cursor, get no arrow and cannot be focused, so they do not promise a click. When a row gets a link later, keyboard focus must show the same look.

### 3. No blur on the way down

**What Anis said:** the names should not be blurred while scrolling down. You should be able to see a little of what is coming, like a horizon. Scrolling back up into Work already looks right, and scrolling down should look the same.

**What happens now:** on the way down each name is blurred and faint until it has climbed from 98% to 58% of the screen height. So most of the lower half of the list cannot be read. On the way back up the names are already sharp, and only fade in over about 66 pixels at the top edge.

**What to build:**
- Remove the blur completely: `SharpenRows.tsx`, `data-sharpen`, the second copy of each name, and `--sharp`, `--edge`, `.work-sharp` and `.work-blur` in the CSS. Each name is then in the page once.
- Mirror the top edge at the bottom: a row fades from 0 to 1 over the first 66 pixels after its top edge enters the screen. After that it is fully sharp and fully lit.
- The name, the label and the line of a row fade together.
- Without a script and with reduced motion, all rows are simply visible.
- If you put this fade in `LeaveAtTop`, note that it already changes the opacity of the same rows at the top edge. The two must not fight, also after a reload in the middle of the list or a jump from the menu.

## Done when

**Copy**
- Every line matches this file, letter for letter, and none of the replaced lines is left anywhere in `src`.
- The share image shows the new headline.

**Work**
- Someone who scrolls from About to Work can tell at once that a new section has started.
- At 1440x900, a row that is more than 66 pixels into the screen has an opacity of 1 and no blur, in both directions. Two pictures at the same scroll position, one coming from above and one from below, look the same.
- With a mouse, every row turns orange and the text on it stays readable.
- On a phone, tapping a row does nothing.

**Everything**
- Checked at 390x844, 768x1024 and 1440x900, and also at 375x553, 320x568, 844x390 and 1366x650.
- Checked with reduced motion and without WebGL.
- No sideways scrolling and no errors in the console.
- The menu links to About, Work, Services and Contact end in the right place, and the text there is fully lit. A taller Work section moves everything below it.
- The moth still lands on the word "Harvard", after scrolling, from the menu, on `/#contact` and after a reload at the bottom.
- Build, lint and typecheck pass. The median mobile Lighthouse score of five runs is at least 90, with the laptop plugged in.

## Finish

1. Update the copy in `MOTH_REDESIGN_PLAN.md` and `CLARITY_PASS.md`, and the rules there for the entrance and the hover in Work, so that no file still asks for the old version.
2. Add an entry with pictures to `docs/BUILD_LOG.md`.
3. Commit everything, including this file, and push straight to `main`. No branch, pull request or preview link. A push goes live in about a minute.
4. Check https://www.nalt.studio itself, on desktop and phone sizes.
5. Tell Anis in plain, short words what changed and what could not be tested. Send pictures of: the opening, the start of Work, a hovered row, and Work on a phone.

## Not part of this job

These wait for Anis: links and pages for the projects, WhatsApp, and a test on a real iPhone or Android phone.

The titles of About, Services and How it works keep their size. If they look too small next to the new Work title, say so in the report and do not change them.
