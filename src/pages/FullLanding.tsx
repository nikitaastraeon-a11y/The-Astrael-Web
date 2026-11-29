import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ZodiacSection from "@/components/ZodiacSection";
import AscendantSection from "@/components/AscendantSection";
import ServicesSection from "@/components/ServicesSection";
import BookWaitlistSection from "@/components/BookWaitlistSection";
import NewsletterSection from "@/components/NewsletterSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import FooterSection from "@/components/FooterSection";
import CosmicScroll from "@/components/CosmicScroll";

const FullLanding = () => {
  return (
    <div className="min-h-screen relative">
      {/* Scroll-reactive cosmic starfield behind the whole page */}
      <CosmicScroll />
      <Navbar />
      <main className="relative z-10">
        <HeroSection />
        <AboutSection />
        <ZodiacSection />
        <AscendantSection />
        <ServicesSection />
        <TestimonialsSection />
        <BookWaitlistSection />
        <NewsletterSection />
        <FooterSection />
      </main>
    </div>
  );
};

export default FullLanding;
