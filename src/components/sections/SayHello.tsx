import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { founder, site } from "@/lib/site";

/** Figma "04 · Say hello": gradient card with headline and founder card. */
export function SayHello() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="px-2 pt-14 pb-8 md:px-4 md:py-10"
    >
      <div className="hello-card relative flex flex-col rounded-[8px] p-3 md:min-h-[clamp(480px,44.444vw,640px)] md:p-6">
        <Reveal>
          <h2
            id="contact-title"
            className="max-w-[326px] pt-5 type-hello md:max-w-none md:px-5 md:pt-5"
          >
            <span className="block text-text-muted">Have a project in mind?</span>
            <span className="block">
              Get in contact and let’s build what comes next.
            </span>
          </h2>
        </Reveal>

        <div className="mt-[55.5px] grid grid-cols-[112px_minmax(0,1fr)] gap-x-4 rounded-[6px] bg-text p-4 text-background md:mt-auto md:h-[180px] md:w-[600px] md:max-w-full md:grid-cols-[minmax(0,1fr)_160px] md:grid-rows-[auto_1fr] md:gap-x-0 md:self-end md:p-[10px]">
          <Image
            src={founder.photo}
            alt={founder.name}
            width={1086}
            height={1448}
            sizes="(min-width: 768px) 160px, 112px"
            className="size-[112px] rounded-[4px] object-cover object-top md:col-start-2 md:row-span-2 md:row-start-1 md:size-[160px] md:object-[50%_14.6%]"
          />

          <div className="self-center type-body md:col-start-1 md:row-start-1 md:self-start md:pt-2 md:pl-[10px]">
            <p className="font-medium">{founder.name}</p>
            <p className="text-text-muted">{founder.title}</p>
          </div>

          <div className="col-span-2 mt-5 flex flex-col items-center md:col-span-1 md:col-start-1 md:row-start-2 md:mt-0 md:flex-row md:gap-5 md:self-end md:pb-[10px] md:pl-[10px]">
            <ButtonLink href={site.mailto} className="h-12 w-full md:h-11 md:w-auto">
              Get in touch
            </ButtonLink>
            <a
              href={site.mailto}
              className="-mb-1 inline-flex h-11 items-center type-body md:mb-0"
            >
              <span className="link-underline">{site.email}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
