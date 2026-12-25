import { CopyEmail } from "@/components/frame/CopyEmail";
import { FadeIn } from "@/components/motion/FadeIn";
import { contact, site } from "@/content/site";
import { LandedStill } from "@/scene/MothStill";

/**
 * The quiet end of the page. The rows above and below the sentence are always
 * equal, so it sits in the exact middle. The last row keeps room for the footer,
 * which shares this screen. "Copy email" fades in with the sentence it belongs
 * to. `lvh` because phones hide their bars on the way down.
 *
 * With the moth, the screen then holds still for half a screen of scroll while
 * the moth comes down and lands on the note. A link to Contact runs on to the
 * end of the page, so that it finds the moth landed.
 *
 * A phone held sideways, or a very narrow one with enlarged text, has no room
 * for all of this at once. The email comes first there: a link ends with the
 * sentence in the middle, and the note and the footer follow below.
 */
export function Contact() {
  return (
    <section
      id="contact"
      className="beside:before:block beside:before:h-[50svh] roomy:beside:-scroll-mt-[300svh] roomy:stacked:-scroll-mt-[300svh] stacked:before:block stacked:before:h-[50svh]"
    >
      <FadeIn className="grid min-h-lvh grid-rows-[calc(50svh-1rem)_auto_auto] justify-items-center px-gutter text-center roomy:grid-rows-[1fr_auto_1fr] beside:sticky beside:bottom-0 stacked:sticky stacked:bottom-0">
        <h2 data-fade className="row-start-2 text-lg leading-normal tracking-[-0.01em] lg:text-[1.375rem]">
          {contact.question}{" "}
          <span className="inline-block">
            {contact.invitation}{" "}
            <a
              href={`mailto:${site.email}`}
              className="py-3 underline decoration-signal decoration-1 underline-offset-[0.3em] transition-colors duration-200 hover:text-signal"
            >
              {site.email}
            </a>
          </span>
        </h2>
        {/* The gap is the height of the moth and at least 24 pixels of air. */}
        <div className="row-start-3 flex flex-col items-center justify-between gap-19.5 pt-3 pb-footer lg:gap-23">
          <div data-fade>
            <CopyEmail />
          </div>
          <Note />
        </div>
      </FadeIn>
    </section>
  );
}

/**
 * The story of the first bug. The moth lands on the word `foothold`: the middle
 * five letters of "Harvard" are equally high, and just wide enough for its feet.
 * [data-foothold] marks the spot, on the middle letter and as high as a small
 * letter is. The scene reads its place from the page, and the still picture
 * stands on it without a script. With enlarged text on a very narrow screen the
 * word is no longer in the first line, and then nothing lands on it.
 */
function Note() {
  const [before, after] = contact.note.split(contact.foothold);
  return (
    <p data-note className="isolate max-w-[60ch] font-mono text-sm leading-normal text-balance text-text/80 lg:pb-5 lg:text-base">
      {before}
      <span className="whitespace-nowrap">
        {contact.foothold}
        <span aria-hidden data-foothold className="relative -left-[3.5ch] hidden h-[1ex] w-0 min-[20rem]:inline-block">
          <LandedStill />
        </span>
      </span>
      {after}
    </p>
  );
}
