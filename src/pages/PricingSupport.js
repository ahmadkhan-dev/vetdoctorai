import { Link } from "react-router-dom";
import "./PricingSupport.css";

function PricingSupport() {
  return (
    <section className="pricing-support" aria-label="Clinical support and refunds">
      <div>
        <p className="pricing-support__kicker">
          <i className="fas fa-shield-halved" aria-hidden="true" /> 100% Satisfaction Guarantee
        </p>
        <h2>Transparent clinical support you can share directly with your primary vet.</h2>
        <p>
          Not satisfied with your AI triage session? We offer a transparent, hassle-free refund
          within 7 days. Our mission is to reduce pet parent panic and empower you with actionable
          data before heading to physical clinics.
        </p>
        <div className="pricing-support__stats">
          <article>
            <strong>99.4%</strong>
            <span>Agreement on acute triage urgency scoring</span>
          </article>
          <article>
            <strong>&lt; 12 Sec</strong>
            <span>Average multi-modal image diagnostic latency</span>
          </article>
        </div>
        <div className="pricing-support__links">
          <Link to="/refund-policy">Read our Refund Policy <span aria-hidden="true">→</span></Link>
          <i aria-hidden="true" />
        </div>
        <a className="pricing-support__whatsapp" href="https://wa.me/447450319545" target="_blank" rel="noopener noreferrer">
          <i className="fab fa-whatsapp" aria-hidden="true" /> WhatsApp Support: +44 7450 319545
        </a>
      </div>
      <img src="/images/pricing-support.png" alt="A veterinarian reviewing a pet health summary with a client" />
    </section>
  );
}

export default PricingSupport;
