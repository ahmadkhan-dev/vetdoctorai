import "./PricingHero.css";

const POINTS = [
  { icon: "fa-ban", tone: "orange", title: "No Auto-Renewal", text: "Pay only when you scan" },
  { icon: "fa-shield-halved", tone: "green", title: "Airwallex Certified", text: "PCI-DSS Level 1 Secure" },
  { icon: "fa-briefcase-medical", tone: "orange", title: "All 19+ AI Models", text: "Zero feature paywalls" },
  { icon: "fa-lock", tone: "blue", title: "7-Day Guarantee", text: "100% Refund guarantee" },
];

function PricingHero() {
  return (
    <section className="pricing-hero" aria-label="Pricing">
      <img src="/images/pricing-hero.png" alt="" className="pricing-hero__photo" />
      <div className="pricing-hero__shade" />
      <div className="pricing-hero__inner">
        <p className="pricing-hero__pill">
          <span className="pricing-hero__faces" aria-hidden="true">
            <i className="fas fa-paw" />
            <i className="fas fa-user" />
            <i className="fas fa-stethoscope" />
          </span>
          48,200+ Scans Completed
          <b />
          <em><i /> AI Models Online 24/7</em>
        </p>
        <h1>
          Simple, Transparent Pricing.
          <span>Zero Surprise Subscriptions.</span>
        </h1>
        <p>
          Prepaid clinical AI triage credits with complete transparency. Start with a $5
          single-triage trial, or unlock high-capacity multi-patient bundles. Top up anytime.
        </p>
        <ul>
          {POINTS.map((point) => (
            <li key={point.title}>
              <span className={`pricing-hero__icon pricing-hero__icon--${point.tone}`}>
                <i className={`fas ${point.icon}`} aria-hidden="true" />
              </span>
              <strong>{point.title}</strong>
              {point.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default PricingHero;
