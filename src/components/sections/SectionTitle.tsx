import type { ComponentProps } from "react";

/**
 * The start of every section: its name under a thin line, always in the same
 * size and place. A link to a section ends with this line 6.5rem below the top
 * of the screen, just before LeaveAtTop starts to fade it.
 */
export function SectionTitle({ children, className = "", ...props }: ComponentProps<"div"> & { children: string }) {
  return (
    <div {...props} data-title className={`border-t border-line pt-3 lg:pt-4 ${className}`}>
      <h2 data-quiet className="w-fit text-lg leading-[1.3] font-medium tracking-[-0.015em] lg:text-xl">
        {children}
      </h2>
    </div>
  );
}
