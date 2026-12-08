import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import T from "./T";

const LegalLayout = ({ title, lastUpdated, children, description = "" }) => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
      <Navbar />

      <main className="flex-grow pt-10 px-4 pb-20">
        <Helmet>
            <title>{title} | AI Vet Doctor</title>
             <meta name="description" content={description || `${title} for AI Vet Doctor.`} />
             {/* Without this, every legal page silently inherited the
                 homepage's canonical from Dashboard.js's Helmet (baked into
                 the prerendered index.html these non-prerendered routes fall
                 back to) — Google was reading that and treating each legal
                 page as a duplicate "alternate" of the homepage instead of
                 indexing it on its own. Hardcoded origin, not
                 window.location.origin: prerender.js renders this against
                 http://127.0.0.1:8765 and bakes whatever origin is current
                 at render time straight into the static HTML. */}
             <link rel="canonical" href={`https://aivetdoctor.com${window.location.pathname}`} />
        </Helmet>
        
        <div className="max-w-4xl mx-auto mb-8 text-center">
             <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"><T>{title}</T></h1>
             {description && <p className="text-lg text-gray-600 max-w-2xl mx-auto"><T>{description}</T></p>}
             {lastUpdated && (
                <div className="mt-4 inline-flex items-center text-sm text-gray-500 bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <T>Last Updated:</T> {lastUpdated}
                </div>
             )}
        </div>

        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
             {/* Content Area */}
          <div className="p-8 md:p-12 text-gray-700 leading-relaxed text-lg space-y-8">
            {children}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

// Shared building blocks for the long, numbered-section legal documents
// (Medical Disclaimer, Privacy Policy, Terms of Service, Refund Policy) so
// each page doesn't hand-roll its own heading/list markup.
export const LegalSection = ({ heading, children, highlight = false }) => (
  <section className={highlight ? "bg-red-50 p-6 rounded-xl border border-red-100" : ""}>
    <h2 className={`text-2xl font-bold mb-4 ${highlight ? "text-red-600" : "text-gray-800"}`}>
      <T>{heading}</T>
    </h2>
    {children}
  </section>
);

// Only translates plain-string items -- callers occasionally pass JSX
// (e.g. a bullet containing a link), which <T> can't translate and
// correctly renders as-is instead.
export const LegalList = ({ items }) => (
  <ul className="list-disc list-inside space-y-2 ml-4">
    {items.map((item, i) => (
      <li key={i}>{typeof item === "string" ? <T>{item}</T> : item}</li>
    ))}
  </ul>
);

export default LegalLayout;
