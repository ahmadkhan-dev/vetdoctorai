import React, { useEffect, useRef, useState } from "react";
import { setCheckoutListener } from "../utils/checkoutBus";

const DIGITS = 6;

// Mounted once at the app root (App.js), alongside PaywallModalHost. Every
// "Subscribe" button on the site -- the paywall modal's and the pricing
// page's -- calls startCheckout() from checkoutBus instead of hitting
// /api/billing/checkout directly, so this is the one place the mandatory
// email-OTP step lives before any Airwallex session is created.
export default function CheckoutOtpModal() {
  const [open, setOpen] = useState(false);
  const [planId, setPlanId] = useState(null);
  const [returnTo, setReturnTo] = useState(null);
  const [stage, setStage] = useState("sending"); // sending | entry | verifying | redirecting
  const [maskedEmail, setMaskedEmail] = useState("");
  const [digits, setDigits] = useState(Array(DIGITS).fill(""));
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const inputsRef = useRef([]);

  const user = () => JSON.parse(localStorage.getItem("user") || "null");

  const requestOtp = async (pid, rt) => {
    setStage("sending");
    setError("");
    setDigits(Array(DIGITS).fill(""));
    try {
      const res = await fetch("/api/billing/checkout/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": user()?.id },
        body: JSON.stringify({ planId: pid, returnTo: rt }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 429) {
          setCooldown(data.retryAfterSeconds || 45);
          setStage("entry");
          setError(data.message || "Please wait before requesting another code.");
          return;
        }
        throw new Error(data.message || data.error || "Could not send verification code.");
      }
      setMaskedEmail(data.maskedEmail || "");
      setCooldown(45);
      setStage("entry");
      setTimeout(() => inputsRef.current[0]?.focus(), 50);
    } catch (e) {
      setError(e.message || "Something went wrong sending the code.");
      setStage("entry");
    }
  };

  useEffect(() => {
    setCheckoutListener((pid, rt) => {
      setPlanId(pid);
      setReturnTo(rt);
      setOpen(true);
      requestOtp(pid, rt);
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const close = () => {
    setOpen(false);
    setStage("sending");
    setError("");
    setDigits(Array(DIGITS).fill(""));
  };

  const setDigit = (i, val) => {
    if (!/^[0-9]?$/.test(val)) return;
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (val && i < DIGITS - 1) inputsRef.current[i + 1]?.focus();
  };

  const onKeyDown = (i, e) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) inputsRef.current[i - 1]?.focus();
  };

  const onPaste = (e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, DIGITS);
    if (!text) return;
    e.preventDefault();
    setDigits(Array(DIGITS).fill("").map((_, i) => text[i] || ""));
    inputsRef.current[Math.min(text.length, DIGITS - 1)]?.focus();
  };

  const code = digits.join("");
  const canVerify = code.length === DIGITS && stage === "entry";

  const verify = async () => {
    if (!canVerify) return;
    setStage("verifying");
    setError("");
    try {
      const res = await fetch("/api/billing/checkout/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": user()?.id },
        body: JSON.stringify({ planId, code }),
      });
      const data = await res.json();
      if (!res.ok || !data.checkoutUrl) {
        setError(data.message || data.error || "Verification failed.");
        setDigits(Array(DIGITS).fill(""));
        inputsRef.current[0]?.focus();
        setStage("entry");
        return;
      }
      setStage("redirecting");
      window.location.href = data.checkoutUrl;
    } catch (e) {
      setError(e.message || "Something went wrong verifying your code.");
      setStage("entry");
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center bg-gray-900/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && stage !== "verifying" && stage !== "redirecting" && close()}
    >
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8">
        {stage !== "verifying" && stage !== "redirecting" && (
          <button
            type="button"
            onClick={close}
            className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 transition"
            aria-label="Close"
          >
            <i className="fas fa-times"></i>
          </button>
        )}

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-r from-[#6c63ff] to-[#ff6584] text-white text-2xl mb-4">
            <i className="fas fa-envelope-open-text"></i>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-2">Verify It's You</h2>
          {stage === "sending" ? (
            <p className="text-gray-600 text-sm">Sending a verification code to your email…</p>
          ) : (
            <p className="text-gray-600 text-sm">
              Enter the 6-digit code we sent to <span className="font-semibold text-gray-800">{maskedEmail}</span>
            </p>
          )}
        </div>

        {stage === "sending" ? (
          <div className="flex justify-center py-6">
            <i className="fas fa-spinner fa-spin text-3xl text-[#6c63ff]"></i>
          </div>
        ) : (
          <>
            <div className="flex justify-center gap-2 sm:gap-3 mb-5" onPaste={onPaste}>
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => (inputsRef.current[i] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={d}
                  disabled={stage === "verifying" || stage === "redirecting"}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => onKeyDown(i, e)}
                  className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:border-[#6c63ff] focus:outline-none disabled:bg-gray-50 disabled:opacity-60"
                />
              ))}
            </div>

            {error && (
              <div className="mb-4 text-center text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl py-2.5 px-4">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={verify}
              disabled={!canVerify || stage === "verifying" || stage === "redirecting"}
              className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#6c63ff] to-[#ff6584] hover:opacity-95 transition disabled:opacity-50 shadow-lg mb-4"
            >
              {stage === "verifying" ? (
                <><i className="fas fa-spinner fa-spin mr-2"></i> Verifying…</>
              ) : stage === "redirecting" ? (
                <><i className="fas fa-spinner fa-spin mr-2"></i> Opening secure payment…</>
              ) : (
                "Verify & Continue"
              )}
            </button>

            <div className="text-center">
              {cooldown > 0 ? (
                <p className="text-xs text-gray-400">Resend code in {cooldown}s</p>
              ) : (
                <button
                  type="button"
                  onClick={() => requestOtp(planId, returnTo)}
                  disabled={stage === "verifying" || stage === "redirecting"}
                  className="text-xs font-semibold text-[#6c63ff] hover:underline disabled:opacity-50"
                >
                  Resend code
                </button>
              )}
            </div>
          </>
        )}

        <p className="text-center text-[11px] text-gray-400 mt-6">
          This verification step keeps your subscription secure before opening Airwallex's payment page.
        </p>
      </div>
    </div>
  );
}
