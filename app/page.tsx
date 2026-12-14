import LandingNav from "./components/LandingNav";
import HeroSection from "./components/HeroSection";
import AccountSummaryCard from "./components/AccountSummaryCard";
import HumanizerDetectorSection from "./components/HumanizerDetectorSection";
import TrustedByUniversities from "./components/Trusted";
import HowItWorks from "./components/HowItWorks";
import Demo from "./components/Demo";
import Features from "./components/Features";
import Testimonials from "./components/Testimonials";
import LandingPricing from "./components/LandingPricing";
import FAQ from "./components/FAQ";
import FinalCTA from "./components/FinalCTA";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <LandingNav />
      <main>
        <HeroSection />
        <AccountSummaryCard />
        <HumanizerDetectorSection />
        <TrustedByUniversities />
        <HowItWorks />
        <Demo />
        <Features />
        <Testimonials />
        <LandingPricing />
        <FAQ />
        <FinalCTA />
        <Footer />
      </main>
    </div>
  );
}
