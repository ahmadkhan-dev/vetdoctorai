// Same pub/sub pattern as paywallBus.js -- CheckoutOtpModal is mounted once
// at the app root, and anywhere a "Subscribe" button exists (PaywallModalHost,
// PricingSection) just calls startCheckout() instead of hitting
// /api/billing/checkout directly, so the email-OTP step is enforced in
// exactly one place for every plan purchase on the site.
let listener = null;

export function setCheckoutListener(fn) {
  listener = fn;
}

export function startCheckout(planId, returnTo) {
  if (listener) listener(planId, returnTo);
}
