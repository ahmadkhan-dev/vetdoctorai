import { useState } from "react";
import { Link } from "react-router-dom";
import "./BlogCta.css";

function BlogCta() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("Thanks — you’re on the list for weekly clinical digests.");
    setEmail("");
  };

  return (
    <section className="blog-cta" aria-label="Blog call to action">
      <div className="blog-cta__newsletter">
        <div className="blog-cta__mail-icon" aria-hidden="true">
          <i className="fas fa-envelope" />
        </div>

        <h2 className="blog-cta__newsletter-title">
          Stay Ahead in Veterinary Medicine &amp; Pet Healthcare
        </h2>

        <p className="blog-cta__newsletter-text">
          Join 35,000+ veterinary professionals, shelter teams, and conscientious pet
          parents receiving our weekly peer-reviewed clinical triage summaries.
        </p>

        <form className="blog-cta__form" onSubmit={handleSubscribe}>
          <label className="visually-hidden" htmlFor="blog-newsletter-email">
            Email address
          </label>
          <input
            id="blog-newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your clinical or personal email"
            autoComplete="email"
          />
          <button type="submit">Subscribe Free</button>
        </form>

        {status ? <p className="blog-cta__form-status">{status}</p> : null}

        <div className="blog-cta__trust">
          <span>
            <i className="fas fa-check" aria-hidden="true" />
            Zero spam
          </span>
          <span className="blog-cta__dot" aria-hidden="true" />
          <span>
            <i className="fas fa-check" aria-hidden="true" />
            SOC-2 Certified Privacy
          </span>
          <span className="blog-cta__dot" aria-hidden="true" />
          <span>Unsubscribe anytime</span>
        </div>
      </div>

      <div className="blog-cta__urgent">
        <div className="blog-cta__urgent-copy">
          <p className="blog-cta__urgent-kicker">
            <i className="fas fa-asterisk" aria-hidden="true" />
            Instant Clinical Guidance
          </p>
          <h2>Have an Acute Pet Health Question Right Now?</h2>
          <p>
            Run an instant, pathologist-calibrated veterinary triage check in under 60
            seconds with our evidence-driven diagnostic engine.
          </p>
        </div>

        <div className="blog-cta__urgent-actions">
          <Link className="blog-cta__urgent-btn blog-cta__urgent-btn--primary" to="/tools/text-diagnosis">
            <i className="fas fa-stethoscope" aria-hidden="true" />
            Check Symptoms Now
          </Link>
          <Link className="blog-cta__urgent-btn blog-cta__urgent-btn--ghost" to="/tools">
            Explore AI Tools Suite
            <i className="fas fa-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        <i className="fas fa-paw blog-cta__urgent-paw" aria-hidden="true" />
      </div>
    </section>
  );
}

export default BlogCta;
