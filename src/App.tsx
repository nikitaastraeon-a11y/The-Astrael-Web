import { lazy, Suspense } from "react";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Routes, Route, Navigate, Outlet, matchPath } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import SmoothScroll from "@/components/SmoothScroll";
import StarCursor from "@/components/sky/StarCursor";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import InstallAppNudge from "@/components/InstallAppNudge";
import RouteErrorBoundary from "@/components/RouteErrorBoundary";
import ArtworkCheckoutHost from "@/components/checkout/ArtworkCheckoutHost";
import { lazyPage, type LazyPage } from "@/lib/lazyPage";

// Title, description, share tags and JSON-LD for client-side navigation. The pre-render
// already put them in each page's HTML, so this can arrive after the first paint.
const RouteSeo = lazy(() => import("@/components/RouteSeo"));
const NotFound = lazyPage(() => import("./pages/NotFound").then((m) => m.default));

// Every page is its own chunk, so heavy libraries (three.js, chart and poster renderers)
// load only with the routes that use them. main.tsx preloads the current route's chunk
// before the first render (preloadRoute below).
const Index = lazyPage(() => import("./pages/Index").then((m) => m.default));
const Horoscope = lazyPage(() => import("./pages/Horoscope").then((m) => m.default));
const Museum = lazyPage(() => import("./pages/Museum").then((m) => m.default));
const Shop = lazyPage(() => import("./pages/Shop").then((m) => m.default));
const CategoryPage = lazyPage(() => import("./pages/Shop").then((m) => m.CategoryPage));
const ProductPage = lazyPage(() => import("./pages/Shop").then((m) => m.ProductPage));
const Checkout = lazyPage(() => import("./pages/Checkout").then((m) => m.default));
const Letters = lazyPage(() => import("./pages/Letters").then((m) => m.default));
const Reviews = lazyPage(() => import("./pages/Reviews").then((m) => m.default));
const DesignLibrary = lazyPage(() => import("./pages/DesignLibrary").then((m) => m.default));
const Waitlist = lazyPage(() => import("./pages/Community").then((m) => m.Waitlist));
const LoginPage = lazyPage(() => import("./pages/LoginPage").then((m) => m.default));
const SignupPage = lazyPage(() => import("./pages/SignupPage").then((m) => m.default));
const SkyNow = lazyPage(() => import("./pages/SkyNow").then((m) => m.default));
const AboutMe = lazyPage(() => import("./pages/AboutMe").then((m) => m.default));
const ZodiacDetail = lazyPage(() => import("./pages/ZodiacDetail").then((m) => m.default));
const VedicChart = lazyPage(() => import("./pages/VedicChart").then((m) => m.default));
const TodaySky = lazyPage(() => import("./pages/TodaySky").then((m) => m.default));
const Transits = lazyPage(() => import("./pages/Transits").then((m) => m.default));
const AstroCartography = lazyPage(() => import("./pages/AstroCartography").then((m) => m.default));
const AstroPoster = lazyPage(() => import("./pages/AstroPoster").then((m) => m.default));
const MoonPhaseCalendar = lazyPage(() => import("./pages/MoonPhaseCalendar").then((m) => m.default));
const BirthSky = lazyPage(() => import("./pages/BirthSky").then((m) => m.default));
const FamilySky = lazyPage(() => import("./pages/FamilySky").then((m) => m.default));
const SynastryStudio = lazyPage(() => import("./pages/SynastryStudio").then((m) => m.default));
const OurStory = lazyPage(() => import("./pages/OurStory").then((m) => m.default));
const FirstSky = lazyPage(() => import("./pages/FirstSky").then((m) => m.default));
const ZodiacPoster = lazyPage(() => import("./pages/ZodiacPoster").then((m) => m.default));
const MoonPhase = lazyPage(() => import("./pages/MoonPhase").then((m) => m.default));
const AuraStudio = lazyPage(() => import("./pages/AuraStudio").then((m) => m.default));
const AuraClaudeStudio = lazyPage(() => import("./pages/AuraClaudeStudio").then((m) => m.default));
const CarouselStudio = lazyPage(() => import("./pages/CarouselStudio").then((m) => m.default));
const RectificationStudio = lazyPage(() => import("./pages/RectificationStudio").then((m) => m.default));
const ChartStudio = lazyPage(() => import("./pages/ChartStudio").then((m) => m.default));
const NavamsaStudio = lazyPage(() => import("./pages/NavamsaStudio").then((m) => m.default));
const HumanDesignStudio = lazyPage(() => import("./pages/HumanDesignStudio").then((m) => m.default));
const StarMap = lazyPage(() => import("./pages/StarMap").then((m) => m.default));
const StarUniverse = lazyPage(() => import("./pages/StarUniverse").then((m) => m.default));
const NewsletterCreator = lazyPage(() => import("./pages/NewsletterCreator").then((m) => m.default));
const dashboard = (name: "DashboardLayout" | "DashboardOverview" | "DashboardPeople" | "DashboardPerson" | "DashboardOrders" | "DashboardOrder" | "DashboardLibrary" | "DashboardProfile") =>
  lazyPage(() => import("./pages/Dashboard").then((m) => m[name]));
const DashboardLayout = dashboard("DashboardLayout");
const DashboardOverview = dashboard("DashboardOverview");
const DashboardPeople = dashboard("DashboardPeople");
const DashboardPerson = dashboard("DashboardPerson");
const DashboardOrders = dashboard("DashboardOrders");
const DashboardOrder = dashboard("DashboardOrder");
const DashboardLibrary = dashboard("DashboardLibrary");
const DashboardProfile = dashboard("DashboardProfile");

