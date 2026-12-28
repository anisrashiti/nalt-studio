import type { Metadata } from "next";
import { CornerLetters } from "@/components/frame/CornerLetters";
import { Footer } from "@/components/frame/Footer";
import { Nav } from "@/components/frame/Nav";
import { ArriveAtFoot } from "@/components/motion/ArriveAtFoot";
import { LeaveAtTop } from "@/components/motion/LeaveAtTop";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Opening } from "@/components/sections/Opening";
import { Process } from "@/components/sections/Process";
import { Services } from "@/components/sections/Services";
import { Work } from "@/components/sections/Work";
import { search, services, site } from "@/content/site";
import { MothScene } from "@/scene/MothScene";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Tells search engines who NALT is, where it is and what it does. */
const business = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  url: site.url,
  email: site.email,
  logo: `${site.url}/brand/logo.svg`,
  image: `${site.url}/opengraph-image.jpg`,
  description: search.description,
  founder: { "@type": "Person", name: site.founder },
  address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: site.country },
  knowsAbout: services.items.map(({ name }) => name),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} />
      <SmoothScroll />
      <LeaveAtTop />
      <ArriveAtFoot />
      <MothScene />
      <CornerLetters />
      <Nav />
      <main className="relative z-10">
        <Opening />
        <About />
        <Work />
        <Services />
        <Process />
        <Contact />
      </main>
      {/* Shares the last screen with Contact, which keeps this much room for it. */}
      <div className="-mt-footer">
        <Footer />
      </div>
    </>
  );
}
