import { site } from "@/content/site";
import { Letter } from "./letters";

const SCALE = 0.19;

/** N, A, L and T in the corners of large screens. The N leads back to the top. */
export function CornerLetters() {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 hidden lg:block">
      <a
        href="#top"
        data-quiet
        aria-label={`${site.name}, back to top`}
        className="pointer-events-auto absolute top-6 left-6 before:absolute before:-inset-3 before:content-['']"
      >
        <Letter name="N" scale={SCALE} />
      </a>
      <div data-quiet className="absolute top-6 right-6">
        <Letter name="A" scale={SCALE} />
      </div>
      <div data-quiet data-aside className="absolute bottom-6 left-6">
        <Letter name="L" scale={SCALE} />
      </div>
      <div data-quiet data-aside className="absolute right-6 bottom-6">
        <Letter name="T" scale={SCALE} />
      </div>
    </div>
  );
}
