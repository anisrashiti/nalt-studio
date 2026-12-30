import { ScrollTrigger } from "@/components/motion/gsap";
import { createLanding, type Landing } from "./landing";
import { createFlight, lens, type Flight } from "./path";
import { layOut, low, LOW, SHORT, short, tall, wide, type Film, type Point } from "./shots";
import type { SceneState } from "./state";

/** How much of their light the characters lose behind text. Muted text needs them darker for the same contrast. */
const DIM = { text: 0.81, muted: 0.92 };

export function createState(): SceneState {
  const { view, aspect, reels } = wide;
  const { start } = reels[0];
  return { view, camera: { position: view.position, turn: 0 }, shot: { ...start }, perch: start, aspect, trail: [], quiet: [], small: false };
}

/** The longest approach of the last flight, in screens, and where the steps of How it works have faded out, see LeaveAtTop. */
const APPROACH = { most: 0.34, gone: 76 };

/** The parts of the page that the landing is measured from. */
function findLastScreen() {
  const contact = document.getElementById("contact");
  const find = (selector: string) => contact?.querySelector<HTMLElement>(selector) ?? null;
  const [sentence, note, foothold] = [find("h2"), find("[data-note]"), find("[data-foothold]")];
  const before = document.querySelector("#process li:last-child");
  // The screen that holds still. The section around it is longer, by as much as it holds.
  const screen = sentence?.parentElement;
  return contact && screen && sentence && note && foothold && before ? { contact, screen, sentence, note, foothold, before } : null;
}

/** Whether the word to land on is there and in the first line. Otherwise the moth would cover the line above it. */
function inFirstLine({ note, foothold }: { note: HTMLElement; foothold: HTMLElement }) {
  const { top, height } = foothold.getBoundingClientRect();
  return height > 0 && top - note.getBoundingClientRect().top < parseFloat(getComputedStyle(note).lineHeight);
}

/**
 * The one scroll timeline: where the moth is and how it holds itself.
 * Every value follows from the scroll position alone, so jumping, reloading
 * halfway and scrolling back always give the same picture.
 */
export function createTimeline(state: SceneState, canvas: HTMLElement, onChange: () => void) {
  const quiet = [...document.querySelectorAll<HTMLElement>("[data-quiet]")].map((element) => ({
    element,
    dim: element.dataset.quiet === "muted" ? DIM.muted : DIM.text,
    // Text that has faded out no longer dims the moth behind it.
    faders: ["[data-leave]", "[data-release]", "[data-aside]"].flatMap((name) => element.closest<HTMLElement>(name) ?? []),
  }));
  const last = findLastScreen();

  let film: Film = wide;
  let flights: Flight[] = [];
  let landing: Landing | null = null;
  let dip = 0;
  let screen = { width: 1, height: 1 };

  /** Moves the note under the feet. */
  const press = (by: number) => {
    if (by === dip) return;
    dip = by;
    last!.note.style.transform = by ? `translateY(${by.toFixed(2)}px)` : "";
  };

  /** Where the feet will stand once the last screen holds still, from the top of the window. It moves when a phone hides its bars. */
  const footholdTop = ({ screen: held, foothold }: NonNullable<typeof last>) => {
    const { bottom } = held.getBoundingClientRect();
    const top = Math.min(bottom, window.innerHeight) - (bottom - (foothold.getBoundingClientRect().top - dip));
    // Whole pixels of the display keep the characters of the landed moth sharp.
    return Math.round(top * devicePixelRatio) / devicePixelRatio;
  };

  const measureLanding = () => {
    if (!last || !inFirstLine(last)) return null;
    const { contact, screen: held, sentence, foothold, before } = last;
    const { clientWidth: width, clientHeight: height } = canvas;
    const words = document.createRange();
    words.selectNodeContents(sentence);
    const box = words.getBoundingClientRect();
    const spot = { x: Math.round(foothold.getBoundingClientRect().left), y: footholdTop(last) };
    const up = foothold.getBoundingClientRect().top - dip - spot.y;
    const clear = contact.getBoundingClientRect().top - before.getBoundingClientRect().top + APPROACH.gone;
    return createLanding(
      {
        width,
        height,
        spot,
        sentence: { x: box.right, y: (box.top + box.bottom) / 2 - up },
        approach: Math.min(APPROACH.most * height, clear),
        hold: contact.offsetHeight - held.offsetHeight,
      },
      film.view,
      lens(film.view, film.aspect, width / height),
    );
  };

  const measure = () => {
    screen = { width: document.documentElement.clientWidth, height: window.innerHeight };
    film = screen.width <= screen.height ? (screen.height < SHORT ? short : tall) : screen.height < LOW ? low : wide;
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
    const { view, aspect, reels } = film;
    const seen = lens(view, aspect, screen.width / screen.height);
    flights = reels.map((reel) => createFlight(layOut(reel, position), reel.start, view, seen, screen.height));
    landing = measureLanding();
  };

  const update = () => {
    const y = window.scrollY;
    const left = document.body.getBoundingClientRect().bottom - window.innerHeight;
    state.view = film.view;
    state.aspect = film.aspect;
    state.small = landing !== null && left < landing.length;
    if (landing && state.small) {
      const by = landing.shot(Math.max(0, left), state.shot);
      const height = canvas.clientHeight;
      const moved = (footholdTop(last!) - landing.spot.y) / height;
      state.shot.mothY -= moved;
      state.perch = { ...landing.landed, mothY: landing.landed.mothY - moved - by / height };
      state.camera = landing.camera;
      state.trail = [];
      press(by);
    } else {
      const flight = flights.findLast(({ from }) => y >= from) ?? flights[0];
      flight.shot(y, state.shot);
      state.camera = flight.camera(y);
      state.trail = flight.trail(y);
      state.perch = film.reels[0].start;
      press(0);
    }
    state.quiet =
      state.shot.visible > 0
        ? quiet
            .map(({ element, dim, faders }) => {
              const { x, y, width, height } = element.getBoundingClientRect();
              const strength = faders.reduce((value, { style }) => value * Number(style.opacity || 1), dim);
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
  // When a phone shows or hides its bars, the end of the page moves without a scroll.
  window.addEventListener("resize", update);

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
  // They can also move the word the moth lands on while every height stays the same.
  document.fonts.addEventListener("loadingdone", refresh);

  return {
    dispose() {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", refresh);
      window.removeEventListener("resize", update);
      ScrollTrigger.removeEventListener("refresh", refresh);
      trigger.kill();
      press(0);
    },
  };
}
