import { HeroChevron } from "@/components/hero/HeroChevron";
import { IntroAnimation } from "@/components/motion/IntroAnimation";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Nav } from "@/components/nav/Nav";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { Intro } from "@/components/sections/Intro";
import { SayHello } from "@/components/sections/SayHello";
import { Services } from "@/components/sections/Services";

export default function Home() {
  return (
    <>
      <IntroAnimation />
      <a href="#main" className="skip-link type-body font-medium">
        Skip to content
      </a>
      <div data-intro-site className="relative">
        <Nav />
        <main id="main">
          <Hero>
            <HeroChevron />
          </Hero>
          <Intro />
          <Services />
          <SayHello />
        </main>
      </div>
      <Footer />
      <SmoothScroll />
    </>
  );
}
