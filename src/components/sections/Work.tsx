import { SharpenRows } from "@/components/motion/SharpenRows";
import { work } from "@/content/site";

/**
 * Names only for now, so the rows are not links, do not look like links and do
 * not react to the mouse. The hover in globals.css waits for a row with a link.
 * On large screens the section runs out to the corner letters: its sides are
 * theirs, not the page gutter. On upright screens it starts a little early, in
 * the empty foot of About, so the screen is never bare while the moth leaves.
 */
export function Work() {
  return (
    <section id="work" className="px-gutter pt-28 pb-24 lg:px-6 lg:pt-36 lg:pb-40 stacked:-mt-16">
      <h2 data-quiet data-leave="edge" className="type-title w-fit">
        {work.title}
      </h2>
      <SharpenRows>
        <ul data-edge-list className="mt-10 border-t border-line lg:mt-16 lg:border-t-0">
          {work.projects.map(({ name, label }) => (
            <li key={name} data-leave="edge" className="work-row border-b border-line lg:first:border-t">
              <div className="work-shift flex flex-col gap-2 py-6 md:flex-row md:items-baseline md:gap-6 lg:gap-3 lg:py-0">
                <h3
                  data-quiet
                  data-sharpen
                  className="work-name text-[clamp(2.375rem,6.1vw,7.25rem)] leading-[1.02] font-medium tracking-[-0.04em] lg:pr-[0.04em] lg:leading-[1.25]"
                >
                  <span className="work-sharp">{name}</span>
                  <span aria-hidden className="work-blur">
                    {name}
                  </span>
                </h3>
                <p className="work-label font-mono text-sm tracking-[0.04em] text-muted uppercase">{label}</p>
              </div>
            </li>
          ))}
        </ul>
      </SharpenRows>
    </section>
  );
}
