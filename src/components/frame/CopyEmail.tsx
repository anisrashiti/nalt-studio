"use client";

import { useEffect, useState } from "react";
import { contact, site } from "@/content/site";

/** For visitors whose browser has no mail app behind the email link. */
export function CopyEmail() {
  const [state, setState] = useState<keyof typeof contact.copy>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      // Browsers leave out `clipboard` on pages without https.
      await navigator.clipboard.writeText(site.email);
      setState("done");
    } catch {
      setState("failed");
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="flex min-h-11 items-center px-3 text-sm text-muted transition-colors duration-200 hover:text-text"
    >
      <span aria-live="polite">{contact.copy[state]}</span>
    </button>
  );
}
