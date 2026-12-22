import { services } from "@/content/site";

/** Three moments in very large type while the camera follows one wing. */
export function Services() {
  return (
    <section id="services" className="px-gutter pb-16 moving:pb-[30svh]">
      <h2 data-leave data-quiet className="type-title w-fit pt-24 lg:pt-32">
        {services.title}
      </h2>
      {services.items.map(({ name, line }) => (
        <div key={name} className="flex flex-col justify-end py-12 moving:min-h-[105svh] moving:justify-center">
          <div data-leave data-quiet className="w-fit">
            <h3 className="text-[clamp(3.5rem,11.2vw,12rem)] leading-[0.9] font-medium tracking-[-0.045em]">{name}</h3>
            <p className="mt-6 max-w-[24em] text-balance text-[clamp(1.1875rem,1rem+0.75vw,1.75rem)] leading-[1.3] tracking-[-0.015em] lg:mt-9">
              {line}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}
