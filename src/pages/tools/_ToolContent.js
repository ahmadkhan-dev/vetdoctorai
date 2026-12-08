import React, { useState } from "react";
import { Helmet } from "react-helmet-async";

/**
 * Shared rich-content sections for every tool page. Each tool passes in its
 * own faq / howItWorks / useCases / related arrays; this component handles
 * presentation plus FAQPage and HowTo JSON-LD so Google is eligible for rich
 * results. Same-category tools are shown lower on the page by ToolLayout.
 */
export default function ToolContent({ toolName, faq = [], howItWorks = [], useCases = [] }) {
  const [open, setOpen] = useState(0);

  const faqLd = faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  const howToLd = howItWorks.length
    ? {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: `How to use the ${toolName}`,
        step: howItWorks.map((s, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: s.step,
          text: s.description,
        })),
      }
    : null;

  return (
    <>
      <Helmet>
        {faqLd && <script type="application/ld+json">{JSON.stringify(faqLd)}</script>}
        {howToLd && <script type="application/ld+json">{JSON.stringify(howToLd)}</script>}
      </Helmet>

      {howItWorks.length > 0 && (
        <section className="tool-panel">
          <h2 className="tool-panel__title">How It Works</h2>
          <p className="tool-panel__lead">A few simple steps from upload to insight.</p>
          <ol className="tool-howto">
            {howItWorks.map((s, i) => (
              <li key={i} className="tool-howto__card">
                <div className="tool-howto__num">{i + 1}</div>
                <h3>{s.step}</h3>
                <p>{s.description}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {useCases.length > 0 && (
        <section className="tool-panel">
          <h2 className="tool-panel__title">When to Use This Tool</h2>
          <p className="tool-panel__lead">Common situations where {toolName} helps you act fast.</p>
          <ul className="tool-usecases">
            {useCases.map((u, i) => (
              <li key={i} className="tool-usecases__card">
                <i className="fas fa-check-circle" aria-hidden="true" />
                <div>
                  <h3>{u.title}</h3>
                  <p>{u.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {faq.length > 0 && (
        <section className="tool-panel">
          <h2 className="tool-panel__title">Frequently Asked Questions</h2>
          <p className="tool-panel__lead">Everything pet owners ask about the {toolName}.</p>
          <div className="tool-faq">
            {faq.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={i} className={`tool-faq__item ${isOpen ? "is-open" : ""}`}>
                  <button
                    type="button"
                    className="tool-faq__q"
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    aria-expanded={isOpen}
                  >
                    <span>{f.q}</span>
                    <i className={`fas fa-chevron-down ${isOpen ? "is-open" : ""}`} aria-hidden="true" />
                  </button>
                  {isOpen && <div className="tool-faq__a">{f.a}</div>}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
