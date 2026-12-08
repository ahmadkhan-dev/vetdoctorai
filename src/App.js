// src/App.js
import React, { lazy, Suspense, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

import SingIn from "./pages/SingIn";
import SingUp from "./pages/SingUp";
import Dashboard from "./pages/Dashboard";
import AdminRoute from "./components/admin/AdminRoute";
import { TranslationProvider } from "./context/TranslationContext";
import PaywallModalHost from "./components/PaywallModalHost";
import CheckoutOtpModal from "./components/CheckoutOtpModal";

// Lazy-load secondary pages + tools so the homepage JS stays small.
const AboutUs = lazy(() => import("./components/AboutUs"));
const PricingPage = lazy(() => import("./pages/PricingPage"));
const ReviewsPage = lazy(() => import("./pages/ReviewsPage"));
const AccountUsage = lazy(() => import("./pages/AccountUsage"));
const Consultation = lazy(() => import("./pages/Consultation"));
const Blog = lazy(() => import("./components/Blog"));
const BlogDetails = lazy(() => import("./components/BlogDetails"));
const PrivacySection = lazy(() => import("./components/PrivacySection"));
const TermsSection = lazy(() => import("./components/TermsSection"));
const RefundPolicy = lazy(() => import("./components/RefundPolicy"));
const CookiePolicy = lazy(() => import("./components/CookiePolicy"));
const MedicalDisclaimer = lazy(() => import("./components/MedicalDisclaimer"));
const FAQSection = lazy(() => import("./components/FAQSection"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const ToolsOverview = lazy(() => import("./pages/ToolsOverview"));
const TextDiagnosis = lazy(() => import("./pages/tools/TextDiagnosis"));
const ImageDiagnosis = lazy(() => import("./pages/tools/ImageDiagnosis"));
const ParasiteDetector = lazy(() => import("./pages/tools/ParasiteDetector"));
const XrayAnalyzer = lazy(() => import("./pages/tools/XrayAnalyzer"));
const PrescriptionAnalyzer = lazy(() => import("./pages/tools/PrescriptionAnalyzer"));
const GroomingPlan = lazy(() => import("./pages/tools/GroomingPlan"));
const TrainingPlan = lazy(() => import("./pages/tools/TrainingPlan"));
const BreedAnalysis = lazy(() => import("./pages/tools/BreedAnalysis"));
const NameGenerator = lazy(() => import("./pages/tools/NameGenerator"));
const QRGenerator = lazy(() => import("./pages/tools/QRGenerator"));
const QRScanner = lazy(() => import("./pages/tools/QRScanner"));
const BarcodeScanner = lazy(() => import("./pages/tools/BarcodeScanner"));
const HealthRecords = lazy(() => import("./pages/tools/HealthRecords"));
const PregnancyPlanner = lazy(() => import("./pages/tools/PregnancyPlanner"));
const ClinicFinder = lazy(() => import("./pages/tools/ClinicFinder"));
const DentalHealthAssessment = lazy(() => import("./pages/tools/DentalHealthAssessment"));
const EyeHealthChecker = lazy(() => import("./pages/tools/EyeHealthChecker"));
const EcgInterpreter = lazy(() => import("./pages/tools/EcgInterpreter"));
const UltrasoundAnalyzer = lazy(() => import("./pages/tools/UltrasoundAnalyzer"));
const SoapNoteGenerator = lazy(() => import("./pages/tools/SoapNoteGenerator"));
const LabReportAnalyzer = lazy(() => import("./pages/tools/LabReportAnalyzer"));

const PageFallback = () => (
  <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#e87119" }}>
    <i className="fas fa-spinner fa-spin" style={{ fontSize: 28, marginRight: 12 }}></i>
    <span style={{ fontWeight: 600 }}>Loading...</span>
  </div>
);

const lazyPage = (node) => <Suspense fallback={<PageFallback />}>{node}</Suspense>;

// React Router doesn't reset scroll position on client-side navigation —
// without this, switching tools via the tab bar leaves the viewport wherever
// it was, so the new page never visibly "arrives" the way a real navigation
// would. If the URL includes a #hash (e.g. nav links like "How It Works"
// that jump to a section on the homepage), scroll to that element instead —
// otherwise it lands on top of the page with the target never visible.
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.replace("#", "");
      // The target element may not exist yet on first paint of a fresh
      // route (lazy chunks, images) — retry briefly instead of giving up.
      let attempts = 0;
      const tryScroll = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (attempts < 10) {
          attempts += 1;
          setTimeout(tryScroll, 100);
        }
      };
      tryScroll();
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function App() {
  return (
    <TranslationProvider>
    <Router>
      <ScrollToTop />
      <PaywallModalHost />
      <CheckoutOtpModal />
      <Routes>
        <Route path="/sign-up" element={<SingUp />} />
        <Route path="/sign-in" element={<SingIn />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/about-us" element={lazyPage(<AboutUs />)} />
        <Route path="/pricing" element={lazyPage(<PricingPage />)} />
        <Route path="/reviews" element={lazyPage(<ReviewsPage />)} />
        <Route path="/account/usage" element={lazyPage(<AccountUsage />)} />
        <Route path="/consultation" element={lazyPage(<Consultation />)} />
        <Route path="/category/:id" element={lazyPage(<Blog />)} />
        <Route path="/blogs" element={lazyPage(<Blog />)} />
        <Route path="/blog/:id" element={lazyPage(<BlogDetails />)} />
        <Route path="/terms-of-service" element={lazyPage(<TermsSection />)} />
        <Route path="/privacy-policy" element={lazyPage(<PrivacySection />)} />
        <Route path="/refund-policy" element={lazyPage(<RefundPolicy />)} />
        <Route path="/cookie-policy" element={lazyPage(<CookiePolicy />)} />
        <Route path="/medical-disclaimer" element={lazyPage(<MedicalDisclaimer />)} />
        <Route path="/faq" element={lazyPage(<FAQSection />)} />

        <Route path="/tools" element={lazyPage(<ToolsOverview />)} />
        <Route path="/tools/text-diagnosis" element={lazyPage(<TextDiagnosis />)} />
        <Route path="/tools/image-diagnosis" element={lazyPage(<ImageDiagnosis />)} />
        <Route path="/tools/parasite-detector" element={lazyPage(<ParasiteDetector />)} />
        <Route path="/tools/xray-analyzer" element={lazyPage(<XrayAnalyzer />)} />
        <Route path="/tools/prescription-analyzer" element={lazyPage(<PrescriptionAnalyzer />)} />
        <Route path="/tools/grooming" element={lazyPage(<GroomingPlan />)} />
        <Route path="/tools/training" element={lazyPage(<TrainingPlan />)} />
        <Route path="/tools/breed-analysis" element={lazyPage(<BreedAnalysis />)} />
        <Route path="/tools/name-generator" element={lazyPage(<NameGenerator />)} />
        <Route path="/tools/qr-generator" element={lazyPage(<QRGenerator />)} />
        <Route path="/tools/qr-scanner" element={lazyPage(<QRScanner />)} />
        <Route path="/tools/barcode-scanner" element={lazyPage(<BarcodeScanner />)} />
        <Route path="/tools/pet-records" element={lazyPage(<HealthRecords />)} />
        <Route path="/tools/pregnancy-planner" element={lazyPage(<PregnancyPlanner />)} />
        <Route path="/tools/clinic-finder" element={lazyPage(<ClinicFinder />)} />
        <Route path="/tools/dental-health-assessment" element={lazyPage(<DentalHealthAssessment />)} />
        <Route path="/tools/eye-health-checker" element={lazyPage(<EyeHealthChecker />)} />
        <Route path="/tools/ecg-interpreter" element={lazyPage(<EcgInterpreter />)} />
        <Route path="/tools/ultrasound-analyzer" element={lazyPage(<UltrasoundAnalyzer />)} />
        <Route path="/tools/soap-note-generator" element={lazyPage(<SoapNoteGenerator />)} />
        <Route path="/tools/lab-report-analyzer" element={lazyPage(<LabReportAnalyzer />)} />

        <Route
          path="/admin/*"
          element={
            <AdminRoute>
              {lazyPage(<AdminDashboard />)}
            </AdminRoute>
          }
        />
      </Routes>
    </Router>
    </TranslationProvider>
  );
}

export default App;
