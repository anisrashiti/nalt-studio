import { work } from "@/content/site";

/**
 * The title is the largest type on the page, so it is clear that something new
 * starts here. The space above it lets About leave first, and is also where a
 * link to Work ends: with the title and the first projects on screen.
 *
 * Names only for now. Every row answers to the mouse, but without a link it has
 * no pointer, no arrow and no focus, so it does not promise a click.
 *
 * On large screens the section runs out to the corner letters: its sides are
 * theirs, not the page gutter. On upright screens it starts a little early, in
 * the empty foot of About, so the screen is never bare while the moth leaves.
 */
export function Work() {
  return (
    <section id="work" className="overflow-x-clip px-gutter pt-[25svh] pb-24 lg:px-6 lg:pb-40 landscape:pt-[30svh] stacked:-mt-16">
      {/* On narrow screens with enlarged text, the width of the screen is the limit. */}
      <h2
        data-quiet
        data-leave="title"
        className="w-fit text-[max(22vw,min(7rem,36vw))] leading-[0.8] font-medium tracking-[-0.04em]"
      >
        {work.title}
      </h2>
      <ul data-edge-list className="mt-8 lg:mt-10">
        {work.projects.map(({ name, label }) => (
          <li key={name} data-arrive className="group">
            <div data-leave="edge" className="work-row border-b border-line group-first:border-t">
              <div className="work-shift flex flex-col gap-2 py-6 md:flex-row md:items-baseline md:gap-6 lg:gap-3 lg:py-0">
                <h3
                  data-quiet
                  className="work-name text-[clamp(2.375rem,6.1vw,7.25rem)] leading-[1.02] font-medium tracking-[-0.04em] lg:pr-[0.04em] lg:leading-[1.25]"
                >
                  {name}
                </h3>
                <p className="work-label font-mono text-sm tracking-[0.04em] text-muted uppercase">{label}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
