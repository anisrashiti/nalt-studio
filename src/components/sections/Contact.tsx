import { CopyEmail } from "@/components/frame/CopyEmail";
import { Wordmark } from "@/components/frame/letters";
import { contact, site } from "@/content/site";

/**
 * The end of the film. The wordmark is always real SVG in its final place; the
 * timeline only decides when each letter shows.
 */
export function Contact() {
  return (
    <section id="contact" className="moving:h-[320svh]">
      <div className="flex flex-col justify-between gap-20 px-gutter pt-28 pb-12 moving:sticky moving:top-0 moving:h-svh lg:pb-24 beside:max-lg:gap-3 beside:max-lg:pt-18 beside:max-lg:pb-4">
        <div>
          <h2 data-quiet data-leave="#contact" data-leave-below-lg className="w-fit text-[clamp(1.5rem,1.1rem+1.6vw,2.75rem)] leading-[1.1] font-medium tracking-[-0.03em]">
            {contact.title}
          </h2>
          <a
            data-quiet
            data-leave="#contact"
            data-leave-below-lg
            href={`mailto:${site.email}`}
            className="mt-3 block w-fit py-1 text-[clamp(2.125rem,11.2vw,4.5rem)] leading-[1.15] font-medium tracking-[-0.04em] underline decoration-signal decoration-[0.06em] underline-offset-[0.16em] transition-colors duration-200 hover:text-signal lg:mt-4 lg:text-[clamp(3rem,5.6vw,6.5rem)] beside:max-lg:mt-0 beside:max-lg:text-4xl"
          >
            {site.email}
          </a>
          <CopyEmail />
        </div>
        <Wordmark className="h-auto max-h-[52svh] w-full lg:max-h-[50svh] beside:max-lg:max-h-[42svh]" />
      </div>
    </section>
  );
}
