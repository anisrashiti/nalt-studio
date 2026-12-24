import { SharpenRows } from "@/components/motion/SharpenRows";
import { work } from "@/content/site";

/** Names only for now, so the rows are not links and do not look like links. */
export function Work() {
  return (
    <section id="work" className="px-gutter pt-28 pb-24 lg:pt-36 lg:pb-40">
      <h2 data-quiet data-leave className="type-title w-fit">
        {work.title}
      </h2>
      <SharpenRows>
        <ul className="mt-10 border-t border-line lg:mt-16">
          {work.projects.map(({ name, label }) => (
            <li key={name} data-leave className="work-row border-b border-line">
              <div className="work-shift flex flex-col gap-2 py-6 md:flex-row md:items-baseline md:gap-6 lg:py-7">
                <h3
                  data-quiet
                  data-sharpen
                  className="work-name text-[clamp(2.375rem,6.1vw,7.25rem)] leading-[1.02] font-medium tracking-[-0.04em]"
                >
                  <span className="work-sharp">{name}</span>
                  <span aria-hidden className="work-blur">
                    {name}
                  </span>
                </h3>
                <p className="work-label font-mono text-xs tracking-[0.04em] text-muted uppercase">{label}</p>
              </div>
            </li>
          ))}
        </ul>
      </SharpenRows>
    </section>
  );
}
