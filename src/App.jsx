import { LanguageProvider, ThemeProvider } from "./contexts";
import { ENABLED_SECTIONS } from "./data/siteData";
import { useSeoMeta } from "./hooks/useSeoMeta";
import GlowBackground from "./components/GlowBackground/GlowBackground";
import Header from "./components/Header/Header";
import Hero from "./components/Hero/Hero";
import About from "./components/About/About";
import Features from "./components/Features/Features";
import Portfolio from "./components/Portfolio/Portfolio";
import Pricing from "./components/Pricing/Pricing";
import Testimonials from "./components/Testimonials/Testimonials";
import Partners from "./components/Partners/Partners";
import FAQ from "./components/FAQ/FAQ";
import CTABanner from "./components/CTABanner/CTABanner";
import Contact from "./components/Contact/Contact";
import Footer from "./components/Footer/Footer";
import BackToTop from "./components/BackToTop/BackToTop";

import "./styles/main.scss";

const SECTION_COMPONENTS = {
  about: About,
  features: Features,
  portfolio: Portfolio,
  pricing: Pricing,
  testimonials: Testimonials,
  partners: Partners,
  faq: FAQ,
  cta: CTABanner,
  contact: Contact,
};

function LandingContent() {
  useSeoMeta();

  return (
    <div className="app">
      <GlowBackground />
      <Header />
      <main>
        <Hero />
        {ENABLED_SECTIONS.map((sectionId) => {
          const SectionComponent = SECTION_COMPONENTS[sectionId];
          return SectionComponent ? <SectionComponent key={sectionId} /> : null;
        })}
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <LandingContent />
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
