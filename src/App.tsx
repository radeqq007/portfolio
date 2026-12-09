import BackgroundTexture from "@/components/BackgroundTexture";
import Navbar from "@/components/Navbar";
import ProjectsSection from "@/components/ProjectsSection";
import TopSection from "@/components/TopSection";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import SkillsSection from "@/components/SkillsSection";
import Preloader from "@/components/Preloader";
import { useState, useRef } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PRELOADER_KEY = "hasSeenPreloader";

function App() {
  const lenisRef = useRef<Lenis>(null);

  useGSAP(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);
  });

  const [loading, setLoading] = useState(() => {
    try {
      return sessionStorage.getItem(PRELOADER_KEY) !== "true";
    } catch {
      return true;
    }
  });

  const onPreloaderComplete = () => {
    try {
      sessionStorage.setItem(PRELOADER_KEY, "true");
    } catch {}
    setLoading(false);
  };

  return (
    <>
      {loading && <Preloader onComplete={onPreloaderComplete} />}
      <Navbar lenis={lenisRef} />
      <TopSection />
      <ProjectsSection />
      <SkillsSection />
      <BackgroundTexture />
    </>
  );
}

export default App;
