import { navigation, site } from "@/content/site";
import { Wordmark } from "./letters";
import { MobileMenu } from "./MobileMenu";

/** Text links beside the corner A on large screens, logo and Menu below that. */
export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
      <nav
        data-quiet
        aria-label="Main"
        className="absolute top-6 right-[6.75rem] hidden bg-background moving:bg-transparent lg:block"
      >
        <ul className="flex gap-1">
          {navigation.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="pointer-events-auto flex min-h-11 items-center px-3 text-[0.9375rem] tracking-[-0.005em] transition-colors duration-200 hover:text-signal"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex h-16 items-center justify-between bg-background px-gutter moving:bg-transparent lg:hidden">
        <a href="#top" data-quiet className="pointer-events-auto flex min-h-11 items-center">
          <Wordmark className="h-7 w-auto" title={`${site.name}, back to top`} />
        </a>
        <MobileMenu />
      </div>
    </header>
  );
}
