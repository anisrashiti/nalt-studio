import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import { navLinks, site, socialLinks } from "@/lib/site";

/** 40px rows on mobile (44px hit area), 28px rows on desktop, as in Figma. */
const item = "flex h-10 items-center md:h-7";
const link =
  "relative after:absolute after:inset-x-0 after:-inset-y-0.5 after:content-[''] md:after:hidden";

function Column({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <h2 className="type-label text-text-muted">{title}</h2>
      <ul className="mt-[9.5px] type-body md:mt-[10px]">{children}</ul>
    </div>
  );
}

/** Figma "05 · Footer". */
export function Footer() {
  return (
    <footer className="px-5 pt-12 pb-8 md:px-7 md:pt-[57px] md:pb-9">
      <div className="md:grid md:grid-cols-[531fr_290fr_290fr_273fr]">
        <div>
          <Logo variant="wordmark" />
          <p className="mt-[17.6px] type-body text-text-muted md:mt-[20.6px]">
            {site.tagline.map((line) => (
              <span key={line} className="block whitespace-nowrap">
                {line}
              </span>
            ))}
          </p>
        </div>

        <div className="mt-11 grid grid-cols-[180px_minmax(0,1fr)] md:contents">
          <Column title="Pages" className="row-span-2 md:row-span-1 md:pt-[3px]">
            {navLinks.map((l) => (
              <li key={l.href} className={item}>
                <a href={l.href} className={link}>
                  <span className="link-underline">{l.label}</span>
                </a>
              </li>
            ))}
          </Column>

          <Column title="Social" className="md:pt-[3px]">
            {socialLinks.map((l) => (
              <li key={l.label} className={item}>
                <a href={l.href} className={link}>
                  <span className="link-underline">{l.label}</span>
                </a>
              </li>
            ))}
          </Column>

          <Column title="Contact" className="col-start-2 mt-6 md:col-start-auto md:mt-0 md:pt-[3px]">
            <li className={item}>
              <a href={site.mailto} className={link}>
                <span className="link-underline">{site.email}</span>
              </a>
            </li>
            <li className={item}>{site.location}</li>
          </Column>
        </div>
      </div>

      <div className="mt-[31px] flex items-center justify-between border-t border-line pt-[19px] type-body text-text-muted md:mt-[109px]">
        <p>{site.copyright}</p>
        <a
          href="/privacy"
          className={`${link} transition-colors duration-300 ease-soft hover:text-text`}
        >
          Privacy
        </a>
      </div>
    </footer>
  );
}
