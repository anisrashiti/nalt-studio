import { ScrollTrigger } from "@/components/motion/gsap";
import { layOut, sample, tall, wide, type Film, type Point, type Reel, type Track } from "./shots";
import type { Rect, SceneState } from "./state";

/** When the letters travel and the chevron settles, along the contact section. */
const LETTERS = { from: 0.18, to: 0.72 };
const CORNER_A = { from: 0.1, to: 0.35 };
const CHEVRON = { from: 0.82, to: 0.92 };

const between = ({ from, to }: { from: number; to: number }, value: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const find = (selector: string) => document.querySelector<HTMLElement>(selector);

export function createState(): SceneState {
  const [{ view, start }] = wide.reels;
  return { view, shot: { ...start }, perch: start, aspect: wide.aspect, target: null, quiet: [] };
}

/**
 * The one scroll timeline: the flight, the wings and the letters of the landing.
 * Every value follows from the scroll position alone, so jumping, reloading
 * halfway and scrolling back always give the same picture.
 */
export function createTimeline(state: SceneState, onChange: () => void) {
  const letters = (["N", "L", "T"] as const).map((name) => ({
    name,
    corner: find(`[data-corner="${name}"]`),
    slot: find(`#contact [data-slot="${name}"]`),
    home: { x: 0, y: 0, width: 0, height: 0 } as Rect,
  }));
  const cornerA = find('[data-corner="A"]');
  const slotA = find('#contact [data-slot="A"]');
  const quiet = [...document.querySelectorAll<HTMLElement>("[data-quiet]")].map((element) => ({
    element,
    // Text that has faded out no longer dims the moth behind it.
    faders: ["[data-leave]", "[data-release]"].flatMap((name) => element.closest<HTMLElement>(name) ?? []),
  }));

  let film: Film = wide;
  let tracks: { reel: Reel; track: Track }[] = [];
  let contact = { top: 0, travel: 1 };
  let screen = { width: 1, height: 1 };

  const measure = () => {
    screen = { width: document.documentElement.clientWidth, height: window.innerHeight };
    film = screen.width > screen.height ? wide : tall;
    const place = (id: string) => {
      const box = document.getElementById(id)?.getBoundingClientRect();
      return { top: (box?.top ?? 0) + window.scrollY, height: box?.height ?? 0 };
    };
    const span = (id: string) => {
      const { top, height } = place(id);
      return { top, travel: Math.max(1, height - screen.height) };
    };
    const position = (point: Point) => {
      if ("service" in point) {
        const { top, height } = place(point.service);
        return top + (height - screen.height) / 2 + point.at * screen.height;
      }
      const { top, travel } = span(point.section);
      return top + point.at * (point.at < 0 ? screen.height : travel);
    };
    tracks = film.reels.map((reel) => ({ reel, track: layOut(reel, position) }));
    contact = span("contact");
    for (const letter of letters) {
      if (!letter.corner) continue;
      letter.corner.style.transform = "";
      letter.home = letter.corner.getBoundingClientRect();
    }
  };

  const moveLetters = (progress: number) => {
    const travel = smooth(between(LETTERS, progress));
    for (const { name, corner, slot, home } of letters) {
      if (!slot) continue;
      if (!corner || home.width === 0) {
        // No corner letters on small screens: they fade in where they belong.
        slot.style.opacity = String(travel);
        continue;
      }
      const landed = travel === 1;
      slot.style.opacity = landed ? "1" : "0";
      corner.style.visibility = landed ? "hidden" : "";
      if (travel === 0 || landed) {
        corner.style.transform = "";
        continue;
      }
      const goal = slot.getBoundingClientRect();
      // The N slides down the margin before it grows, so it never crosses the email.
      const inward = name === "N" ? smooth(between({ from: 0.45, to: 1 }, travel)) : travel;
      const x = (goal.x - home.x) * inward;
      const y = (goal.y - home.y) * travel;
      const scale = 1 + (goal.width / home.width - 1) * inward;
      corner.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    }
    if (cornerA) cornerA.style.opacity = String(1 - between(CORNER_A, progress));
    if (slotA) slotA.style.opacity = String(between(CHEVRON, progress));
  };

  const update = () => {
    const y = window.scrollY;
    const { reel, track } = tracks.findLast(({ track: { times } }) => y >= times[0]) ?? tracks[0];
    sample(track, y, state.shot);
    state.view = reel.view;
    state.perch = film.reels[0].start;
    state.aspect = film.aspect;
    moveLetters((y - contact.top) / contact.travel);
    state.target = slotA?.getBoundingClientRect() ?? null;
    state.quiet =
      state.shot.visible > 0
        ? quiet
            .map(({ element, faders }) => {
              const { x, y, width, height } = element.getBoundingClientRect();
              const strength = faders.reduce((value, { style }) => value * Number(style.opacity || 1), 1);
              return { x, y, width, height, strength };
            })
            .filter((box) => box.width > 0 && box.y + box.height > 0 && box.y < screen.height && box.strength > 0)
        : [];
    onChange();
  };

  const refresh = () => {
    measure();
    update();
  };
  refresh();
  const trigger = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update });
  ScrollTrigger.addEventListener("refresh", refresh);

  // Late fonts and rotated phones change section heights without a resize event.
  let width = document.body.offsetWidth;
  let height = document.body.offsetHeight;
  const observer = new ResizeObserver(() => {
    const [w, h] = [document.body.offsetWidth, document.body.offsetHeight];
    if (w === width && h === height) return;
    [width, height] = [w, h];
    ScrollTrigger.refresh();
  });
  observer.observe(document.body);

  return {
    dispose() {
      observer.disconnect();
      ScrollTrigger.removeEventListener("refresh", refresh);
      trigger.kill();
      for (const element of [cornerA, slotA, ...letters.flatMap(({ corner, slot }) => [corner, slot])]) {
        element?.style.removeProperty("opacity");
        element?.style.removeProperty("transform");
        element?.style.removeProperty("visibility");
      }
    },
  };
}
