import { ScrollTrigger } from "@/components/motion/gsap";
import { layOut, sample, tall, wide, type Film, type Point, type SectionId, type Track } from "./shots";
import type { Rect, SceneState, Shot } from "./state";

/** When the letters travel and the chevron settles, along the contact section. */
const LETTERS = { from: 0.18, to: 0.72 };
const CORNER_A = { from: 0.1, to: 0.35 };
const CHEVRON = { from: 0.82, to: 0.92 };

const SECTIONS: SectionId[] = ["top", "about", "services", "work", "contact"];
const between = ({ from, to }: { from: number; to: number }, value: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const find = (selector: string) => document.querySelector<HTMLElement>(selector);

export function createState(): SceneState {
  return { shot: { ...wide.reels[0].start }, aspect: wide.aspect, target: null, quiet: [] };
}

/**
 * The one scroll timeline: camera, moth, wings and the letters of the landing.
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
  const quiet = [...document.querySelectorAll<HTMLElement>("[data-quiet]")];

  let film: Film = wide;
  let tracks: Track[] = [];
  let contact = { top: 0, travel: 1 };
  let screen = { width: 1, height: 1 };

  const measure = () => {
    screen = { width: document.documentElement.clientWidth, height: window.innerHeight };
    film = screen.width > screen.height ? wide : tall;
    const places = new Map(
      SECTIONS.map((id) => {
        const box = document.getElementById(id)?.getBoundingClientRect();
        const top = (box?.top ?? 0) + window.scrollY;
        return [id, { top, travel: Math.max(1, (box?.height ?? 0) - screen.height) }] as const;
      }),
    );
    const position = ({ section, at }: Point) => {
      const { top, travel } = places.get(section)!;
      return top + at * (at < 0 ? screen.height : travel);
    };
    tracks = film.reels.map((reel) => layOut(reel, position));
    contact = places.get("contact")!;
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
    const track = tracks.findLast(({ times }) => y >= times[0]) ?? tracks[0];
    sample(track, y, state.shot as Shot);
    state.aspect = film.aspect;
    moveLetters((y - contact.top) / contact.travel);
    state.target = slotA?.getBoundingClientRect() ?? null;
    state.quiet =
      state.shot.visible > 0
        ? quiet
            .map((element) => element.getBoundingClientRect())
            .filter(({ width, top, bottom }) => width > 0 && bottom > 0 && top < screen.height)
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
