import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { BrowserRouter, Routes, Route, useParams } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
import ScrollToTop from "./components/ScrollToTop";
import ScrollToTopButton from "./components/ScrollToTopButton";
import TrackingGate from "./components/tracking/TrackingGate";
import CampaignCapture from "./components/tracking/CampaignCapture";
import { FloatingActionsProvider } from "@/contexts/FloatingActionsContext";
import {
  markNotificationRendererReady,
  NOTIFICATION_RENDERER_EVENT,
  subscribeNotificationRendererRequest,
  wasNotificationRendererRequested,
} from "@/hooks/use-toast";
import ErrorBoundary, { ProductDetailErrorBoundary } from "./components/ErrorBoundary";
import Index from "./pages/Index";
import { loadLazyRoute } from "@/lib/lazyRouteRecovery";
const Sonner = lazy(() => import("@/components/ui/sonner").then(({ Toaster }) => ({ default: Toaster })));
const Collections = lazy(() => import("./pages/Collections"));
const StraightUpSmoothing = lazy(() => import("./pages/StraightUpSmoothing"));
const StickyBookBar = lazy(() => import("@/components/home/StickyBookBar"));
const CollectionDetail = lazy(() => import("./pages/CollectionDetail"));
const JenasDailyTrioPage = lazy(() => import("./pages/JenasDailyTrioPage"));

// All other routes are lazy-loaded to shrink the initial bundle.
// Prerendered HTML is already served statically, so the JS chunk only
// needs to download when the user navigates client-side.
const ProductDetail = lazy(() => loadLazyRoute(() => import("./pages/ProductDetail")));
const Services = lazy(() => import("./pages/Services"));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail"));
const Booking = lazy(() => import("./pages/Booking"));
const About = lazy(() => import("./pages/About"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogTopic = lazy(() => import("./pages/BlogTopic"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Updates = lazy(() => import("./pages/Updates"));
const UpdatePost = lazy(() => import("./pages/UpdatePost"));
const Contact = lazy(() => import("./pages/Contact"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation"));
const Shipping = lazy(() => import("./pages/Shipping"));
const Returns = lazy(() => import("./pages/Returns"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const SuburbRedirect = lazy(() => import("./pages/SuburbRedirect"));
const LocationPage = lazy(() => import("./pages/LocationPage"));
const AreasIndex = lazy(() => import("./pages/AreasIndex"));
const ShippingStatePage = lazy(() => import("./pages/ShippingStatePage"));
const Sitemap = lazy(() => import("./pages/Sitemap"));
const NotFound = lazy(() => import("./pages/NotFound"));

const Reviews = lazy(() => import("./pages/Reviews"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Glossary = lazy(() => import("./pages/Glossary"));
const ReviewFeedback = lazy(() => import("./pages/ReviewFeedback"));
const ReviewGoogle = lazy(() => import("./pages/ReviewGoogle"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const OfferFreeExtra = lazy(() => import("./pages/OfferFreeExtra"));
const BackToSchool = lazy(() => import("./pages/BackToSchool"));
const ServerError = lazy(() => import("./pages/ServerError"));
const EmailsIndex = lazy(() => import("./pages/EmailsIndex"));
const EmailPage = lazy(() => import("./pages/EmailPage"));

// Fallback while a lazy route chunk is downloading.
const RouteFallback = () => (
  <div className="min-h-screen bg-background" aria-label="Loading" />
);

const NotificationRenderer = () => {
  useEffect(() => {
    markNotificationRendererReady();
  }, []);

  return <Sonner />;
};

// Wrapper components that reset ErrorBoundary on route change
const CollectionRoute = () => {
  const { slug } = useParams();
  return (
    <ErrorBoundary key={slug}>
      <CollectionDetail />
    </ErrorBoundary>
  );
};

const ProductRoute = () => {
  const { handle } = useParams();
  return (
    <ProductDetailErrorBoundary key={handle}>
      <ProductDetail />
    </ProductDetailErrorBoundary>
  );
};

const AppContent = () => {
  const notificationWasRequested = useSyncExternalStore(
    subscribeNotificationRendererRequest,
    wasNotificationRendererRequested,
    () => false,
  );
  const [notificationIntentReady, setNotificationIntentReady] = useState(false);
  const notificationsReady = notificationWasRequested || notificationIntentReady;

  useEffect(() => {
    if (notificationsReady) return;

    const activateNotifications = () => setNotificationIntentReady(true);
    const intentEvents = ["pointerdown", "keydown", "focusin", NOTIFICATION_RENDERER_EVENT] as const;

    intentEvents.forEach((eventName) => {
      document.addEventListener(eventName, activateNotifications, { capture: true, once: true });
    });

    return () => {
      intentEvents.forEach((eventName) => {
        document.removeEventListener(eventName, activateNotifications, { capture: true });
      });
    };
  }, [notificationsReady]);

  return (
    <>
      {notificationsReady ? (
        <Suspense fallback={null}>
          <NotificationRenderer />
        </Suspense>
      ) : null}
      <FloatingActionsProvider>
        <BrowserRouter>
          <CampaignCapture />
          <CartProvider>
            <ScrollToTop />
            <ScrollToTopButton />
            <TrackingGate />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/straight-up-smoothing" element={<StraightUpSmoothing />} />
              <Route path="/collections" element={<Collections />} />
              <Route path="/collections/jenas-daily-trio" element={<JenasDailyTrioPage />} />
              <Route path="/collections/:slug" element={<CollectionRoute />} />
              <Route path="/products/:handle" element={<ProductRoute />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:categorySlug/:serviceSlug" element={<ServiceDetail />} />
              <Route path="/booking" element={<Booking />} />
              <Route path="/about" element={<About />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/topic/:topic" element={<BlogTopic />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/updates" element={<Updates />} />
              <Route path="/updates/:handle" element={<UpdatePost />} />
              <Route path="/emails" element={<EmailsIndex />} />
              <Route path="/emails/:slug" element={<EmailPage />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/offers/free-extra" element={<OfferFreeExtra />} />
              <Route path="/back-to-school" element={<BackToSchool />} />
              <Route path="/order-confirmation" element={<OrderConfirmation />} />
              <Route path="/suburbs/:suburb" element={<SuburbRedirect />} />
              <Route path="/areas" element={<AreasIndex />} />
              <Route path="/areas/:slug" element={<LocationPage />} />
              <Route path="/policies/shipping" element={<Shipping />} />
              <Route path="/shipping-to/:state" element={<ShippingStatePage />} />
              <Route path="/policies/returns" element={<Returns />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/sitemap" element={<Sitemap />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/glossary" element={<Glossary />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/reviews/feedback" element={<ReviewFeedback />} />
              <Route path="/reviews/google" element={<ReviewGoogle />} />

              <Route path="/404" element={<NotFound />} />
              <Route path="/500" element={<ServerError />} />
              <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            <Suspense fallback={null}>
              <StickyBookBar />
            </Suspense>
          </CartProvider>
        </BrowserRouter>
      </FloatingActionsProvider>
    </>
  );
};
export default AppContent;
