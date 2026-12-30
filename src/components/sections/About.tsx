import { RevealText } from "@/components/motion/RevealText";
import { SectionTitle } from "@/components/motion/SectionTitle";
import { about } from "@/content/site";

/**
 * One statement, and the three things a client knows before the work starts.
 * It all holds still at the left, or below on upright screens, while the moth
 * hovers beside it. A link to About ends half a screen in, just after RevealText
 * has lit the last part.
 */
export function About() {
  const { title, statement, answer, promise } = about;
  return (
    <section id="about" className="moving:-scroll-mt-[50svh] moving:h-[200svh]">
      <div data-release className="flex flex-col px-gutter pt-land pb-16 moving:sticky moving:top-0 moving:h-svh squat:pb-5 stacked:pb-10">
        <SectionTitle data-leave="#about">{title}</SectionTitle>
        <div data-quiet data-leave="#about" className="mt-8 beside:my-auto beside:max-w-[47%] stacked:mt-auto">
          <RevealText section="#about">
            <p className="max-w-[14em] text-[clamp(1.625rem,1.1rem+1.7vw,3rem)] leading-[1.08] font-medium tracking-[-0.03em] text-balance squat:text-xl">
              {statement}
            </p>
            <p className="mt-4 type-body lg:mt-6 squat:mt-2 squat:text-[0.9375rem]">{answer}</p>
            <p className="mt-7 type-body text-muted md:mt-10 lg:mt-16 squat:mt-4 squat:text-[0.9375rem]">{promise.lead}</p>
            <ul className="mt-3 grid grid-cols-3 gap-x-4 lg:mt-4 lg:gap-x-6">
              {promise.points.map((point) => (
                <li
                  key={point}
                  className="border-t border-line pt-3 text-[clamp(1rem,0.85rem+0.6vw,1.375rem)] leading-[1.25] tracking-[-0.015em] text-balance squat:text-[0.8125rem]"
                >
                  {point}
                </li>
              ))}
            </ul>
          </RevealText>
        </div>
      </div>
    </section>
  );
}
