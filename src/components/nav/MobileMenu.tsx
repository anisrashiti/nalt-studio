"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { ButtonLink } from "@/components/ui/Button";
import { LiveDot } from "@/components/ui/LiveDot";
import { Logo } from "@/components/ui/Logo";
import { navLinks, site } from "@/lib/site";

const LOCK_CLASS = "scroll-locked";

/**
 * MENU button plus the full-screen overlay (Figma "Menu · Mobile").
 * A native modal <dialog> provides the focus trap, Esc to close, an inert
 * page behind it and focus return to the MENU button.
 */
export function MobileMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    document.documentElement.classList.add(LOCK_CLASS);
    dialog.showModal();
  }, []);

  const close = useCallback(() => {
    document.documentElement.classList.remove(LOCK_CLASS);
    dialogRef.current?.close();
  }, []);

  // Keep Tab strictly inside the overlay (the native dialog would let it
  // step out to the browser chrome before wrapping).
  const trapTab = useCallback((event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;
    const items = dialogRef.current?.querySelectorAll<HTMLElement>("a[href], button");
    if (!items?.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // Covers Esc and any other native close.
    const unlock = () => document.documentElement.classList.remove(LOCK_CLASS);
    dialog.addEventListener("close", unlock);

    // The overlay is mobile only: close it if the viewport grows past 768.
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (desktop.matches && dialog.open) dialog.close();
    };
    desktop.addEventListener("change", onChange);

    return () => {
      dialog.removeEventListener("close", unlock);
      desktop.removeEventListener("change", onChange);
      unlock();
    };
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-controls="mobile-menu"
        data-intro-nav
        className="ml-auto flex h-11 items-center pl-3 type-nav text-text md:hidden"
      >
        Menu
      </button>

      <dialog
        ref={dialogRef}
        id="mobile-menu"
        aria-label="Menu"
        onKeyDown={trapTab}
        className="menu-dialog"
      >
        <div className="flex min-h-dvh flex-col px-5 pb-10">
          <div className="flex h-[76px] flex-none items-center">
            <Logo />
            <button
              type="button"
              onClick={close}
              className="ml-auto flex h-11 items-center pl-3 type-nav text-text"
            >
              Close
            </button>
          </div>

          <nav aria-label="Menu" className="mt-[53px]">
            <ul>
              {navLinks.map((link, i) => (
                <li
                  key={link.href}
                  className="menu-item border-b border-line"
                  style={{ "--i": i } as CSSProperties}
                >
                  <a
                    href={link.href}
                    onClick={close}
                    className="flex h-[83px] items-center text-text"
                  >
                    <span className="w-8 translate-y-px type-label">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="type-menu">{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div
            className="menu-item mt-auto pt-10"
            style={{ "--i": navLinks.length } as CSSProperties}
          >
            <p className="flex items-center gap-2 type-label text-text-muted">
              <LiveDot />
              {site.availability}
            </p>
            <a
              href={site.mailto}
              className="mt-[6px] inline-flex h-11 items-center type-body text-text"
            >
              <span className="link-underline">{site.email}</span>
            </a>
            <ButtonLink
              href={site.mailto}
              tone="light"
              className="mt-[14px] h-12 w-full"
            >
              Get in touch
            </ButtonLink>
          </div>
        </div>
      </dialog>
    </>
  );
}
