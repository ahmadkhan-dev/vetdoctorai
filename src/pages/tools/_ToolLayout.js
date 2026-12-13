import React from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "../../style/AIFeatures.css";
import "./ToolsTabs.css";
import "./ToolTheme.css";
import T from "../../components/T";
import { downloadResultAsPdf } from "./_toolHelpers";
import { tools as TOOL_CATALOG } from "../ToolsOverview";

const TOOL_CATEGORIES = [
  { id: "diagnosis", overviewId: "diagnosis", label: "Diagnosis", badge: "Health & Medical" },
  { id: "records", overviewId: "records", label: "Records", badge: "Records & Docs" },
  { id: "petcare", overviewId: "pet-care", label: "Pet Care", badge: "Pet Care" },
  { id: "utility", overviewId: "utility", label: "Utility", badge: "Utility Tools" },
];

function normalizeCategory(category) {
  if (category === "pet-care" || category === "petcare") return "petcare";
  return category;
}

function MoreAITools({ currentId }) {
  const current = TOOL_CATALOG.find((tool) => tool.id === currentId);
  if (!current) return null;
  const category = normalizeCategory(current.category);
  const related = TOOL_CATALOG
    .filter((tool) => tool.id !== currentId && normalizeCategory(tool.category) === category)
    .slice(0, 3);
  if (!related.length) return null;

  return (
    <section className="more-ai-tools" aria-label="More AI tools">
      <h2 className="more-ai-tools__title"><T>More AI tools</T></h2>
      <div className="more-ai-tools__grid">
        {related.map((tool) => (
          <Link key={tool.id} to={tool.path} className="more-ai-tools__card">
            <span className="more-ai-tools__icon" aria-hidden="true">
              <i className="fas fa-sparkles" />
            </span>
            <h3><T>{tool.chip || tool.title}</T></h3>
            <p><T>{tool.description}</T></p>
            <span className="more-ai-tools__cta">
              <T>Open tool</T> <i className="fas fa-arrow-right" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function ToolLayout({ icon: _icon, title, subtitle, children, about, richContent, badge }) {
  const location = useLocation();
  const activeId = location.pathname.replace(/^\/tools\//, "");
  const current = TOOL_CATALOG.find((tool) => tool.id === activeId);
  const categoryMeta = TOOL_CATEGORIES.find(
    (cat) => cat.overviewId === current?.category || cat.id === normalizeCategory(current?.category)
  );
  const badgeLabel = badge || categoryMeta?.badge || "AI Tool";

  return (
    <div className="tool-page min-h-screen">
      <Navbar />

      <div className="tool-page__shell">
        <main className="ai-features-container">
          <div className="tool-hero">
            <nav className="tool-hero__crumb" aria-label="Breadcrumb">
              <Link to="/"><T>Home</T></Link>
              <span aria-hidden="true">/</span>
              <Link to="/tools"><T>Tools</T></Link>
              <span aria-hidden="true">/</span>
              <span>{title}</span>
            </nav>

            <div className="tool-hero__badge">
              <span className="tool-hero__badge-dot" aria-hidden="true" />
              <T>{badgeLabel}</T>
            </div>

            <h1 className="tool-hero__title">{title}</h1>
            {subtitle && <p className="tool-hero__desc">{subtitle}</p>}
          </div>

          <motion.section
            className="ai-feature-section"
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="feature-content grid grid-cols-1 lg:grid-cols-2 gap-8">
              {children}
            </div>

            {about && (
              <section className="tool-about mt-8 md:mt-16 bg-white p-5 md:p-12 rounded-2xl md:rounded-3xl shadow-sm border border-gray-100">
                {about}
              </section>
            )}
          </motion.section>
        </main>

        {richContent && (
          <div className="tool-page__below">
            {richContent}
          </div>
        )}

        <div className="tool-page__below tool-page__below--tools">
          <MoreAITools currentId={activeId} />
        </div>
      </div>

      <Footer />
    </div>
  );
}

export const ResponseCard = ({ result, placeholderIcon, placeholderTitle, placeholderText, image }) => {
  const headingRef = React.useRef(null);

  React.useEffect(() => {
    // Without this, a freshly-rendered result can land above or below the
    // fold (depending on form length / viewport height) with no indication
    // the "Analysis Results" heading and Download PDF button exist up/down
    // the page -- users reported not seeing the download option at all.
    //
    // Scrolling itself triggers Navbar's `scrolled` state (window.scrollY >
    // 10), which flips the nav from static (taller, with vertical padding)
    // to `position: fixed` (shorter, no padding, overlaying the top of the
    // page) -- a plain scrollIntoView() lands the heading correctly for the
    // instant it runs, measured against the pre-scroll layout, and then the
    // nav's own resize/reflow shifts the page under it, leaving the heading
    // either short of or behind the now-floating nav. `scroll-margin-top`
    // doesn't reliably account for this because the margin is evaluated
    // against the OLD layout too. Instead, wait for the nav transition to
    // settle, then directly measure the remaining gap against the nav's
    // actual rendered bottom edge and correct for exactly that.
    if (result && headingRef.current) {
      headingRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      const settle = setTimeout(() => {
        const el = headingRef.current;
        if (!el) return;
        const nav = document.querySelector("nav");
        const navBottom = nav ? nav.getBoundingClientRect().bottom : 0;
        const gap = el.getBoundingClientRect().top - navBottom - 12;
        if (gap < 0) window.scrollBy({ top: gap, behavior: "smooth" });
      }, 500);
      return () => clearTimeout(settle);
    }
  }, [result]);

  return (
  <div className={`ai-response-card min-h-[400px] flex flex-col ${!result ? "is-empty justify-center items-center text-center" : ""}`}>
    {result ? (
      <div className="ai-response w-full">
        <div ref={headingRef} className="flex items-center justify-between gap-3 mb-4 border-b pb-2 flex-wrap">
          <h3 className="text-xl font-bold text-gray-900">Analysis Results</h3>
          <button
            type="button"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-full shadow transition"
            onClick={() =>
              downloadResultAsPdf({
                title: (document.title || "AI Vet Doctor Report").split("|")[0].trim(),
                html: result,
                image,
              })
            }
          >
            <i className="fas fa-download"></i> Download PDF
          </button>
        </div>
        {image && (
          <div className="mb-4">
            <img src={image} alt="Analyzed" className="max-h-64 rounded-lg shadow mx-auto" />
          </div>
        )}
        <div
          className="ai-response-content prose max-w-none text-gray-700"
          dangerouslySetInnerHTML={{ __html: result }}
        />
      </div>
    ) : (
      <div className="ai-response-placeholder">
        <div className="placeholder-icon-wrap" aria-hidden="true">
          <i className={`fas ${placeholderIcon || "fa-sparkles"}`}></i>
        </div>
        <h4 className="text-xl font-bold mb-2">{placeholderTitle}</h4>
        <p>{placeholderText}</p>
      </div>
    )}
  </div>
  );
};

// `guard`, when given, is awaited before the file picker opens (click) or a
// dropped file is accepted -- it returns false to block the interaction
// (e.g. it already redirected to sign-up or popped the paywall modal), so
// a user with no credits finds that out immediately instead of only after
// uploading a photo, filling out the form, and pressing Analyze.
export const ImageDropzone = ({ id, image, onFile, onClear, icon = "fa-cloud-upload-alt", hint = "Drag & drop or click to upload an image", guard }) => {
  const [dragActive, setDragActive] = React.useState(false);
  return (
    <div
      className={`file-upload p-10 text-center cursor-pointer transition ${dragActive ? "is-active" : ""}`}
      onDragEnter={() => setDragActive(true)}
      onDragLeave={() => setDragActive(false)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={async (e) => {
        e.preventDefault();
        setDragActive(false);
        if (!e.dataTransfer.files?.[0]) return;
        if (guard && !(await guard())) return;
        onFile(e.dataTransfer.files[0]);
      }}
      onClick={async () => {
        if (guard && !(await guard())) return;
        document.getElementById(id).click();
      }}
      style={{ minHeight: "220px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}
    >
      <input
        type="file"
        id={id}
        hidden
        accept="image/*"
        // Calling .click() on this (below) dispatches a real click event
        // that bubbles right back up to the wrapping div's onClick --
        // without this stop, that re-entry re-ran the (now async) guard on
        // every open, and since the re-entry happens outside the original
        // click's synchronous call stack, the browser also started
        // rejecting it as "not a user activation", surfacing as the picker
        // appearing to reopen/fail repeatedly instead of just opening once.
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />
      {!image ? (
        <>
          <div className="upload-icon-wrap" aria-hidden="true">
            <i className={`fas ${icon === "fa-cloud-upload-alt" || !icon ? "fa-arrow-up-from-bracket" : icon}`}></i>
          </div>
          <p className="upload-text">Click or drop image here</p>
          <p className="upload-hint text-sm mt-1">{hint}</p>
        </>
      ) : (
        <div className="preview-container relative">
          <img src={image} alt="Preview" className="max-h-48 rounded-lg shadow-md" />
          <button
            type="button"
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg"
            onClick={(e) => { e.stopPropagation(); onClear(); }}
            aria-label="Remove image"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
    </div>
  );
};
