import { CharacterTitle } from "@/components/motion/CharacterTitle";
import { howItWorks } from "@/content/site";

/** Four steps in order. On large screens each one starts further right, so the order shows without numbers. */
const INDENT = ["", "lg:ml-[14%]", "lg:ml-[28%]", "lg:ml-[42%]"] as const;

export function Process() {
  return (
    <section id="process" className="px-gutter pt-[20svh] pb-32 lg:pt-[25svh]">
      <h2
        data-leave="title"
        className="relative -ml-[0.045em] w-fit text-[32vw] leading-[0.88] font-medium tracking-[-0.025em] [word-spacing:0.08em] md:text-[15.2vw] md:tracking-[-0.04em]"
      >
        <CharacterTitle>{howItWorks.title}</CharacterTitle>
      </h2>
      <ol className="mt-10 lg:mt-20">
        {howItWorks.steps.map(({ name, line }, index) => (
          <li key={name} data-leave className={`border-t border-line py-8 lg:w-[58%] lg:py-12 ${INDENT[index]}`}>
            <h3 className="text-[clamp(1.875rem,1.3rem+2.3vw,3.75rem)] leading-[1.05] font-medium tracking-[-0.035em]">{name}</h3>
            <p className="mt-3 type-body max-w-[32em] text-balance lg:mt-5">{line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
