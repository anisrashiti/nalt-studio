import Link from "next/link";
import { navigation, site } from "@/content/site";

export function Footer() {
  const link = "flex min-h-11 items-center transition-colors duration-200 hover:text-signal";
  return (
    <footer className="relative z-10 px-gutter pb-10">
      <div className="flex flex-col gap-8 border-t border-line pt-8 lg:flex-row lg:items-start lg:justify-between">
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 sm:flex sm:gap-x-8">
            {navigation.map(({ id, label }) => (
              <li key={id}>
                <Link href={`/#${id}`} className={link}>
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacy" className={link}>
                Privacy
              </Link>
            </li>
          </ul>
        </nav>
        <div className="flex flex-col sm:flex-row sm:gap-x-8">
          <a href={`mailto:${site.email}`} className={link}>
            {site.email}
          </a>
          <p className="flex min-h-11 items-center text-muted">{site.place}</p>
          <p className="flex min-h-11 items-center text-muted">{site.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