// Paper pages: shared Navbar + footer. Studios and tools sit in the same shell as every
// other page: one Navbar, one footer, one theme. A page here must never render its own
// <Navbar /> or its own palette.
const PAPER_ROUTES: [string, LazyPage][] = [
  ["/", Index], ["/horoscope", Horoscope], ["/museum", Museum],
  ["/shop", Shop], ["/shop/category/:categorySlug", CategoryPage], ["/shop/:slug", ProductPage],
  ["/checkout", Checkout], ["/letters", Letters], ["/reviews", Reviews], ["/design-library", DesignLibrary],
  ["/app-waitlist", Waitlist], ["/login", LoginPage], ["/signup", SignupPage], ["/sky-now", SkyNow], ["/about", AboutMe],
  ["/zodiac/:id", ZodiacDetail], ["/vedic-chart", VedicChart], ["/today", TodaySky], ["/transits", Transits],
  ["/astrocartography", AstroCartography], ["/astro-poster", AstroPoster], ["/moon-calendar", MoonPhaseCalendar],
  ["/birth-sky", BirthSky], ["/family-sky", FamilySky], ["/synastry", SynastryStudio], ["/our-story", OurStory],
  ["/first-sky", FirstSky], ["/zodiac-poster", ZodiacPoster], ["/moon-phase", MoonPhase],
  ["/aura-claude", AuraClaudeStudio], ["/aura-studio", AuraStudio], ["/carousel-studio", CarouselStudio],
  ["/rectification", RectificationStudio], ["/chart-studio", ChartStudio], ["/charts", NavamsaStudio], ["/human-design", HumanDesignStudio],
];
const DASHBOARD_ROUTES: [string, LazyPage][] = [
  ["people", DashboardPeople], ["people/:id", DashboardPerson], ["orders", DashboardOrders],
  ["orders/:id", DashboardOrder], ["library", DashboardLibrary], ["profile", DashboardProfile],
];
// Immersive full-screen skies (render their own glass Navbar).
const IMMERSIVE_ROUTES: [string, LazyPage][] = [["/star-map", StarMap], ["/star-universe", StarUniverse]];

/** Addresses that only redirect (the <Navigate> routes below). */
const REDIRECTS = ["/aura", "/aura-generator", "/moodboard-studio", "/full", "/landing", "/overview", "/classic", "/rectify", "/btr", "/chart", "/wheel", "/navamsa", "/navamsa-studio", "/navamsa-chart", "/hd", "/human-design-studio", "/bodygraph", "/reading/*", "/reading", "/membership/*", "/membership", "/testimonials", "/waitlist", "/founding", "/join", "/subscribe", "/checkout/membership", "/members", "/my-astrology", "/member-portal", "/account", "/orders", "/profile", "/admin"];

/** Loads the chunks the given path renders. main.tsx waits for this before the first render. */
export function preloadRoute(pathname: string): Promise<unknown> {
  const pages: LazyPage[] = [];
  for (const [path, page] of [...PAPER_ROUTES, ...IMMERSIVE_ROUTES, ["/admin/newsletter", NewsletterCreator] as [string, LazyPage]]) {
    if (matchPath({ path, end: true }, pathname)) pages.push(page);
  }
  if (matchPath({ path: "/dashboard", end: false }, pathname)) {
    pages.push(DashboardLayout);
    const child = DASHBOARD_ROUTES.find(([path]) => matchPath({ path: "/dashboard/" + path, end: true }, pathname));
    pages.push(child ? child[1] : DashboardOverview);
  }
  // Nothing matched (and it is not a redirect address): the 404 page renders.
  if (!pages.length && !REDIRECTS.some((path) => matchPath({ path, end: true }, pathname))) pages.push(NotFound);
  return Promise.all(pages.map((page) => page.preload()));
}

/** While a page's chunk loads after a click, the old page stays (startTransition); this is only a floor. */
const PageFallback = () => <main className="al-page" aria-busy="true" />;

const PaperLayout = () => (
  <>
    <Navbar />
    <Suspense fallback={<PageFallback />}><Outlet /></Suspense>
    <FooterSection />
    <InstallAppNudge />
  </>
);

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="the-astrael-theme" disableTransitionOnChange>
      <SmoothScroll />
      <StarCursor />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <Suspense fallback={null}><RouteSeo /></Suspense>
          <ArtworkCheckoutHost />
          <RouteErrorBoundary>
          <Routes>
            <Route element={<PaperLayout />}>
              {PAPER_ROUTES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardOverview />} />
                <Route path="people/new" element={<DashboardPerson key="new" />} />
                {DASHBOARD_ROUTES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
              </Route>
              <Route path="/aura" element={<Navigate to="/aura-studio" replace />} />
              <Route path="/aura-generator" element={<Navigate to="/aura-studio" replace />} />
              <Route path="/moodboard-studio" element={<Navigate to="/carousel-studio" replace />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {IMMERSIVE_ROUTES.map(([path, Page]) => (
              <Route key={path} path={path} element={<Suspense fallback={null}><Page /></Suspense>} />
            ))}

            {/* Old and short addresses. public/_redirects answers the same paths with a 301 first. */}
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
              <ProtectedRoute><Suspense fallback={null}><NewsletterCreator /></Suspense></ProtectedRoute>
            } />

          </Routes>
          </RouteErrorBoundary>
        </AuthProvider>
      </BrowserRouter>
  </ThemeProvider>
);

export default App;
