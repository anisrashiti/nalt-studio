import Link from "next/link";
import { navigation, site } from "@/content/site";

const links = [...navigation.map(({ id, label }) => ({ href: `/#${id}`, label })), { href: "/privacy", label: "Privacy" }];

/** Two short rows on phones, one row level with the corner letters above that. */
export function Footer() {
  return (
    <footer className="relative z-10 flex min-h-footer flex-col justify-end px-gutter pb-4 text-sm text-muted md:flex-row md:items-end md:justify-between md:pb-5">
      <nav aria-label="Footer">
        <ul className="-mx-2 flex flex-wrap justify-center">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="flex min-h-11 items-center px-2 transition-colors duration-200 hover:text-signal lg:px-3">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="flex flex-wrap justify-center gap-x-5 md:min-h-11 md:items-center">
        <span>{site.place}</span>
        <span>{site.copyright}</span>
      </p>
    </footer>
  );
}
