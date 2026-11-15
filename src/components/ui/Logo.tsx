import { useId } from "react";

/*
 * NALT wordmark ("Logo / Wordmark", Theme=Dark). The path data is taken
 * verbatim from the Figma SVG export; it is inlined (not redrawn) so the
 * colours come from tokens and the intro can draw it on.
 */
const VIEW_W = 922.067;
const VIEW_H = 292.6;

const LETTERS = {
  N: "M157 229.623V68.4H180V258.4H151.86L23 97.1764V258.4H0V68.4H28.1396L157 229.623Z",
  L: "M616.066 235.4H743.066V258.4H593.066V68.4H616.066V235.4Z",
  T: "M843.566 258.4H820.566V91.4H742.066V68.4H922.066V91.4H843.566V258.4Z",
} as const;

const CHEVRON =
  "M212 292.6L386.533 0L561.067 292.6H507.072L386.533 90.5184L265.995 292.6H212Z";

/*
 * Centre lines of each glyph. They are never visible: they are mask strokes
 * whose dash offset is animated so the real artwork appears to be drawn.
 */
const DRAW = {
  A: { d: "M225.4 315.4L386.533 45.26L547.67 315.4", width: 60 },
  N: { d: "M11.5 272V68.4L168.5 258.4V54", width: 36 },
  L: { d: "M604.566 50V246.9H760", width: 36 },
  T: { d: "M730 79.9H935M832.066 79.9V272", width: 36 },
} as const;

type Glyph = keyof typeof DRAW;
const GLYPHS: Glyph[] = ["N", "A", "L", "T"];

const sizes = {
  /** Nav logo, 64.879 × 20.588 in Figma. */
  logo: "h-[20.588px] w-[64.879px]",
  /** Footer wordmark, 133.579 × 42.389 in Figma. */
  wordmark: "h-[42.389px] w-[133.579px]",
  /** Sized by the parent (intro overlay). */
  fluid: "h-auto w-full",
} as const;

export function Logo({
  variant = "logo",
  className = "",
  drawable = false,
  hidden = false,
}: {
  variant?: keyof typeof sizes;
  className?: string;
  /** Adds the mask strokes the intro animates. */
  drawable?: boolean;
  /** Start fully undrawn (only meaningful with `drawable`). */
  hidden?: boolean;
}) {
  const id = useId();

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label="NALT Studio"
      fill="none"
      className={`block ${sizes[variant]} ${className}`}
    >
      {drawable && (
        <defs>
          {GLYPHS.map((k) => (
            <mask
              key={k}
              id={`${id}-${k}`}
              maskUnits="userSpaceOnUse"
              x={-40}
              y={-40}
              width={VIEW_W + 80}
              height={VIEW_H + 80}
            >
              <path
                data-logo-stroke={k}
                d={DRAW[k].d}
                pathLength={1}
                stroke="white"
                strokeWidth={DRAW[k].width}
                strokeLinejoin="miter"
                strokeMiterlimit={10}
                strokeDasharray={1}
                strokeDashoffset={hidden ? 1 : 0}
              />
            </mask>
          ))}
        </defs>
      )}
      {GLYPHS.map((k) => (
        <g
          key={k}
          data-logo-glyph={k}
          mask={drawable ? `url(#${id}-${k})` : undefined}
        >
          <path
            d={k === "A" ? CHEVRON : LETTERS[k]}
            className={k === "A" ? "fill-signal" : "fill-text"}
          />
        </g>
      ))}
    </svg>
  );
}
