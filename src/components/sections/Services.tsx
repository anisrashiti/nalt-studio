import { SectionTitle } from "@/components/motion/SectionTitle";
import { services } from "@/content/site";

/**
 * Three moments in very large type. On wide screens the text changes sides and
 * the moth crosses between them. On upright screens it waits in the lower part
 * while the moth flies above it, higher up on short phones so that all of it
 * fits. The moth flies out while How it works comes in below.
 *
 * On wide screens a link to Services ends a little early, so that on low ones
 * the title is not already fading out under the menu.
 */
export function Services() {
  return (
    <section id="services" className="scroll-mt-28 px-gutter pb-16 beside:pb-[16svh] stacked:-mb-[5svh] stacked:scroll-mt-0 stacked:pb-0">
      {services.items.map(({ id, name, line, kinds }, index) => (
        <div
          key={id}
          id={id}
          className="py-12 beside:flex beside:min-h-[80svh] beside:w-1/2 beside:flex-col beside:justify-center beside:py-0 beside:even:ml-auto beside:even:pl-8 stacked:h-[84svh] stacked:pt-0 stacked:pb-[10svh] stacked:first:h-[114svh]"
        >
          <div data-release data-quiet className={`w-fit stacked:sticky ${index === 0 ? "stacked:top-[min(53svh,100svh-18rem)]" : "stacked:top-[min(62svh,100svh-19rem)]"}`}>
            {index === 0 && (
              <SectionTitle data-leave className="mb-10 beside:max-lg:mb-4 stacked:mb-6">
                {services.title}
              </SectionTitle>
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
            <p data-quiet="muted" data-leave className="mt-4 type-body w-fit text-balance text-muted lg:mt-6">
              {kinds}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}
