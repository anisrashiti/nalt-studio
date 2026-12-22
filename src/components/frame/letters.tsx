/**
 * The four letters, cut from public/brand/wordmark.svg. The paths are the
 * original ones; only the view box changes, so nothing is redrawn.
 */
export const WORDMARK = { width: 922.067, height: 292.6 } as const;

export const letters = {
  N: {
    path: "M157 229.623V68.4H180V258.4H151.86L23 97.1764V258.4H0V68.4H28.1396L157 229.623Z",
    box: [0, 68.4, 180, 190],
    colour: "fill-text",
  },
  A: {
    path: "M212 292.6L386.533 0L561.067 292.6H507.072L386.533 90.5184L265.995 292.6H212Z",
    box: [212, 0, 349.067, 292.6],
    colour: "fill-signal",
  },
  L: {
    path: "M616.066 235.4H743.066V258.4H593.066V68.4H616.066V235.4Z",
    box: [593.066, 68.4, 150, 190],
    colour: "fill-text",
  },
  T: {
    path: "M843.566 258.4H820.566V91.4H742.066V68.4H922.066V91.4H843.566V258.4Z",
    box: [742.066, 68.4, 180, 190],
    colour: "fill-text",
  },
} as const;

export type LetterName = keyof typeof letters;
export const letterNames = Object.keys(letters) as LetterName[];

/** One letter at `scale` CSS pixels per unit of the wordmark. */
export function Letter({ name, scale }: { name: LetterName; scale: number }) {
  const { path, box, colour } = letters[name];
  return (
    <svg
      aria-hidden
      viewBox={box.join(" ")}
      width={box[2] * scale}
      height={box[3] * scale}
      className="block"
    >
      <path d={path} className={colour} />
    </svg>
  );
}

/** The whole wordmark. `data-slot` marks where each letter comes to rest. */
export function Wordmark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`}
      className={className}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      {letterNames.map((name) => (
        <path key={name} data-slot={name} d={letters[name].path} className={letters[name].colour} />
      ))}
    </svg>
  );
}
