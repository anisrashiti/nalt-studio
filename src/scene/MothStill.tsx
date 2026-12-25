import { getImageProps } from "next/image";
import { LOW } from "./shots";

/**
 * A picture of the opening shot, taken from the real scene by
 * scripts/stills.mjs. CSS shows it only when the canvas is not used, and lazy
 * loading means nobody else downloads it.
 */
export function MothStill() {
  const common = { alt: "", loading: "lazy", sizes: "100vw" } as const;
  const wide = getImageProps({ ...common, src: "/fallback/moth-wide.webp", width: 1920, height: 1200 }).props;
  const low = getImageProps({ ...common, src: "/fallback/moth-low.webp", width: 1821, height: 867 }).props;
  const tall = getImageProps({ ...common, src: "/fallback/moth-tall.webp", width: 860, height: 1864 }).props;
  return (
    <picture className="moth-still pointer-events-none absolute inset-0">
      <source media={`(min-aspect-ratio: 1/1) and (max-height: ${LOW - 1}px)`} srcSet={low.srcSet} sizes="100vw" />
      <source media="(min-aspect-ratio: 1/1)" srcSet={wide.srcSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps, which is how next/image supports <picture> */}
      <img {...tall} className="h-full w-full object-cover" />
    </picture>
  );
}
