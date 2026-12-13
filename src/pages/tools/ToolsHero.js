import { useState } from "react";
import "./ToolsHero.css";

function ToolsHero({ onSearch }) {
  const [query, setQuery] = useState("");

  const submit = (event) => {
    event.preventDefault();
    onSearch(query);
    document.getElementById("tools-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="tools-hero" aria-label="AI veterinary tools">
      <img src="/images/tools-hero.png" alt="" className="tools-hero__photo" />
      <div className="tools-hero__shade" />
      <div className="tools-hero__inner">
        <div className="tools-hero__copy">
          <div className="tools-hero__badge">
            <i className="fas fa-location-dot" aria-hidden="true" />
            19+ AI Veterinary Diagnostic Models • 24/7 Real-Time Triage
          </div>
          <h1>
            Next-Generation
            <br />
            <span>AI Veterinary Suite</span>
          </h1>
          <p>
            Empowering pet owners, clinics, and rescue shelters with 19+ state-of-the-art
            multi-modal diagnostic tools, automated record synthesis, and precision triage
            algorithms calibrated by board-certified veterinary pathologists.
          </p>

          <form className="tools-hero__search" onSubmit={submit}>
            <i className="fas fa-search" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => {
              setQuery(event.target.value);
              onSearch(event.target.value);
            }}
              placeholder="Search tools..."
              aria-label="Search diagnostic tools"
            />
            <button type="submit">
              <span className="tools-hero__search-cta-full">Explore AI Tools →</span>
              <span className="tools-hero__search-cta-short">Search →</span>
            </button>
          </form>

          <ul className="tools-hero__points">
            <li><i className="fas fa-bolt" aria-hidden="true" /> Sub-4s Multi-Modal Triage</li>
            <li><i className="fas fa-award" aria-hidden="true" /> 19 Specialised Clinical Models</li>
            <li><i className="fas fa-lock" aria-hidden="true" /> SOC-2 Compliant Vault</li>
          </ul>
        </div>

        <aside className="tools-hero__card" aria-hidden="true">
          <div className="tools-hero__card-top">
            <span><i className="fas fa-wave-square" /> Live Triage Telemetry</span>
            <em>Normal sinus</em>
          </div>
          <svg className="tools-hero__wave" viewBox="0 0 320 70" preserveAspectRatio="none">
            <polyline
              fill="none"
              stroke="#e87119"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
              points="0,40 28,40 40,40 52,18 64,52 76,28 90,40 150,40 162,40 174,16 186,54 198,26 214,40 260,40 272,40 284,20 296,50 308,32 320,40"
            />
          </svg>
          <div className="tools-hero__stats">
            <div><span>BPM Baseline</span><strong>94</strong></div>
            <div><span>SpO2 Level</span><strong>99%</strong></div>
            <div><span>Triage Score</span><strong className="is-green">1.0</strong></div>
          </div>
          <div className="tools-hero__queue">
            <i className="fas fa-user-group" />
            <span>Active Patient Queue</span>
            <strong>1,248 triaged today</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default ToolsHero;
