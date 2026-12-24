import { services } from "@/content/site";

/**
 * Three moments in very large type. On wide screens the text changes sides and
 * the moth crosses between them. On upright screens it waits in the lower part
 * while the moth flies above it. The space at the end lets the moth fly out
 * before How it works comes in.
 */
export function Services() {
  return (
    <section id="services" className="px-gutter pb-16 beside:pb-[55svh] stacked:pb-[41svh]">
      {services.items.map(({ id, name, line, kinds }, index) => (
        <div
          key={id}
          id={id}
          className="py-12 beside:flex beside:min-h-[80svh] beside:w-1/2 beside:flex-col beside:justify-center beside:py-0 beside:even:ml-auto beside:even:pl-8 stacked:h-[84svh] stacked:pt-0 stacked:pb-[10svh] stacked:first:h-[114svh]"
        >
          <div data-release data-quiet className={`w-fit stacked:sticky ${index === 0 ? "stacked:top-[53svh]" : "stacked:top-[62svh]"}`}>
            {index === 0 && (
              <h2 data-leave className="type-title mb-10 beside:mb-8 stacked:mb-6">
                {services.title}
              </h2>
            )}
            <h3 className="text-[clamp(3.5rem,11.2vw,12rem)] leading-[0.9] font-medium tracking-[-0.045em] beside:text-[clamp(3.5rem,9.6vw,11rem)]">
              {name.split(" ").map((word) => (
                <span key={word} data-leave className="beside:block">
                  {word}{" "}
                </span>
              ))}
            </h3>
            <p
              data-leave
              className="mt-6 max-w-[24em] text-[clamp(1.1875rem,1rem+0.75vw,1.75rem)] leading-[1.3] tracking-[-0.015em] text-balance lg:mt-9"
            >
              {line}
            </p>
            <ul data-leave className="mt-5 flex max-w-[34rem] flex-wrap gap-x-6 gap-y-1.5 font-mono text-xs tracking-[0.04em] text-muted uppercase lg:mt-7">
              {kinds.map((kind) => (
                <li key={kind}>{kind}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </section>
  );
}
