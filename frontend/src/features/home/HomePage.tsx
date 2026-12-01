/*
  UPORA home page (route "/"). One section per screen at 1440x900:
  hero (catalogue window), why (four feature cards), featured courses (real published courses
  from GET /courses), teachers, then the call to action and footer in one closing screen.
  "About Us" is its own page: /about (features/about/AboutPage.tsx).
*/
import { useEffect } from "react";
import { useLocation } from "react-router";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { HeroSection } from "./HeroSection";
import { TeachersSection } from "@/features/teachers/TeachersSection";
import { WhySection } from "./WhySection";
import { FeaturedCoursesSection } from "./FeaturedCoursesSection";
import { CallToAction } from "./CallToAction";

export function HomePage() {
  const { hash } = useLocation();

  // React Router does not scroll to #ids by itself (e.g. "/#teachers" from another page).
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <SiteHeader />
      <main id="main">
        <HeroSection />
        <WhySection />
        <FeaturedCoursesSection />
        <TeachersSection />
      </main>
      <SiteFooter fullScreen labelledBy="cta-title">
        <CallToAction />
      </SiteFooter>
    </>
  );
}
