import Image, { getImageProps } from "next/image";
import { LOW } from "./shots";

const picture = (name: string, width: number, height: number) =>
  getImageProps({
    alt: "",
    src: `/fallback/opening-${name}.webp`,
    width,
    height,
    loading: "eager",
    fetchPriority: "high",
    // It fills the screen and is cropped, so on most screens its height decides.
    sizes: `max(100vw, ${Math.round((100 * width) / height)}vh)`,
  }).props;

/**
 * A picture of the opening shot, taken from the real scene by
 * scripts/stills.mjs. It is there with the text, and goes once the canvas shows
 * the same. Without a canvas it stays.
 *
 * The scene keeps the moth at the same share of the screen and scales it with
 * the screen. Filling the screen around that point does the same, so the moth
 * does not jump. The points are `mothX` and `mothY` of the sitting shots in
 * shots.ts, measured from the top left. On wide screens it is 2% further along,
 * because the perspective is a little different away from the middle.
 */
export function MothStill() {
  const [low, wide, square, tablet, phone] = [
    picture("low", 2187, 911),
    picture("wide", 2880, 1200),
    picture("square", 1576, 1573),
    picture("tablet", 1093, 1366),
    picture("phone", 1012, 1688),
  ];
  return (
    <picture className="moth-opening pointer-events-none absolute inset-x-0 top-0 h-full beside:h-lvh stacked:h-lvh">
      <source media={`(orientation: landscape) and (max-height: ${LOW - 1}px)`} srcSet={low.srcSet} sizes={low.sizes} />
      <source media="(min-aspect-ratio: 8/5)" srcSet={wide.srcSet} sizes={wide.sizes} />
      <source media="(orientation: landscape)" srcSet={square.srcSet} sizes={square.sizes} />
      <source media="(min-width: 768px)" srcSet={tablet.srcSet} sizes={tablet.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps, which is how next/image supports <picture> */}
      <img
        {...phone}
        className="h-full w-full object-cover object-[46%_32%] landscape:object-[59%_38%] landscape:[@media(height<47.5rem)]:object-[67%_30%]"
      />
    </picture>
  );
}

/**
 * The landed moth, for visitors without the canvas. Its feet stand on the lower edge of
 * the picture, and the point between them is put on the marker it sits in, so
 * it is on the right letters at every width. It lies behind the note, so that
 * its background never covers the taller letters beside it.
 */
export function LandedStill() {
  return (
    <Image
      alt=""
      src="/fallback/moth-landed.webp"
      width={122}
      height={78}
      unoptimized
      className="moth-still absolute bottom-full left-0 -z-10 h-[3.78rem] w-auto max-w-none -translate-x-[calc(54/122*100%)] lg:h-[4.875rem]"
    />
  );
}
