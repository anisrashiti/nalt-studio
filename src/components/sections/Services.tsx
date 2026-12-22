"use client";

import { useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { services } from "@/lib/site";
import { useMediaQuery } from "@/lib/useMediaQuery";

/**
 * At 1440 the description sits to the right of the title, as in Figma.
 * "Custom software" is 677px wide at 96px and would run under that column,
 * so its description goes below the title instead and the row grows.
 */
const BELOW_TITLE = new Set<string>(["custom-software"]);

/**
 * Figma "03 · What we do".
 * Desktop: every row is dimmed until it is hovered (or reached with the
 * keyboard); it lights up while the pointer is on it and dims again after.
 * Mobile: all three rows fully shown, no interaction.
 */
export function Services() {
  const [hovered, setHovered] = useState<number | null>(null);
  // Keyboard focus lights a row up too, so it is not a mouse-only feature.
  const [focused, setFocused] = useState<number | null>(null);
  const active = hovered ?? focused;
  const interactive = useMediaQuery("(min-width: 768px)", true);

  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="svc px-5 pt-[60px] pb-16 md:px-7 md:pt-[calc(120*var(--su))] md:pb-[calc(152*var(--su))] lg:grid lg:grid-cols-[calc(372*var(--su))_minmax(0,1fr)]"
    >
      <Reveal>
        <h2 id="services-title" className="type-title">
          <span className="block">What we do</span>
          <span className="block text-text-muted">Three services</span>
        </h2>
      </Reveal>

      <Reveal>
        <ul className="mt-[16.5px] md:mt-8 lg:mt-0">
          {services.map((service, i) => {
            const isActive = i === active;
            const panelId = `service-${service.id}`;
            return (
              <li
                key={service.id}
                className="svc-row"
                data-active={isActive ? "" : undefined}
                data-layout={BELOW_TITLE.has(service.id) ? "below" : "beside"}
                onMouseEnter={interactive ? () => setHovered(i) : undefined}
                onMouseLeave={interactive ? () => setHovered(null) : undefined}
              >
                <div className="flex items-start">
                  <span className="svc-num type-label">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="svc-title type-service">
                    {interactive ? (
                      <button
                        type="button"
                        aria-expanded={isActive}
                        aria-controls={panelId}
                        onFocus={(event) => {
                          if (event.currentTarget.matches(":focus-visible")) {
                            setFocused(i);
                          }
                        }}
                        onBlur={() => setFocused(null)}
                        className="cursor-default text-left"
                      >
                        {service.title}
                      </button>
                    ) : (
                      service.title
                    )}
                  </h3>
                </div>

                <div id={panelId} className="svc-panel">
                  <div className="svc-panel-inner">
                    <p className="svc-desc type-lede">{service.description}</p>
                    <p className="svc-tags type-label text-text-muted">
                      {service.tags.join(" · ")}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}
