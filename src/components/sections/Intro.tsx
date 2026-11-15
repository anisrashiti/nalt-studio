import { Reveal } from "@/components/motion/Reveal";

/** Figma "02 · Intro". The last sentence is desktop only, as in the frames. */
export function Intro() {
  return (
    <section
      id="about"
      aria-label="About"
      className="px-5 pt-16 pb-[62px] md:px-7 md:pt-[100px] md:pb-[102px]"
    >
      <Reveal
        as="p"
        lines
        className="max-w-[15.91em] type-intro md:max-w-[19.375em]"
      >
        We design and build websites, stores and software for companies with{" "}
        <span className="text-signal">somewhere to</span>{" "}
        {/* Keeps the full stop attached to "go" when lines are split. */}
        <span className="whitespace-nowrap">
          <span className="text-signal">go</span>.
        </span>{" "}
        One small team, strategy to code.
        <span className="hidden text-text-muted md:inline">
          {" "}
          Find us in Prishtina, Kosovo.
        </span>
      </Reveal>
    </section>
  );
}
