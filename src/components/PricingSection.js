import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import T from "./T";
import { startCheckout } from "../utils/checkoutBus";

// Marketing copy per plan -- prices/credits/billing-cadence come live from
// the backend (GET /api/billing/plans, seeded from the same Airwallex
// Products/Prices actually used at checkout) so this can never drift out of
// sync with what a user is actually charged. Matched to the backend list by
// slug.
const PLAN_COPY = {
  trial: {
    desc: "Perfect for an urgent second opinion or a single diagnostic scan.",
    badge: null,
    featured: false,
    best: false,
    features: [
      "AI Symptom & Triage Diagnosis",
      "Image & Wound Visual Analysis",
      "Immediate Health Guidance & Recommendations",
      "Full Access to All 19+ AI Tools",
    ],
  },
  starter: {
    desc: "Great for routine health checkups and active pet parents.",
    badge: null,
    featured: false,
    best: false,
    features: [
      "Symptom, Skin & Wound Analysis",
      "Radiograph & X-Ray Screening",
      "Downloadable PDF Health Summary",
      "Multi-Species Support (Dogs, Cats, Horses, Birds)",
    ],
  },
  standard: {
    desc: "Best for multi-pet households and ongoing health tracking.",
    badge: { text: "GREAT VALUE", bg: "bg-emerald-100 text-emerald-700 border-emerald-300" },
    featured: false,
    best: false,
    features: [
      "All 19+ Diagnostic AI Tools Included",
      "Full Clinical SOAP Notes & History Tracking",
      "Faster Priority Processing Speed",
      "Digital ID Tag & Medical Records Keeper",
      "24/7 AI Veterinary Consultation Access",
    ],
  },
  professional: {
    desc: "Ideal for active breeders, rescues, and veterinary technicians.",
    badge: { text: "⭐ MOST POPULAR", bg: "bg-gradient-to-r from-[#6c63ff] to-[#ff6584] text-white shadow-md" },
    featured: true,
    best: false,
    features: [
      "Complete Access to All 19+ AI Diagnostic Tools",
      "Unlimited Patient Profiles & Timeline History",
      "Comprehensive Lab & Radiograph Interpretation",
      "Export PDF, Word (.doc) & WhatsApp Sharing",
      "High-Priority Dedicated AI Queue",
    ],
  },
  premium: {
    desc: "Maximum volume for veterinary clinics, shelters, and farms.",
    badge: { text: "🔥 BEST VALUE", bg: "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md" },
    featured: false,
    best: true,
    features: [
      "Complete Clinical Management System Included",
      "Multi-Patient & Multi-Staff Practice Records",
      "Custom Systems, Findings & History Items",
      "Advanced Clinic Statistics & Growth Analytics",
      "Highest Dedicated Priority Server Processing",
      "Priority Customer & Clinical Support",
    ],
  },
};

