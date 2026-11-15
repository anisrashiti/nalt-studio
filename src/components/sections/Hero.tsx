import { readFileSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import { LiveDot } from "@/components/ui/LiveDot";
import { site } from "@/lib/site";

/**
 * The chevron is the LCP element. It is only 3 KB, so it is embedded in the
 * HTML (at build time) and paints with the first frame, with no request.
 */
function embed(file: string) {
  const svg = readFileSync(path.join(process.cwd(), "public", file));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

type Piece = {
  src: string;
  /** Position and size in Figma units of the frame the stage is built from. */
  x: number;
  y: number;
  w: number;
  h: number;
  eager?: boolean;
  poster?: boolean;
};

/* Figma "01 · Hero", desktop frame (1440 × 900). */
const desktopArt: Piece[] = [
  { src: "/hero/glow-desktop.svg", x: 270, y: 20, w: 900, h: 800 },
  { src: "/hero/shadow-desktop.svg", x: 455, y: 613, w: 516, h: 102 },
  {
    src: embed("hero/chevron-desktop.svg"),
    x: 439.19,
    y: 166.45,
    w: 549.78,
    h: 480.48,
    eager: true,
    poster: true,
  },
];

/* Figma "01 · Hero", mobile frame (390 wide, art occupies the top 440). */
const mobileArt: Piece[] = [
  { src: "/hero/glow-mobile.svg", x: -125, y: -40, w: 640, h: 600 },
  { src: "/hero/shadow-mobile.svg", x: 40.3, y: 351.58, w: 309, h: 81 },
  {
    src: embed("hero/chevron-mobile.svg"),
    x: 44.2,
    y: 118.58,
    w: 302.38,
    h: 264.27,
    eager: true,
  },
];

function Art({ pieces, unit }: { pieces: Piece[]; unit: "--u" | "--um" }) {
  const px = (n: number) => `calc(${n} * var(${unit}))`;
  return (
    <>
      {pieces.map((p) => (
        <Image
          key={p.x}
          src={p.src}
          alt=""
          width={Math.round(p.w)}
          height={Math.round(p.h)}
          unoptimized
          loading={p.eager ? "eager" : "lazy"}
          decoding={p.eager ? "sync" : "async"}
          data-hero-poster={p.poster ? "" : undefined}
          className="absolute max-w-none select-none"
          style={{
            left: px(p.x),
            top: px(p.y),
            width: px(p.w),
            height: px(p.h),
          }}
        />
      ))}
    </>
  );
}

export function Hero({ children }: { children?: React.ReactNode }) {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="hero relative overflow-clip"
    >
      <div aria-hidden="true" className="hero-backdrop absolute inset-0" />

      {/* Mobile art: static image only. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[calc(440*var(--um))] w-[calc(390*var(--um))] -translate-x-1/2 md:hidden"
      >
        <Art pieces={mobileArt} unit="--um" />
      </div>

      {/* Desktop art: static image first, the 3D chevron fades in over it. */}
      <div
        aria-hidden="true"
        className="hero-stage pointer-events-none absolute top-0 left-1/2 hidden h-[calc(900*var(--u))] w-[calc(1440*var(--u))] -translate-x-1/2 md:block"
      >
        <Art pieces={desktopArt} unit="--u" />
        {children}
      </div>

      <div className="relative px-5 pt-[calc(440*var(--um))] pb-14 md:absolute md:inset-x-0 md:bottom-0 md:px-7 md:pt-0 md:pb-[59px]">
        <p
          data-intro-nav
          className="flex items-center gap-2 type-label text-text-muted md:hidden"
        >
          <LiveDot />
          {site.availability}
        </p>
        <h1 id="hero-title" className="mt-[20.5px] type-display md:mt-0">
          <span className="hero-line">
            <span data-intro-line className="block">
              We’re NALT
            </span>
          </span>
          <span className="hero-line text-text-muted md:mt-[0.06em]">
            <span data-intro-line className="block">
              Software studio <br className="md:hidden" />
              in Prishtina
            </span>
          </span>
        </h1>
      </div>
    </section>
  );
}
