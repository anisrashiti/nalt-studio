import { opening } from "@/content/site";
import { MothStill } from "@/scene/MothStill";

/** Below the opening, the page leaves half a screen of scroll for the moth to jump off its branch. */
export function Opening() {
  return (
    <section id="top" className="relative flex min-h-svh flex-col justify-end px-gutter pt-[46svh] pb-10 beside:mb-[45svh] stacked:mb-[45svh] lg:pt-32 lg:pb-24">
      <MothStill />
      <div className="relative">
        <h1
          data-quiet
          data-leave="early"
          className="w-fit max-w-[12.5em] text-[clamp(2.5rem,1.35rem+4.1vw,5.5rem)] leading-[0.98] font-medium tracking-[-0.04em] text-balance"
        >
          {opening.title}
        </h1>
        <div data-leave="early" className="mt-6 flex flex-col items-start gap-6 lg:mt-9 lg:flex-row lg:items-center lg:gap-10">
          <a
            href="#contact"
            className="flex min-h-13 items-center rounded-[2px] bg-text px-6 text-[1.0625rem] font-medium tracking-[-0.01em] text-background transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 lg:order-none"
          >
            {opening.action}
          </a>
          <p data-quiet className="-order-1 type-body max-w-[31em] text-balance lg:order-none">
            {opening.line}
          </p>
        </div>
      </div>
    </section>
  );
}