function PricingSection() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [banner, setBanner] = useState(null); // { type: 'success'|'cancelled'|'error', text }

  useEffect(() => {
    fetch("/api/billing/plans")
      .then((r) => r.json())
      .then((data) => setPlans(Array.isArray(data) ? data : []))
      .catch(() => setPlans([]));
  }, []);

  // Handles the return trip from Airwallex's hosted checkout page --
  // ?checkout=success|cancelled, and for success, ?sub=<pendingSubscriptionId>
  // so we can poll until the webhook has actually activated it (it can land
  // a second or two after the browser redirect does) before sending the
  // user on to return_to (the tool they were using, or /tools by default).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get("checkout");
    if (!checkout) return;

    if (checkout === "cancelled") {
      setBanner({ type: "cancelled", text: "Checkout was cancelled. No charge was made." });
      window.history.replaceState({}, "", "/pricing");
      return;
    }

    if (checkout === "success") {
      const subId = params.get("sub");
      const returnTo = params.get("return_to");
      window.history.replaceState({}, "", "/pricing");
      if (!subId) {
        setBanner({ type: "success", text: "Payment received! Your plan is being activated." });
        return;
      }
      setBanner({ type: "success", text: "Payment received! Activating your plan..." });
      let attempts = 0;
      const poll = async () => {
        attempts += 1;
        try {
          const res = await fetch(`/api/billing/checkout-status/${subId}`);
          const data = await res.json();
          if (data.status === "active") {
            setBanner({ type: "success", text: "Your plan is active! Redirecting..." });
            setTimeout(() => {
              window.location.href = returnTo || "/tools";
            }, 1200);
            return;
          }
        } catch (e) {
          // keep polling
        }
        if (attempts < 15) setTimeout(poll, 1000);
        else setBanner({ type: "success", text: "Payment received! It may take a minute to activate — refresh shortly." });
      };
      poll();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredPlans = plans.filter((plan) => {
    if (activeCategory === "personal") return Number(plan.price_usd) <= 20;
    if (activeCategory === "pro") return Number(plan.price_usd) >= 29;
    return true;
  });

  const handleSelectPlan = async (plan) => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) {
      navigate(`/sign-up?plan=${plan.slug}&return_to=${encodeURIComponent("/pricing")}`);
      return;
    }
    // Email-OTP verification (CheckoutOtpModal, mounted at the app root)
    // handles everything from here -- requesting the code, verifying it,
    // and only then redirecting to Airwallex.
    startCheckout(plan.id, "/tools");
  };

  return (
    <div className="container mx-auto px-4">
      <section id="pricing" className="pb-20 pt-4">
        {/* Header */}
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold tracking-wider uppercase mb-4">
            <span>💠</span> Simple Monthly Plans
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-5">
            <T>Simple, Transparent Pricing</T>
          </h2>
          <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
            <T>
              Try AI Vet Doctor for just $5, then subscribe monthly for full access to all 19+ AI veterinary tools. Cancel anytime.
            </T>
          </p>
        </div>

        {banner && (
          <div
            className={`max-w-2xl mx-auto mb-10 text-center text-sm font-medium rounded-xl py-3 px-5 ${
              banner.type === "success"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : banner.type === "cancelled"
                ? "bg-amber-50 text-amber-700 border border-amber-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* Filter Toggle */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex p-1 rounded-xl bg-gray-100 border border-gray-200">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-4 py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${
                activeCategory === "all" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <T>All Plans</T>
            </button>
            <button
              onClick={() => setActiveCategory("personal")}
              className={`px-4 py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${
                activeCategory === "personal" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <T>Pet Parents</T> ($5 - $20)
            </button>
            <button
              onClick={() => setActiveCategory("pro")}
              className={`px-4 py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${
                activeCategory === "pro" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <T>Clinics & Rescues</T> ($29 - $50)
            </button>
          </div>
        </div>

        {/* Plan Grid */}
        <div className="flex flex-wrap justify-center gap-5 max-w-[1440px] mx-auto items-stretch">
          {filteredPlans.map((plan) => {
            const copy = PLAN_COPY[plan.slug] || {};
            const isFeatured = copy.featured;
            const isBest = copy.best;

            return (
              <div
                key={plan.id}
                className={`relative bg-white rounded-2xl transition-all duration-300 flex flex-col justify-between pt-8 pb-6 px-5 w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-14px)] xl:w-[calc(20%-16px)] min-w-[230px] max-w-[300px] ${
                  isFeatured
                    ? "border-2 border-[#6c63ff] shadow-xl xl:-translate-y-2 ring-4 ring-indigo-50"
                    : isBest
                    ? "border-2 border-amber-400 shadow-lg xl:-translate-y-1"
                    : "border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-1"
                }`}
              >
                {copy.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                    <span className={`inline-flex items-center text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider whitespace-nowrap shadow-sm ${copy.badge.bg}`}>
                      <T>{copy.badge.text}</T>
                    </span>
                  </div>
                )}

                <div className="flex flex-col flex-1">
                  <div className="text-center mb-3">
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      <T>{plan.name}</T>
                    </h3>
                    <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-[#6c63ff] border border-purple-100">
                      {plan.credits} <T>Credits</T>
                    </span>
                  </div>

                  <div className="text-center mb-3">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className={`text-4xl font-black tracking-tight ${isFeatured ? "text-[#6c63ff]" : isBest ? "text-amber-600" : "text-gray-900"}`}>
                        ${plan.price_usd}
                      </span>
                      <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">
                        <T>one-time</T>
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-400 mt-1">
                      <T>No auto-renewal — buy more anytime</T>
                    </div>
                  </div>

                  <p className="text-gray-500 text-xs leading-relaxed text-center mb-4 min-h-[34px]">
                    <T>{copy.desc}</T>
                  </p>

                  <div className="h-px bg-gray-100 w-full mb-4"></div>

                  <ul className="space-y-2.5 mb-6 flex-1">
                    {(copy.features || []).map((feat, idx) => (
                      <li key={idx} className="flex items-start text-xs text-gray-600 leading-snug">
                        <svg
                          className={`w-3.5 h-3.5 mr-2 mt-0.5 flex-shrink-0 ${isFeatured ? "text-[#6c63ff]" : isBest ? "text-amber-500" : "text-emerald-500"}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>
                          <T>{feat}</T>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleSelectPlan(plan)}
                  className={`w-full py-2.5 px-4 font-bold text-xs sm:text-sm rounded-xl transition-all shadow-sm mt-auto ${
                    isFeatured
                      ? "bg-gradient-to-r from-[#6c63ff] to-[#ff6584] hover:opacity-95 text-white shadow-indigo-200 transform hover:scale-[1.02]"
                      : isBest
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-95 text-white shadow-amber-200 transform hover:scale-[1.02]"
                      : "bg-gray-900 hover:bg-gray-800 text-white"
                  }`}
                >
                  <T>Get</T> {plan.name} (${plan.price_usd})
                </button>
              </div>
            );
          })}
        </div>

        {/* Feature Comparison / Guarantee Note */}
        <div className="mt-14 max-w-4xl mx-auto bg-gradient-to-r from-[#faf8ff] via-white to-[#faf8ff] border border-indigo-100 rounded-2xl p-6 md:p-8 text-center shadow-sm">
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12 text-sm text-gray-700 font-medium">
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 text-lg">✓</span>
              <T>No Auto-Renewal</T>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 text-lg">✓</span>
              <T>Secure Payment via Airwallex</T>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 text-lg">✓</span>
              <T>Access to All 19+ AI Tools</T>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-500 text-lg">✓</span>
              <T>Encrypted & SOC 2 Compliant</T>
            </div>
          </div>
        </div>

        {/* Cancellation & Policy Links */}
        <div className="text-center mt-10">
          <a
            href="/refund-policy"
            className="inline-flex items-center gap-2 py-2.5 px-6 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-full border border-gray-200 transition-colors shadow-sm text-xs md:text-sm"
          >
            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <T>100% Satisfaction Guarantee — Refund Policy</T>
          </a>
          <p className="text-gray-500 text-xs md:text-sm mt-3">
            <T>Need help or custom clinic pricing?</T>{" "}
            <a href="mailto:support@aivetdoctor.com" className="text-[#6c63ff] font-semibold hover:underline">
              support@aivetdoctor.com
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}

export default PricingSection;
