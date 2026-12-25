import { CopyEmail } from "@/components/frame/CopyEmail";
import { FadeIn } from "@/components/motion/FadeIn";
import { contact, site } from "@/content/site";

/**
 * The quiet end of the page. The rows above and below the sentence are always
 * equal, so it sits in the exact middle. The last row keeps room for the footer,
 * which shares this screen. "Copy email" fades in with the sentence it belongs
 * to. `lvh` because phones hide their bars on the way down.
 */
export function Contact() {
  return (
    <section id="contact">
      <FadeIn className="grid min-h-lvh grid-rows-[1fr_auto_1fr] justify-items-center px-gutter text-center">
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
        <div className="row-start-3 flex flex-col items-center justify-between gap-4 pt-3 pb-footer">
          <div data-fade>
            <CopyEmail />
          </div>
          <p className="font-mono text-sm leading-normal text-balance text-text/80 lg:pb-5 lg:text-base">{contact.note}</p>
        </div>
      </FadeIn>
    </section>
  );
}
