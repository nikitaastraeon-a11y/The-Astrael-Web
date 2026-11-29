import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import SmoothScroll from "@/components/SmoothScroll";
import Index from "./pages/Index";
import FullLanding from "./pages/FullLanding";
import AboutMe from "./pages/AboutMe";
import ZodiacDetail from "./pages/ZodiacDetail";
import NewsletterCreator from "./pages/NewsletterCreator";
import VedicChart from "./pages/VedicChart";
import StarUniverse from "./pages/StarUniverse";
import TodaySky from "./pages/TodaySky";
import Transits from "./pages/Transits";
import AstroCartography from "./pages/AstroCartography";
import AstroPoster from "./pages/AstroPoster";
import MoonPhaseCalendar from "./pages/MoonPhaseCalendar";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Shop from "./pages/Shop";
import SkyNow from "./pages/SkyNow";
import BirthSky from "./pages/BirthSky";
import FamilySky from "./pages/FamilySky";
import SynastryStudio from "./pages/SynastryStudio";
import OurStory from "./pages/OurStory";
import FirstSky from "./pages/FirstSky";
import ZodiacPoster from "./pages/ZodiacPoster";
import MoonPhase from "./pages/MoonPhase";
import AuraStudio from "./pages/AuraStudio";
import AuraClaudeStudio from "./pages/AuraClaudeStudio";
import ReadingCheckout from "./pages/ReadingCheckout";
import ReadingThankYou from "./pages/ReadingThankYou";
import MembershipWaitlist from "./pages/MembershipWaitlist";
import MembershipCheckout from "./pages/MembershipCheckout";
import MembershipThankYou from "./pages/MembershipThankYou";
import JustForNikita from "./pages/JustForNikita";
import CarouselStudio from "./pages/CarouselStudio";
import RectificationStudio from "./pages/RectificationStudio";
import ChartStudio from "./pages/ChartStudio";
import NavamsaStudio from "./pages/NavamsaStudio";
import HumanDesignStudio from "./pages/HumanDesignStudio";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <SmoothScroll />
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Index />} />
            <Route path="/full" element={<FullLanding />} />
            <Route path="/landing" element={<Navigate to="/full" replace />} />
            <Route path="/overview" element={<Navigate to="/full" replace />} />
            <Route path="/classic" element={<Navigate to="/full" replace />} />
            <Route path="/about" element={<AboutMe />} />
            <Route path="/zodiac/:id" element={<ZodiacDetail />} />
            <Route path="/vedic-chart" element={<VedicChart />} />
            <Route path="/star-universe" element={<StarUniverse />} />
            <Route path="/today" element={<TodaySky />} />
            <Route path="/transits" element={<Transits />} />
            <Route path="/astrocartography" element={<AstroCartography />} />
            <Route path="/astro-poster" element={<AstroPoster />} />
            <Route path="/moon-calendar" element={<MoonPhaseCalendar />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/sky-now" element={<SkyNow />} />
            <Route path="/birth-sky" element={<BirthSky />} />
            <Route path="/family-sky" element={<FamilySky />} />
            <Route path="/synastry" element={<SynastryStudio />} />
            <Route path="/our-story" element={<OurStory />} />
            <Route path="/first-sky" element={<FirstSky />} />
            <Route path="/zodiac-poster" element={<ZodiacPoster />} />
            <Route path="/moon-phase" element={<MoonPhase />} />
            <Route path="/aura" element={<AuraStudio />} />
            <Route path="/aura-claude" element={<AuraClaudeStudio />} />
            <Route path="/aura-studio" element={<AuraStudio />} />
            <Route path="/aura-generator" element={<AuraStudio />} />
            <Route path="/carousel-studio" element={<CarouselStudio />} />
            <Route path="/moodboard-studio" element={<CarouselStudio />} />
            <Route path="/rectification" element={<RectificationStudio />} />
            <Route path="/rectify" element={<Navigate to="/rectification" replace />} />
            <Route path="/btr" element={<Navigate to="/rectification" replace />} />
            <Route path="/chart-studio" element={<ChartStudio />} />
            <Route path="/chart" element={<Navigate to="/chart-studio" replace />} />
            <Route path="/wheel" element={<Navigate to="/chart-studio" replace />} />

            {/* Navamsa Chart Studio & Gallery */}
            <Route path="/charts" element={<NavamsaStudio />} />
            <Route path="/navamsa" element={<Navigate to="/charts" replace />} />
            <Route path="/navamsa-studio" element={<Navigate to="/charts" replace />} />
            <Route path="/navamsa-chart" element={<Navigate to="/charts" replace />} />

            {/* Human Design Studio & BodyGraph Generator */}
            <Route path="/human-design" element={<HumanDesignStudio />} />
            <Route path="/hd" element={<Navigate to="/human-design" replace />} />
            <Route path="/human-design-studio" element={<Navigate to="/human-design" replace />} />
            <Route path="/bodygraph" element={<Navigate to="/human-design" replace />} />

            {/* Standalone checkout & waitlist pages — no Navbar, reachable by direct link */}
            <Route path="/reading" element={<Navigate to="/reading/blueprint" replace />} />
            <Route path="/reading/thank-you" element={<ReadingThankYou />} />
            <Route path="/reading/:offer" element={<ReadingCheckout />} />
            
            {/* Membership Pages: Waitlist & Live Dodo Payments Checkout */}
            <Route path="/membership" element={<MembershipWaitlist />} />
            <Route path="/waitlist" element={<Navigate to="/membership" replace />} />
            <Route path="/founding" element={<Navigate to="/membership" replace />} />
            <Route path="/membership/checkout" element={<MembershipCheckout />} />
            <Route path="/join" element={<MembershipCheckout />} />
            <Route path="/subscribe" element={<MembershipCheckout />} />
            <Route path="/checkout/membership" element={<MembershipCheckout />} />
            <Route path="/membership/thank-you" element={<MembershipThankYou />} />
            <Route path="/membership/success" element={<Navigate to="/membership/thank-you" replace />} />

            {/* Secret Master Hub for Nikita */}
            <Route path="/just-for-nikita" element={<JustForNikita />} />
            <Route path="/nikita-hub" element={<Navigate to="/just-for-nikita" replace />} />
            <Route path="/nikita" element={<Navigate to="/just-for-nikita" replace />} />
            <Route path="/secret" element={<Navigate to="/just-for-nikita" replace />} />

            {/* Member Dashboard & Portal */}
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/members" element={<UserDashboard />} />
            <Route path="/my-astrology" element={<UserDashboard />} />
            <Route path="/member-portal" element={<UserDashboard />} />

            {/* Protected: admin only */}
            <Route path="/admin" element={
              <ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="/admin/newsletter" element={
              <ProtectedRoute requireAdmin><NewsletterCreator /></ProtectedRoute>
            } />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
