import { Logo } from "@/components/ui/Logo";
import { LiveDot } from "@/components/ui/LiveDot";
import { navLinks, site } from "@/lib/site";
import { MobileMenu } from "./MobileMenu";

/**
 * Sits on top of the hero and scrolls away with it, as in the Figma frames.
 * Desktop: logo, links, availability. Mobile: logo and MENU button.
 */
export function Nav() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="flex h-[76px] items-center px-5 md:h-[84px] md:px-7">
        <a
          href="#top"
          aria-label="NALT Studio, back to top"
          data-intro-logo
          className="block"
        >
          <Logo drawable className="md:-translate-y-px" />
        </a>

        <nav aria-label="Primary" className="ml-[39px] hidden md:block">
          <ul className="flex gap-9">
            {navLinks.map((link) => (
              <li key={link.href} data-intro-nav>
                <a
                  href={link.href}
                  className="inline-flex h-11 items-center type-nav text-text transition-colors duration-300 ease-soft hover:text-signal"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <p
          data-intro-nav
          className="ml-auto hidden items-center gap-[3px] type-label text-text-muted md:flex"
        >
          <LiveDot />
          {site.availability}
        </p>

        <MobileMenu />
      </div>
    </header>
  );
}
