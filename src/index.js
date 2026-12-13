import React from "react";
import ReactDOM from "react-dom/client";
// Self-hosted (not CDN) so first paint never depends on a third-party
// domain's DNS/TLS round trip — on slow/high-latency mobile connections
// that extra hop was stalling icons and fonts for tens of seconds.
// Solid + brands only (skip all.min + unused v4 shims) — smaller CSS/fonts on first paint
import "@fortawesome/fontawesome-free/css/fontawesome.min.css";
import "@fortawesome/fontawesome-free/css/solid.min.css";
import "@fortawesome/fontawesome-free/css/brands.min.css";
// Only weights we actually use in UI
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./index.css";
import "./style/mobile-type.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import "./i18n";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { HelmetProvider } from "react-helmet-async";

// Production builds prerender routes into #root (see prerender.js). hydrateRoot()
// must adopt that HTML so we don't throw it away and re-render (Lighthouse: that
// rebuild was ~91% of LCP on throttled mobile).
//
// Local `npm start` serves an empty #root. Calling hydrateRoot() there makes
// React compare an empty shell to the full client tree (Suspense/lazy tools,
// etc.) and throws the noisy "Hydration failed..." overlay even though the app
// recovers. So: hydrate only when #root already has markup; otherwise createRoot.
const rootEl = document.getElementById("root");
const app = (
  <React.StrictMode>
    <HelmetProvider>
      <GoogleOAuthProvider clientId="342436478716-u2u4vgdfuncbd077uiedcvmhqrkrgpq2.apps.googleusercontent.com">
        <App />
      </GoogleOAuthProvider>
    </HelmetProvider>
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootEl, app);
} else {
  ReactDOM.createRoot(rootEl).render(app);
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
console.log("Build Timestamp: 2026-01-21 v3"); // Cache Buster
