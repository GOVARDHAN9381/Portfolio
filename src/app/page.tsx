import SmoothScroll from "@/components/cinema/smooth-scroll";
import ProgressBar from "@/components/cinema/progress-bar";
import MonitorFrame from "@/components/cinema/monitor-frame";
import GlitchTransitionDirector from "@/components/cinema/glitch-transition";
import { ScrollWorld, ScrollHud } from "@/components/portfolio/three/scroll-world";
import CursorStars from "@/components/portfolio/cursor-stars";
import Terminal from "@/components/site/terminal";
import MatrixRain from "@/components/site/matrix-rain";
import Extras from "@/components/site/extras";
import Nav from "@/components/site/nav";
import Hero from "@/components/site/hero";
import About from "@/components/site/about";
import Services from "@/components/site/services";
import Skills from "@/components/site/skills";
import Process from "@/components/site/process";
import Projects from "@/components/site/projects";
import Contact from "@/components/site/contact";

export default function Page() {
  return (
    <SmoothScroll>
      {/* the persistent 3D world — scroll drives the camera descent (restored) */}
      <ScrollWorld />

      {/* cinema chrome */}
      <ProgressBar />
      <MonitorFrame />
      <GlitchTransitionDirector />
      <div className="screen-scanlines" aria-hidden="true" />
      <div className="crt-vignette" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      {/* cursor star swarm */}
      <CursorStars />

      {/* NGR-OS terminal · matrix rain · konami overdrive */}
      <Terminal />
      <MatrixRain />
      <Extras />

      <Nav />
      <ScrollHud />

      {/* one long film: every section is a scene inside the monitor frame */}
      <main className="relative z-10">
        <Hero />
        <About />
        <Services />
        <Skills />
        <Process />
        <Projects />
        <Contact />
      </main>
    </SmoothScroll>
  );
}
