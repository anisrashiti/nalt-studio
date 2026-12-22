import { RevealText } from "@/components/motion/RevealText";
import { about } from "@/content/site";

/** The text stays in the lower half while the camera closes in on the head. */
export function About() {
  return (
    <section id="about" className="moving:h-[260svh]">
      <div className="flex flex-col justify-end px-gutter py-16 moving:sticky moving:top-0 moving:h-svh lg:py-24">
        <div data-quiet data-leave="#about" className="max-w-[60rem]">
          <h2 className="type-title">{about.title}</h2>
          <RevealText
            section="#about"
            className="mt-6 space-y-5 text-[clamp(1.375rem,0.95rem+1.75vw,2.5rem)] leading-[1.18] tracking-[-0.025em] lg:mt-8 text-balance lg:space-y-7"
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
