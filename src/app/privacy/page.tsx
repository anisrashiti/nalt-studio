import type { Metadata } from "next";
import { PageShell } from "@/components/frame/PageShell";
import { privacy, site } from "@/content/site";

export const metadata: Metadata = {
  title: privacy.title,
  description: `What ${site.name} does and does not collect on this website.`,
  alternates: { canonical: "/privacy" },
};

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="underline decoration-signal decoration-1 underline-offset-4 transition-colors duration-200 hover:text-signal"
    >
      {children}
    </a>
  );
}

export default function Privacy() {
  const { credits } = privacy;
  return (
    <PageShell>
      <article className="type-body max-w-[42rem]">
        <h1 className="text-[clamp(2.5rem,1.35rem+4.1vw,5.5rem)] leading-none font-medium tracking-[-0.04em]">
          {privacy.title}
        </h1>
        <p className="mt-6 text-muted">{privacy.updated}</p>
        {privacy.sections.map(({ title, paragraphs }) => (
          <section key={title} className="mt-14 space-y-4">
            <h2 className="text-2xl font-medium tracking-[-0.025em]">{title}</h2>
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </section>
        ))}
        <p className="mt-4">
          <TextLink href={`mailto:${site.email}`}>{site.email}</TextLink>
        </p>
        <section className="mt-14 space-y-4">
          <h2 className="text-2xl font-medium tracking-[-0.025em]">{credits.title}</h2>
          <p>
            {credits.before}
            <TextLink href={credits.model.href}>{credits.model.label}</TextLink>
            {credits.middle}
            <TextLink href={credits.author.href}>{credits.author.label}</TextLink>
            {credits.licenceBefore}
            <TextLink href={credits.licence.href}>{credits.licence.label}</TextLink>
            {credits.after}
          </p>
        </section>
      </article>
    </PageShell>
  );
}
