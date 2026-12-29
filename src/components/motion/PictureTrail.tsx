"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/content/site";
import { gsap, motionAllowed } from "./gsap";

/** Seconds that each part needs to catch up with the mouse. The difference makes it feel soft. */
const CATCH_UP = { picture: 0.6, circle: 0.35, word: 0.25 };

/** How close the picture comes to the edges of the window, in pixels. At the top it stays clear of the menu and the A. */
const EDGE = { top: 96, side: 24 };

/** A row whose text is higher than this has faded out, see LeaveAtTop. */
const GONE = 100;

/** The middle of something as close to `at` as it can be, without crossing either end. */
const within = (at: number, size: number, from: number, to: number) =>
  to - from < size ? (from + to) / 2 : gsap.utils.clamp(from + size / 2, to - size / 2, at);

/**
 * With a mouse, the picture of the project under it follows it over the list,
 * with a circle and the word View when the project has a link. All pictures are
 * in one strip that slides behind the frame. With the keyboard, the picture is
 * at the right end of the focused row.
 *
 * It marks that row with [data-active], and rows that have faded out at the top
 * with [data-gone], so nobody clicks a link they cannot see. It finds the row
 * again on every scroll, because the list moves under a mouse that stays still. It never catches the
 * mouse itself, and nothing in it is news to a screen reader.
 */
export function PictureTrail({ projects, view }: { projects: Project[]; view: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(hover: hover) and (pointer: fine)", () => {
      const moving = motionAllowed();
      const root = ref.current!;
      const rows = gsap.utils.toArray<HTMLElement>("[data-project]");
      const find = (name: string) => root.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
      const [picture, strip] = [find("picture"), find("strip")];
      const followers = (Object.keys(CATCH_UP) as (keyof typeof CATCH_UP)[]).map((name) => {
        const element = find(name);
        const settings = { duration: CATCH_UP[name], ease: "expo" };
        return { element, x: gsap.quickTo(element, "x", settings), y: gsap.quickTo(element, "y", settings) };
      });

      let mouse = { x: 0, y: 0 };
      let inside = false;
      let active = -1;
      let focused: HTMLElement | null = null;

      const aim = (x: number, y: number, atOnce: boolean) => {
        const { clientWidth, clientHeight } = document.documentElement;
        for (const { element, ...to } of followers) {
          const size = element.offsetWidth;
          const left = within(x, size, EDGE.side, clientWidth - EDGE.side) - size / 2;
          const top = within(y, size, EDGE.top, clientHeight - EDGE.side) - size / 2;
          to.x(left, atOnce ? left : undefined);
          to.y(top, atOnce ? top : undefined);
        }
      };

      const show = (index: number, { x, y }: { x: number; y: number }) => {
        // Starts at the mouse, unless it is still on its way out.
        const closed = picture.firstElementChild!.getBoundingClientRect().width < 1;
        if (index >= 0 || !closed) aim(x, y, closed || !moving);
        if (index === active) return;
        rows[active]?.removeAttribute("data-active");
        rows[index]?.setAttribute("data-active", "");
        root.toggleAttribute("data-open", index >= 0);
        root.toggleAttribute("data-view", rows[index]?.dataset.project === "link");
        active = index;
        if (index < 0) return;
        gsap.to(strip, {
          yPercent: (-100 * index) / rows.length,
          duration: closed || !moving ? 0 : 0.5,
          ease: "power2.inOut",
          overwrite: true,
        });
      };

      const look = () => {
        if (focused) {
          const { right, top, height } = focused.getBoundingClientRect();
          // At the right end, as far as the edge of the window lets it, clear of the name and the label.
          const end = { x: right, y: top + height / 2 };
          const seen = !("gone" in focused.dataset) && end.y < innerHeight;
          return show(seen ? rows.indexOf(focused) : -1, end);
        }
        const row = inside && document.elementFromPoint(mouse.x, mouse.y)?.closest<HTMLElement>("[data-project]");
        show(row ? rows.indexOf(row) : -1, mouse);
      };

      const texts = rows.map((row) => row.querySelector("[data-row-text]")!);
      const scroll = () => {
        // On small screens with less motion nothing fades.
        const fades = moving || innerWidth >= 1024;
        const tops = texts.map((text) => text.getBoundingClientRect().top);
        rows.forEach((row, i) => row.toggleAttribute("data-gone", fades && tops[i] < GONE));
        look();
      };
      const move = ({ clientX, clientY }: MouseEvent) => {
        mouse = { x: clientX, y: clientY };
        inside = true;
        focused = null;
        look();
      };
      const leave = () => {
        inside = false;
        look();
      };
      const focus = ({ target }: FocusEvent) => {
        const link = target as HTMLElement;
        if (!link.matches(":focus-visible")) return;
        focused = link.closest<HTMLElement>("[data-project]");
        look();
      };
      const blur = () => {
        focused = null;
        look();
      };

      scroll();
      const list = rows[0].parentElement!;
      const observer = new IntersectionObserver(([{ isIntersecting }]) => isIntersecting && setNear(true), { rootMargin: "100% 0px" });
      observer.observe(list);
      window.addEventListener("mousemove", move, { passive: true });
      window.addEventListener("scroll", scroll, { passive: true });
      window.addEventListener("resize", scroll);
      document.documentElement.addEventListener("mouseleave", leave);
      list.addEventListener("focusin", focus);
      list.addEventListener("focusout", blur);
      return () => {
        observer.disconnect();
        window.removeEventListener("mousemove", move);
        window.removeEventListener("scroll", scroll);
        window.removeEventListener("resize", scroll);
        document.documentElement.removeEventListener("mouseleave", leave);
        list.removeEventListener("focusin", focus);
        list.removeEventListener("focusout", blur);
        rows[active]?.removeAttribute("data-active");
        for (const row of rows) row.removeAttribute("data-gone");
        root.removeAttribute("data-open");
        root.removeAttribute("data-view");
      };
    });
    return () => media.revert();
  }, []);

  // GSAP moves the outer boxes. The inner ones grow and shrink with CSS, because GSAP takes over the scale of what it moves.
  // They open fast and settle, and close slowly and then snap shut.
  const grows = "size-full scale-0 moving:transition-[scale] moving:duration-400 moving:ease-[cubic-bezier(0.32,0,0.67,0)]";
  const circle = `${grows} rounded-full group-data-view:scale-100 moving:group-data-view:ease-[cubic-bezier(0.33,1,0.68,1)]`;
  const circleBox = "fixed top-0 left-0 size-[clamp(4rem,5.5vw,7rem)]";
  return (
    <div ref={ref} aria-hidden className="group pointer-events-none relative z-2 hidden mouse:block">
      <div data-part="picture" className="fixed top-0 left-0 size-[min(60svh,max(24vw,14rem))]">
        {/* One pixel is cut off all round, or a line of the next picture shows along the edge. */}
        <div className={`${grows} bg-line [clip-path:inset(1px)] group-data-open:scale-100 moving:group-data-open:ease-[cubic-bezier(0.33,1,0.68,1)]`}>
          <div data-part="strip">
            {projects.map(({ name, picture }) => (
              <div key={name} className="aspect-square">
                {near && <Image src={picture} alt="" width={880} height={880} sizes="(width >= 60rem) 24vw, 14rem" loading="eager" className="size-full" />}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div data-part="circle" className={circleBox}>
        <div className={`${circle} bg-signal`} />
      </div>
      <div data-part="word" className={circleBox}>
        <div className={`${circle} flex items-center justify-center text-[clamp(0.9375rem,1.15vw,1.375rem)] font-medium text-background`}>{view}</div>
      </div>
    </div>
  );
}
