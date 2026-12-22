import type { Metadata } from "next";
import { CornerLetters } from "@/components/frame/CornerLetters";
import { Footer } from "@/components/frame/Footer";
import { Nav } from "@/components/frame/Nav";
import { LeaveAtTop } from "@/components/motion/LeaveAtTop";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Opening } from "@/components/sections/Opening";
import { Services } from "@/components/sections/Services";
import { Work } from "@/components/sections/Work";
import { MothScene } from "@/scene/MothScene";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <LeaveAtTop />
      <MothScene />
      <CornerLetters />
      <Nav />
      <main className="relative z-10">
        <Opening />
        <About />
        <Services />
        <Work />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
