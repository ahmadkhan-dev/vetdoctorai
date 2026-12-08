// Tiny pub/sub so any of the 19 tool pages can pop the paywall modal (which
// is mounted once at the app root) without each one needing its own copy of
// the modal or threading a context provider through every tool route.
let listener = null;

export function setPaywallListener(fn) {
  listener = fn;
}

export function triggerPaywall(plans, returnTo) {
  if (listener) listener(plans, returnTo);
}

// Every AI tool's fetch call goes through this after getting a response --
// true means "stop, the modal is now showing", false means "keep handling
// the response as usual". Centralizing it here means all 11 React tool
// pages check for the paywall exactly the same way.
export async function checkPaywall(response) {
  if (response.status === 402) {
    const data = await response.json().catch(() => ({}));
    triggerPaywall(data.plans || [], window.location.pathname);
    return true;
  }
  return false;
}
