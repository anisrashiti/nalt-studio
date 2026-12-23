import { ScrollTrigger } from "@/components/motion/gsap";
import { layOut, sample, tall, wide, type Film, type Point, type Track } from "./shots";
import type { SceneState } from "./state";

export function createState(): SceneState {
  const { view, aspect, reels } = wide;
  const { start } = reels[0];
  return { view, shot: { ...start }, perch: start, aspect, quiet: [] };
}

/**
 * The one scroll timeline: where the moth is and how it holds itself.
 * Every value follows from the scroll position alone, so jumping, reloading
 * halfway and scrolling back always give the same picture.
 */
export function createTimeline(state: SceneState, onChange: () => void) {
  const quiet = [...document.querySelectorAll<HTMLElement>("[data-quiet]")].map((element) => ({
    element,
    // Text that has faded out no longer dims the moth behind it.
    faders: ["[data-leave]", "[data-release]"].flatMap((name) => element.closest<HTMLElement>(name) ?? []),
  }));

  let film: Film = wide;
  let tracks: Track[] = [];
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
    tracks = film.reels.map((reel) => layOut(reel, position));
  };

  const update = () => {
    const y = window.scrollY;
    sample(tracks.findLast(({ times }) => y >= times[0]) ?? tracks[0], y, state.shot);
    state.view = film.view;
    state.perch = film.reels[0].start;
    state.aspect = film.aspect;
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
    },
  };
}
