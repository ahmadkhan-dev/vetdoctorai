import React, { useEffect, useState } from "react";
import { setPaywallListener } from "../utils/paywallBus";
import { startCheckout } from "../utils/checkoutBus";

// Visual treatment per plan slug -- mirrors the main Pricing page's badges
// so a user who already saw /pricing recognizes the same plans here.
const PLAN_STYLE = {
  trial: { icon: "fa-flask", badge: null },
  starter: { icon: "fa-paw", badge: null },
  standard: { icon: "fa-shield-alt", badge: { text: "GREAT VALUE", cls: "bg-emerald-100 text-emerald-700 border-emerald-300" } },
  professional: { icon: "fa-star", badge: { text: "MOST POPULAR", cls: "bg-gradient-to-r from-[#6c63ff] to-[#ff6584] text-white" }, featured: true },
  premium: { icon: "fa-crown", badge: { text: "BEST VALUE", cls: "bg-gradient-to-r from-amber-500 to-orange-500 text-white" }, best: true },
};

// Mounted once at the app root (App.js). Every tool page triggers this via
// paywallBus instead of rendering its own copy, so there's exactly one
// paywall UI and one checkout flow to maintain across all 19 tools.
export default function PaywallModalHost() {
  const [state, setState] = useState(null); // { plans, returnTo }

  useEffect(() => {
    setPaywallListener((plans, returnTo) => {
      setState({ plans, returnTo });
    });
  }, []);

  useEffect(() => {
    if (!state) return;
    const onKey = (e) => e.key === "Escape" && setState(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [state]);

  if (!state) return null;

  const close = () => setState(null);

  const handleSubscribe = async (planId) => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) {
      window.location.href = `/sign-up?return_to=${encodeURIComponent(state.returnTo || "/pricing")}`;
      return;
    }
    // Email-OTP verification (CheckoutOtpModal, mounted at the app root)
    // handles everything from here -- requesting the code, verifying it,
    // and only then redirecting to Airwallex.
    startCheckout(planId, state.returnTo);
    close();
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-gray-900/70 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl">
        {/* Header band */}
        <div className="relative bg-gradient-to-r from-[#6c63ff] to-[#ff6584] px-6 sm:px-10 py-10 sm:py-12 text-center rounded-t-3xl overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
          <button
            type="button"
            onClick={close}
            className="absolute top-5 right-5 w-10 h-10 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition"
            aria-label="Close"
          >
            <i className="fas fa-times text-lg"></i>
          </button>
          <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 text-white text-3xl mb-5 shadow-lg">
            <i className="fas fa-lock"></i>
          </div>
          <h2 className="relative text-3xl sm:text-4xl font-extrabold text-white mb-3 tracking-tight">Get More Credits to Continue</h2>
          <p className="relative text-white/90 text-base sm:text-lg max-w-xl mx-auto">
            You're out of AI credits. Choose a plan to keep using this tool — access unlocks instantly after payment.
          </p>
        </div>

        <div className="px-6 sm:px-10 py-8 sm:py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            {state.plans.map((plan) => {
              const style = PLAN_STYLE[plan.slug] || { icon: "fa-paw", badge: null };
              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col items-center text-center rounded-2xl p-5 sm:p-6 transition-all duration-200 ${
                    style.featured
                      ? "border-2 border-[#6c63ff] shadow-xl lg:-translate-y-2 ring-4 ring-indigo-50"
                      : style.best
                      ? "border-2 border-amber-400 shadow-lg lg:-translate-y-1"
                      : "border border-gray-200 hover:border-[#6c63ff] hover:shadow-lg hover:-translate-y-1"
                  }`}
                >
                  {style.badge && (
                    <span className={`absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider whitespace-nowrap shadow-sm ${style.badge.cls}`}>
                      {style.badge.text}
                    </span>
                  )}

                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl mb-3 mt-1 ${
                      style.featured
                        ? "bg-gradient-to-r from-[#6c63ff] to-[#ff6584] text-white"
                        : style.best
                        ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                        : "bg-indigo-50 text-[#6c63ff]"
                    }`}
                  >
                    <i className={`fas ${style.icon}`}></i>
                  </div>

                  <h3 className="font-bold text-gray-900 text-lg">{plan.name}</h3>

                  <div className="my-3">
                    <span className={`text-3xl font-black ${style.featured ? "text-[#6c63ff]" : style.best ? "text-amber-600" : "text-gray-900"}`}>
                      ${plan.price_usd}
                    </span>
                    <span className="text-gray-400 text-xs font-semibold uppercase tracking-wide ml-1">
                      {plan.is_recurring ? "/month" : "one-time"}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-gray-500 mb-5 bg-gray-50 border border-gray-100 rounded-full px-3 py-1">
                    <i className="fas fa-bolt text-amber-500 mr-1"></i>
                    {plan.credits} AI credits
                  </p>

                  <button
                    type="button"
                    onClick={() => handleSubscribe(plan.id)}
                    className={`mt-auto w-full py-3 px-3 text-sm font-bold rounded-xl transition shadow-sm ${
                      style.featured
                        ? "bg-gradient-to-r from-[#6c63ff] to-[#ff6584] hover:opacity-95 text-white shadow-indigo-200"
                        : style.best
                        ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-95 text-white shadow-amber-200"
                        : "bg-gray-900 hover:bg-gray-800 text-white"
                    }`}
                  >
                    Get Credits
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-8">
            <i className="fas fa-lock"></i>
            You'll be redirected to Airwallex's secure payment page to complete your purchase.
          </div>
        </div>
      </div>
    </div>
  );
}
