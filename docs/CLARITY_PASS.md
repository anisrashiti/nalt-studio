# Clarity pass

Written 24 December 2026. **Part 1 is built, and Anis approved the result on 25 December 2026.** The two fixes left over from its review and Part 1B, the landing, are built too. Anis approved them on 25 December 2026. They went live from `main` on 25 December 2026, before a test on real phones. Part 2 waits for material from Anis.

**Changed on 28 December 2026.** Anis approved new copy and a new Work section, see [`HANDOVER_COPY_AND_WORK.md`](HANDOVER_COPY_AND_WORK.md). The same day Anis chose a new project list and a hover with pictures, see [`HANDOVER_WORK_HOVER.md`](HANDOVER_WORK_HOVER.md). Both are built. The copy tables and the rules for Work below are updated to match.

**Goal.** A visitor on a laptop or a phone understands what NALT does, trusts it and is impressed by it.

Where this file and `MOTH_REDESIGN_PLAN.md` disagree, this file wins. The order of the page, the flight, the colours and the fonts stay as they are. The quiet ending stays too, with one addition: the landing in Part 1B.

## What a first-time visitor sees now

Checked on the dev build at 1440x900, 1366x650, 390x844 and 375x553.

| Part | Verdict |
| --- | --- |
| Opening | Works. The headline says what NALT does at once, and the moth is memorable |
| About | Weak. Its first sentence repeats the line in the opening |
| Work | The biggest problem. Five names, no pictures, no links, and nothing says who these clients are |
| Services | Clear, but the most useful words are the smallest on the page: 12 pixels, grey, capitals |
| How it works | Good. It does not say who owns the site or what happens after launch |
| Contact | Works. WhatsApp is still missing |

## Part 1. Build now

### Copy

The two lines about price and timing are promises. Anis confirmed on 25 December 2026 that they are always true, so use all the new copy below. The words in the last column are the ones Anis approved on 28 December 2026.

**About**

| Now | New |
| --- | --- |
| NALT is a small software studio in Prishtina, led by Anis Rashiti. | Average happens when nobody asks questions. We ask a lot of them before we build anything. |
| You talk directly to the people who build your project, from the first conversation to launch. | Before we start, you know what we will build, what it costs and how long it takes. |

The price promise is the strongest sentence on the site, and today it is near the bottom of the page.

**Services.** Change the title from "What we do" to "Services", so it matches the menu.

| Service | Sentence | Small line |
| --- | --- | --- |
| Websites | In a few seconds, people should know what you do and how to reach you. | Company sites, landing pages and catalogues |
| Online stores | Buying should be easy. Customers browse, order and pay at any hour. | Product pages, checkout, stock and orders |
| Custom software | Software should fit your company, not the other way around. When nothing ready-made fits, we build it. | Client portals, booking systems and internal tools |

**How it works**

| Step | Now | New |
| --- | --- | --- |
| You write to us | Say what you need in your own words. A few sentences are enough. | Unchanged |
| We agree on a plan | You know what we will build, what it costs and how long it takes before we start. | We send you the plan, the price and the timing. Nothing starts until you say yes. |
| You see it take shape | We show you working versions along the way, so you can still change things. | We show you working versions along the way, while changes are still easy. |
| It goes live | We put it online and show you how to use it. | We put it online and show you how to use it. It's yours. |

**Search result**

- Page title: "Websites, online stores and software in Prishtina | NALT Studio"
- Description: "NALT Studio builds websites, online stores and custom software in Prishtina, Kosovo. You know the price and the timing before we start."

**Opening**

- Headline: "There are enough average websites."
- Line below it: "We make the other kind, in Prishtina. Websites, online stores and custom software."

**Unchanged:** "Start a project", the contact sentence and, until Part 1B, the 1947 line.

### Page

1. **Small lines under the services.** Set them in Archivo, in sentence case, at the `type-body` size, in the muted colour. Render each as one sentence instead of a list of capitals.
2. **Work labels.** Raise them from 12 to 14 pixels. Keep their style. (Since 28 December 2026 they stand at the right end of the row.)
3. **Work hover.** A picture of the project follows the mouse over every row, with or without a link. Only a row with a link gets a pointer cursor, the orange "View" circle and keyboard focus. On touch screens every row shows its picture. The full rules are in section 8 of the main plan. (Changed on 28 December 2026. Before that, rows turned orange.)
4. **Empty scroll before How it works.** After "Custom software" the screen is almost empty for about one full screen, on desktop and phone. Shorten the space at the end of Services so that the How it works title comes in while the moth flies out. The moth must still leave without a jump.
5. **Contact.** "Copy email" is on screen before the sentence it belongs to. At 1440x900 this lasts for more than 100 pixels of scroll. Fade the two in together.
6. **Short laptops.** At 1366x650 the headline covers the lower half of the moth. Move the moth up and to the right, or make it smaller, when the screen is less than about 720 pixels high.
7. **Phones.** The moth is only about 45 characters wide at 390, so its antennae and eye spots get lost. Try smaller characters below 768 pixels and compare the two side by side. Keep the change only if the moth is easier to recognise and scrolling stays as smooth.

### Done when

- Screenshots every half screen at 1440x900, 1366x650, 390x844 and 375x553 show no stretch longer than half a screen without text or the moth. The empty space around the contact sentence is meant to be there and does not count.
- Every row in Work reacts to the mouse, and nothing there looks clickable unless it is.
- "Copy email" is never visible without its sentence.
- Text contrast is at least 4.5:1, and the median mobile Lighthouse score of five runs is at least 90.
- With less motion and without WebGL, the page still shows everything.
- Lint, typecheck and build pass.

