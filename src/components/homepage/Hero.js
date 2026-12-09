import { Link } from "react-router-dom";
import "./Hero.css";

function Hero() {
  return (
    <section className="home-hero" aria-label="Vet Doctor AI hero">
      <div className="home-hero__media" aria-hidden="true">
        <img
          src="/images/hero-chow.jpg"
          alt=""
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
        />
        <div className="home-hero__shade" />
      </div>

      <div className="home-hero__content">
        <div className="home-hero__badge">
          <span className="home-hero__badge-dot" />
          24/7 AI-POWERED VETERINARY CARE
        </div>

        <h1 className="home-hero__title">
          Instant pet care &amp; triage for every pup
        </h1>

        <p className="home-hero__text">
          Accessible, AI-powered veterinary guidance and animal symptom analysis
          anytime, anywhere. Because every pet deserves immediate reassurance.
        </p>

        <div className="home-hero__actions">
          <Link className="home-hero__btn home-hero__btn--primary" to="/tools">
            Explore All Tools →
          </Link>
          <Link className="home-hero__btn home-hero__btn--ghost" to="/pricing">
            Explore Plans →
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Hero;
