import { Link } from "react-router-dom";
import "./ReviewsCta.css";

function ReviewsCta() {
  return (
    <section className="reviews-cta" aria-label="Get started">
      <div className="reviews-cta__card">
        <div className="reviews-cta__icon" aria-hidden="true">
          <i className="fas fa-shield-alt" />
        </div>

        <h2 className="reviews-cta__title">
          Experience Pathologist-Calibrated Care for Your Pet
        </h2>

        <p className="reviews-cta__text">
          Join thousands of relieved pet parents and forward-thinking veterinary
          professionals. Accurate, rapid triage is only seconds away.
        </p>

        <div className="reviews-cta__actions">
          <Link className="reviews-cta__btn reviews-cta__btn--primary" to="/tools/text-diagnosis">
            Check Symptoms Now →
          </Link>
          <Link className="reviews-cta__btn reviews-cta__btn--ghost" to="/pricing">
            View Pricing &amp; Plans
          </Link>
        </div>

        <div className="reviews-cta__trust">
          <span>
            <i className="fas fa-check-circle" aria-hidden="true" />
            SOC-2 Type II Certified
          </span>
          <span className="reviews-cta__dot" aria-hidden="true" />
          <span>
            <i className="fas fa-lock" aria-hidden="true" />
            256-Bit TLS Encryption
          </span>
          <span className="reviews-cta__dot" aria-hidden="true" />
          <span>
            <i className="fas fa-smile" aria-hidden="true" />
            100% Satisfaction Guarantee
          </span>
        </div>
      </div>
    </section>
  );
}

export default ReviewsCta;
