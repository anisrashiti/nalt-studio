import { RevealText } from "@/components/motion/RevealText";
import { SectionTitle } from "@/components/motion/SectionTitle";
import { about } from "@/content/site";

/**
 * The text holds still at the left, or below on upright screens, while the moth
 * hovers beside it. A link to About ends half a screen in, just after RevealText
 * has lit the last line.
 */
export function About() {
  return (
    <section id="about" className="moving:-scroll-mt-[50svh] moving:h-[200svh]">
      <div
        data-release
        className="flex flex-col justify-end px-gutter py-16 moving:sticky moving:top-0 moving:h-svh lg:py-24 beside:justify-center beside:max-lg:pt-18 beside:max-lg:pb-4 stacked:[@media(height<40rem)]:pb-8"
      >
        <div data-quiet data-leave="#about" className="max-w-[60rem] beside:max-w-[47%]">
          <SectionTitle>{about.title}</SectionTitle>
          <RevealText
            section="#about"
            className="mt-6 space-y-5 text-[clamp(1.375rem,0.95rem+1.75vw,2.5rem)] leading-[1.18] tracking-[-0.025em] text-pretty lg:mt-8 lg:space-y-7 beside:max-lg:mt-3 beside:max-lg:space-y-3 beside:max-lg:text-lg"
          >
            {about.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </RevealText>
        </div>
      </div>
    </section>
  );
}
