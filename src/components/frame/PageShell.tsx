import Link from "next/link";
import { site } from "@/content/site";
import { Footer } from "./Footer";
import { Wordmark } from "./letters";

/** The quiet frame for pages without the moth. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-16 items-center px-gutter lg:h-24">
        <Link href="/" className="flex min-h-11 items-center">
          <Wordmark className="h-7 w-auto lg:h-9" title={`${site.name}, homepage`} />
        </Link>
      </header>
      <main className="flex-1 px-gutter pt-16 pb-28 lg:pt-24">{children}</main>
      <Footer />
    </div>
  );
}
