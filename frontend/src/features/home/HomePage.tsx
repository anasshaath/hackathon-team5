/*
  UPORA home page (route "/"). One section per screen at 1440x900:
  hero (catalogue window), about (hub diagram), why (four feature cards), featured courses
  (real published courses from GET /courses), then the call to action and footer in one closing screen.
*/
import { useEffect } from "react";
import { useLocation } from "react-router";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { WhySection } from "./WhySection";
import { FeaturedCoursesSection } from "./FeaturedCoursesSection";
import { CallToAction } from "./CallToAction";

export function HomePage() {
  const { hash } = useLocation();

  // React Router does not scroll to #ids by itself (e.g. "/#about" from another page).
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <SiteHeader />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <WhySection />
        <FeaturedCoursesSection />
      </main>
      <SiteFooter fullScreen labelledBy="cta-title">
        <CallToAction />
      </SiteFooter>
    </>
  );
}
