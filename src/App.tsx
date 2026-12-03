import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import SmoothScroll from "@/components/SmoothScroll";
import StarCursor from "@/components/sky/StarCursor";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import InstallAppNudge from "@/components/InstallAppNudge";
import RouteSeo from "@/components/RouteSeo";
import RouteErrorBoundary from "@/components/RouteErrorBoundary";
import DesignLibrary from "./pages/DesignLibrary";
import Index from "./pages/Index";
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
import Shop, { ProductPage } from "./pages/Shop";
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
import CarouselStudio from "./pages/CarouselStudio";
import RectificationStudio from "./pages/RectificationStudio";
import ChartStudio from "./pages/ChartStudio";
import NavamsaStudio from "./pages/NavamsaStudio";
import HumanDesignStudio from "./pages/HumanDesignStudio";
import Horoscope from "./pages/Horoscope";
import Museum from "./pages/Museum";
import StarMap from "./pages/StarMap";
import Checkout, { ArtworkCheckout } from "./pages/Checkout";
import { DashboardLayout, DashboardLibrary, DashboardOrder, DashboardOrders, DashboardOverview, DashboardPeople, DashboardPerson, DashboardProfile } from "./pages/Dashboard";
import { Waitlist } from "./pages/Community";
import Letters from "./pages/Letters";
import Reviews from "./pages/Reviews";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Shell for the paper-style pages, which do not render their own Navbar.
const PaperLayout = () => (
  <>
    <Navbar />
    <Outlet />
    <FooterSection />
    <InstallAppNudge />
  </>
);

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="the-astrael-theme" disableTransitionOnChange>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <SmoothScroll />
      <StarCursor />
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <RouteSeo />
          <ArtworkCheckout />
          <RouteErrorBoundary>
          <Routes>
            {/* Paper pages: shared Navbar + footer */}
            <Route element={<PaperLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/horoscope" element={<Horoscope />} />
              <Route path="/museum" element={<Museum />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/shop/:id" element={<ProductPage />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/letters" element={<Letters />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/design-library" element={<DesignLibrary />} />
              <Route path="/app-waitlist" element={<Waitlist />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardOverview />} />
                <Route path="people" element={<DashboardPeople />} />
                <Route path="people/new" element={<DashboardPerson key="new" />} />
                <Route path="people/:id" element={<DashboardPerson />} />
                <Route path="orders" element={<DashboardOrders />} />
                <Route path="orders/:id" element={<DashboardOrder />} />
                <Route path="library" element={<DashboardLibrary />} />
                <Route path="profile" element={<DashboardProfile />} />
              </Route>
              <Route path="/sky-now" element={<SkyNow />} />
              <Route path="/about" element={<AboutMe />} />
              <Route path="*" element={<NotFound />} />

              {/* Studios and tools. They sit inside the same shell as every
                  other page: one Navbar, one footer, one theme. A page here
                  must never render its own <Navbar /> or its own palette. */}
              <Route path="/zodiac/:id" element={<ZodiacDetail />} />
              <Route path="/vedic-chart" element={<VedicChart />} />
              <Route path="/today" element={<TodaySky />} />
              <Route path="/transits" element={<Transits />} />
              <Route path="/astrocartography" element={<AstroCartography />} />
              <Route path="/astro-poster" element={<AstroPoster />} />
              <Route path="/moon-calendar" element={<MoonPhaseCalendar />} />
              <Route path="/birth-sky" element={<BirthSky />} />
              <Route path="/family-sky" element={<FamilySky />} />
              <Route path="/synastry" element={<SynastryStudio />} />
              <Route path="/our-story" element={<OurStory />} />
              <Route path="/first-sky" element={<FirstSky />} />
              <Route path="/zodiac-poster" element={<ZodiacPoster />} />
              <Route path="/moon-phase" element={<MoonPhase />} />
              <Route path="/aura" element={<Navigate to="/aura-studio" replace />} />
              <Route path="/aura-claude" element={<AuraClaudeStudio />} />
              <Route path="/aura-studio" element={<AuraStudio />} />
              <Route path="/aura-generator" element={<Navigate to="/aura-studio" replace />} />
              <Route path="/carousel-studio" element={<CarouselStudio />} />
              <Route path="/moodboard-studio" element={<Navigate to="/carousel-studio" replace />} />
              <Route path="/rectification" element={<RectificationStudio />} />
              <Route path="/chart-studio" element={<ChartStudio />} />
              <Route path="/charts" element={<NavamsaStudio />} />
              <Route path="/human-design" element={<HumanDesignStudio />} />
            </Route>

            {/* Immersive full-screen skies (render their own glass Navbar) */}
            <Route path="/star-map" element={<StarMap />} />
            <Route path="/star-universe" element={<StarUniverse />} />

            <Route path="/full" element={<Navigate to="/" replace />} />
            <Route path="/landing" element={<Navigate to="/" replace />} />
            <Route path="/overview" element={<Navigate to="/" replace />} />
            <Route path="/classic" element={<Navigate to="/" replace />} />
            <Route path="/rectify" element={<Navigate to="/rectification" replace />} />
            <Route path="/btr" element={<Navigate to="/rectification" replace />} />
            <Route path="/chart" element={<Navigate to="/chart-studio" replace />} />
            <Route path="/wheel" element={<Navigate to="/chart-studio" replace />} />
            <Route path="/navamsa" element={<Navigate to="/charts" replace />} />
            <Route path="/navamsa-studio" element={<Navigate to="/charts" replace />} />
            <Route path="/navamsa-chart" element={<Navigate to="/charts" replace />} />
            <Route path="/hd" element={<Navigate to="/human-design" replace />} />
            <Route path="/human-design-studio" element={<Navigate to="/human-design" replace />} />
            <Route path="/bodygraph" element={<Navigate to="/human-design" replace />} />

            {/* Old URLs from the removed reading/membership/dashboard pages */}
            <Route path="/reading/*" element={<Navigate to="/shop" replace />} />
            <Route path="/reading" element={<Navigate to="/shop" replace />} />
            <Route path="/membership/*" element={<Navigate to="/letters" replace />} />
            <Route path="/membership" element={<Navigate to="/letters" replace />} />
            <Route path="/testimonials" element={<Navigate to="/reviews" replace />} />
            <Route path="/waitlist" element={<Navigate to="/app-waitlist" replace />} />
            <Route path="/founding" element={<Navigate to="/letters" replace />} />
            <Route path="/join" element={<Navigate to="/checkout?item=letters" replace />} />
            <Route path="/subscribe" element={<Navigate to="/checkout?item=letters" replace />} />
            <Route path="/checkout/membership" element={<Navigate to="/checkout?item=letters" replace />} />
            <Route path="/members" element={<Navigate to="/dashboard" replace />} />
            <Route path="/my-astrology" element={<Navigate to="/dashboard" replace />} />
            <Route path="/member-portal" element={<Navigate to="/dashboard" replace />} />
            <Route path="/account" element={<Navigate to="/dashboard" replace />} />
            <Route path="/orders" element={<Navigate to="/dashboard/orders" replace />} />
            <Route path="/profile" element={<Navigate to="/dashboard/profile" replace />} />

            {/* Signed-in only */}
            <Route path="/admin" element={<Navigate to="/admin/newsletter" replace />} />
            <Route path="/admin/newsletter" element={
              <ProtectedRoute><NewsletterCreator /></ProtectedRoute>
            } />

          </Routes>
          </RouteErrorBoundary>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </ThemeProvider>
);

export default App;
