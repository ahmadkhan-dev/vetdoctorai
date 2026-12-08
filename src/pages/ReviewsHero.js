import "./ReviewsHero.css";

function ReviewsHero() {
  return (
    <section className="reviews-hero" aria-label="Reviews hero">
      <div className="reviews-hero__inner">
        <div className="reviews-hero__copy">
          <div className="reviews-hero__badge">
            <i className="fas fa-check-circle" aria-hidden="true" />
            Verified clinical outcomes • 4.9/5 across 12,480+ cases
          </div>

          <h1 className="reviews-hero__title">
            Trusted by Pet Parents, Backed by{" "}
            <span>Licensed Veterinarians</span>.
          </h1>

          <p className="reviews-hero__text">
            Read genuine stories and clinical accuracy reviews from verified pet owners,
            foster rescues, and practicing veterinary teams who rely on Vet Doctor AI for
            rapid, compassionate triage.
          </p>

          <div className="reviews-hero__proof">
            <div className="reviews-hero__avatars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span className="is-count">+12k</span>
            </div>

            <div className="reviews-hero__rating">
              <div className="reviews-hero__stars">
                <span aria-hidden="true">
                  <i className="fas fa-star" />
                  <i className="fas fa-star" />
                  <i className="fas fa-star" />
                  <i className="fas fa-star" />
                  <i className="fas fa-star" />
                </span>
                4.9 Star Average
              </div>
              <p>Retrospectively audited by board-certified DVMs</p>
            </div>
          </div>
        </div>

        <div className="reviews-hero__media">
          <img
            className="reviews-hero__photo"
            src="/images/reviews-hero-family.png"
            alt="Happy family with their cat and dog"
            width={655}
            height={478}
          />

          <div className="reviews-hero__float reviews-hero__float--top">
            <span className="reviews-hero__float-icon" aria-hidden="true">
              <i className="fas fa-check" />
            </span>
            <div>
              <strong>100% Concordance</strong>
              <p>Verified Clinic Admissions</p>
            </div>
          </div>

          <div className="reviews-hero__float reviews-hero__float--bottom">
            <span className="reviews-hero__float-avatar" aria-hidden="true">
              <i className="fas fa-paw" />
            </span>
            <div>
              <strong>&ldquo;Rocco is fully recovered&rdquo;</strong>
              <p>
                <i className="fas fa-bolt" aria-hidden="true" /> ER Triage &lt;12 sec
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ReviewsHero;
