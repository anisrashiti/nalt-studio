import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/frame/PageShell";
import { notFound } from "@/content/site";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageShell>
      <h1 className="max-w-[10em] text-[clamp(2.5rem,1.35rem+4.1vw,5.5rem)] leading-none font-medium tracking-[-0.04em] text-balance">
        {notFound.title}
      </h1>
      <Link
        href="/"
        className="mt-10 inline-flex min-h-13 items-center rounded-[2px] bg-text px-6 text-[1.0625rem] font-medium tracking-[-0.01em] text-background"
      >
        {notFound.action}
      </Link>
    </PageShell>
  );
}
