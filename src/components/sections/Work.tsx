import Image from "next/image";
import { CharacterTitle } from "@/components/motion/CharacterTitle";
import { PictureTrail } from "@/components/motion/PictureTrail";
import { work, type Project } from "@/content/site";

/**
 * The title is the largest type on the page, so it is clear that something new
 * starts here. The space above it lets About leave first, and is also where a
 * link to Work ends: with the title and the first projects on screen.
 *
 * With a mouse, the rows are names only and PictureTrail shows their pictures.
 * On touch screens every row shows its own. Those are light and tall, so they do
 * not fade like the text but dissolve under a dark edge before they reach the
 * menu. It waits behind the title and then sticks to the top of the screen. The space below them lets the last
 * one leave before the moth comes back.
 *
 * On large screens the section runs out to the corner letters: its sides are
 * theirs, not the page gutter. On upright screens it starts a little early, in
 * the empty foot of About, so the screen is never bare while the moth leaves.
 */
export function Work() {
  return (
    <section
      id="work"
      className="px-gutter pt-[25svh] pb-24 lg:px-6 lg:pb-40 landscape:pt-[30svh] touch:moving:pb-[40svh] stacked:-mt-16"
    >
      {/* On narrow screens with enlarged text, the width of the screen is the limit. */}
      <h2
        data-quiet
        data-leave="title"
        className="relative z-2 w-fit text-[max(22vw,min(7rem,36vw))] leading-[0.8] font-medium tracking-[-0.04em]"
      >
        <CharacterTitle>{work.title}</CharacterTitle>
      </h2>
      <ul
        data-edge-list
        className="mt-8 before:pointer-events-none before:sticky before:top-0 before:z-1 before:col-span-full before:-mx-gutter before:-mt-28 before:h-28 before:bg-linear-to-b before:from-background before:from-60% before:to-transparent mouse:before:hidden touch:before:block lg:mt-10 lg:before:-mx-6 lg:before:-mt-32 lg:before:h-32 lg:before:from-75% touch:landscape:grid touch:landscape:grid-cols-2 touch:landscape:gap-x-6"
      >
        {work.projects.map((project) => (
          <Row key={project.name} {...project} />
        ))}
      </ul>
      <PictureTrail projects={work.projects} view={work.view} />
    </section>
  );
}

/** The whole row is the link: the link covers it. A row without one does not promise a click. */
function Row({ name, label, picture, link }: Project) {
  const title = (
    <span className="inline-block transition-[opacity,translate] duration-250 ease-out group-data-active:opacity-33 moving:group-data-active:translate-x-5">
      {name}
    </span>
  );
  return (
    <li data-project={link ? "link" : ""} className="group relative cursor-default data-gone:pointer-events-none">
      <div data-arrive>
        <Line />
        <div
          data-leave="edge"
          data-row-text
          className="flex flex-col justify-center gap-2 py-6 md:flex-row md:items-baseline md:justify-between md:gap-6 mouse:min-h-[10vw] mouse:py-5 mouse:md:items-center mouse:lg:py-0 touch:landscape:flex-col touch:landscape:gap-2"
        >
          <h3
            data-quiet
            className="text-[clamp(2.375rem,6.1vw,7.25rem)] leading-[1.02] font-medium tracking-[-0.04em] lg:leading-[1.25]"
          >
            {link ? (
              <a
                href={link}
                target="_blank"
                rel="noopener"
                className="scroll-mt-44 scroll-mb-32 outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-signal"
              >
                {title}
                <span className="sr-only"> ({work.newTab})</span>
              </a>
            ) : (
              title
            )}
          </h3>
          {/* While it moves it lies above the link, so it lets the click through. */}
          <p
            data-quiet="muted"
            className="pointer-events-none font-mono text-sm tracking-[0.04em] text-muted uppercase transition-[opacity,translate] duration-250 ease-out group-data-active:opacity-33 moving:group-data-active:-translate-x-5"
          >
            {label}
          </p>
        </div>
      </div>
      {/* Lets a tap through to the link, which lies below it. */}
      <div data-arrive className="pointer-events-none relative mb-12 aspect-square bg-line mouse:hidden">
        <Image src={picture} alt="" width={880} height={880} sizes="(orientation: landscape) 50vw, 100vw" className="size-full" />
        {link && (
          <span
            aria-hidden
            className="absolute right-[4%] bottom-[4%] flex aspect-square w-[16%] max-w-24 items-center justify-center rounded-full bg-signal text-sm font-medium text-background md:text-lg"
          >
            {work.view}
          </span>
        )}
      </div>
      <div className="hidden mouse:group-last:block">
        <Line />
      </div>
    </li>
  );
}

/** Fades on its own, because on touch screens it is far from the text of the row before it. */
function Line() {
  return <div data-leave="edge" className="h-px bg-line" />;
}
