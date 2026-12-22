"use client";

import { useEffect, useRef } from "react";
import { navigation, site } from "@/content/site";
import { Wordmark } from "./letters";

/**
 * A native modal dialog: the browser keeps focus inside, closes it on Esc and
 * makes the page behind it inert.
 */
export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  useEffect(() => {
    const large = matchMedia("(min-width: 64rem)");
    large.addEventListener("change", close);
    return () => large.removeEventListener("change", close);
  }, []);

  const button = "pointer-events-auto -mr-3 flex min-h-11 items-center px-3 text-base";
  return (
    <>
      <button
        type="button"
        data-quiet
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className={button}
      >
        Menu
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        className="pointer-events-auto m-0 h-dvh max-h-none w-full max-w-none flex-col bg-background text-text open:flex"
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-gutter">
          <Wordmark className="h-7 w-auto" />
          <button type="button" onClick={close} className={button}>
            Close
          </button>
        </div>
        <ul className="flex flex-1 flex-col justify-center px-gutter">
          {navigation.map(({ id, label }) => (
            <li key={id} className="border-b border-line">
              <a
                href={`#${id}`}
                onClick={close}
                className="flex items-center py-4 text-5xl font-medium tracking-[-0.035em] transition-colors hover:text-signal"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <a href={`mailto:${site.email}`} className="flex min-h-11 items-center px-gutter pt-4 pb-8 text-lg hover:text-signal">
          {site.email}
        </a>
      </dialog>
    </>
  );
}
