import { SectionTitle } from "@/components/motion/SectionTitle";
import { services } from "@/content/site";

/**
 * Three moments, with names as large as those in Work. On wide screens the text
 * changes sides and the moth crosses between them. On upright screens it waits in the lower part
 * while the moth flies above it, higher up on short phones so that all of it
 * fits. The first one keeps its distance from the title of the section, so the
 * two never read as one. The moth flies out while How it works comes in below.
 */
export function Services() {
  return (
    <section id="services" className="scroll-mt-land px-gutter pb-16 beside:pb-[16svh] stacked:-mb-[5svh] stacked:pb-0">
      <SectionTitle data-leave>{services.title}</SectionTitle>
      <div className="pt-10 beside:pt-0 stacked:pt-0">
        {services.items.map(({ id, name, line, kinds }) => (
          <div
            key={id}
            id={id}
            className="py-12 beside:flex beside:min-h-[80svh] beside:w-1/2 beside:flex-col beside:justify-center beside:py-0 beside:even:ml-auto beside:even:pl-8 stacked:h-[84svh] stacked:pt-0 stacked:pb-[10svh] stacked:first:h-[114svh] stacked:first:pt-[22svh]"
          >
            <div data-release data-quiet className="w-fit stacked:sticky stacked:top-[min(62svh,100svh-19rem)]">
              <h3 className="text-[clamp(2.75rem,6.1vw,7.25rem)] leading-[0.95] font-medium tracking-[-0.04em]">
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
      </div>
    </section>
  );
}