Stop there and show Anis.

### Left over from the review, 25 December 2026

Part 1 is built. The planning chat reviewed it and found two things to fix before the landing:

1. **The About link hides the price promise.** After a click on "About", or on opening `/#about`, the first line of "Before we start, you know what we will build, what it costs and how long it takes" is almost invisible and the rest is not there at all, on desktop and phone. All of it is lit from 0.45 screens further down. A link to About must end where all its text is lit. The flight and the lighting while scrolling stay as they are.
2. **The share image** still shows the old branch and leaves. Take it again from the current opening.

The picture at 390 that is 54% empty is accepted.

## Part 1B. The landing

Asked for by Anis on 25 December 2026. Build it after Part 1, as its own stage.

**The idea.** The last screen stays black and almost empty. The moth comes back very small and lands on a short text that tells its story. In 1947 the real moth was taped to a page. Here it settles on the words.

This is not the landing that was dropped in stage 8. The moth is not part of the logo, and nothing on this screen is large.

### Text

Replaces the 1947 line, in the same place, font and size:

> In 1947, engineers at Harvard found a moth inside their computer. They taped it into the logbook and wrote: "First actual case of bug being found."

- The text ends on the quote. Never add a line that explains the joke or mentions this site: the visitor sees the moth sitting there and makes the link alone.
- The quote is the real one, from the logbook of the Harvard Mark II, which is in the Smithsonian. Do not change its words.
- Do not write that this is where the word "bug" comes from. Engineers used it before 1947.
- Do not name Grace Hopper. The logbook was probably not hers.
- Set it in balanced lines, at most about 60 characters wide.

### What happens

1. How it works stays without a moth.
2. As Contact scrolls in, the moth enters from the top right, already smaller than anywhere else on the page. It flies away from the viewer and shrinks as it goes.
3. It comes down on the right of the email sentence and never crosses it or "Copy email".
4. It lands on the top edge of the first line of the text, a little right of the middle. The feet touch the letters and the wings fold.
5. The text dips by one or two pixels under it, once.
6. Then it sits still, apart from a small movement of the wings now and then, as in the opening.

Scroll drives the flight, as everywhere else. Scrolling back up makes it take off again.

### Rules

- **Size when it sits:** about 90 pixels wide on large screens and 70 on phones. It is the only picture on the screen.
- **The email comes first.** The sentence stays in the exact middle at the end of the scroll, and stays the brightest thing on the screen.
- **Nothing else is added.** No branch, dust, glow, line or paper.
- **The moth stands on the real text.** Its last point is measured from the text on the page, so it fits at every width and after the fonts load.
- **Time to land.** It has landed when the page ends. If one screen of scroll is too short, Contact may hold for up to half a screen more. A menu click on Contact ends with the moth landed.
- **Short screens.** Keep at least 24 pixels between "Copy email" and the top of the moth. If it does not fit, the text and the footer follow below, as the footer already does at 320.
- **Less motion or no WebGL:** a still picture of the small moth sitting on the text.

### The hard part, so test it first

The characters are 6 by 10 pixels, so a moth of 90 pixels would be only 15 characters wide: a smudge. The characters have to get smaller together with the moth, about 2 by 3 pixels at the end.

Do not draw the whole screen with characters that small. Draw only a small area around the moth.

**Before building the flight,** make still pictures of the sitting moth on the text, at 1440 and at 390, with two or three character sizes. Choose the one that is clearly a moth. If none is, stop and show Anis.

### Done when

- Someone who sees only the last screen says "a moth sitting on the text".
- The feet touch the text at 360, 390, 768, 1024, 1440 and 1920, with no gap and no overlap with a word.
- The flight has no jump in either direction, and character size never changes in a visible step.
- The sentence is in the exact middle, as before.
- How it works still draws nothing. The last screen stays as smooth as the opening, and the median mobile Lighthouse score of five runs is at least 90.
- Reloading at the bottom and opening `/#contact` both show the moth landed.
- Lint, typecheck and build pass.

Stop there and show Anis.

## Part 2. Needs material from Anis

This part matters most. A studio is judged by its work, and the site does not show any yet.

1. **Links.** Avea Lighting, Villa Ada and Punopak link to their live sites since 28 December 2026. Onyx Silver and Trapstarzz follow when their sites are public. This needs only the addresses.
2. **A longer label for each project.** It keeps its place and style, and says who the client is:

   | Project | Label now | Label to fill in |
   | --- | --- | --- |
   | Onyx Silver | Online store | Online store for ... |
   | Avea Lighting | Website | Website for ... |
   | Trapstarzz | Website | Website for ... |
   | Villa Ada | Website | Website for ... |
   | Punopak | Custom software | Software for ... |

3. **Project pages,** as described in section 8 of the main plan, if they are still wanted now that Work shows pictures and links to the live sites.
4. **WhatsApp** in the menu and the footer.

## Questions for Anis

1. Does the client always know the price and the timing before you start? **Yes, always** (25 December 2026).
2. What does each of the five clients do, in a few words? When do Onyx Silver and Trapstarzz get a public address?
3. After launch, does the client own the site? **Yes:** the approved copy says "It's yours" (28 December 2026). Do you help if something breaks? Still open.
4. What is the WhatsApp number?
