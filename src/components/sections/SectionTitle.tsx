import type { ComponentProps } from "react";

/**
 * The start of every section: a short, heavy title in capitals, always in the
 * same size and place. Nothing else on the page is this heavy, so it is clear
 * where a section begins, also next to the large names in Work and Services.
 * A link to a section ends with the title at --spacing-land from the top of the
 * screen, just before LeaveAtTop starts to fade it.
 */
export function SectionTitle({ children, className = "", ...props }: ComponentProps<"div"> & { children: string }) {
  return (
    <div {...props} data-title className={className}>
      <h2 data-quiet className="type-section w-fit">
        {children}
      </h2>
    </div>
  );
}
