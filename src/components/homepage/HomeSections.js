import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getReviews } from "../../utils/api";
import "./HomeSections.css";

const TOOLS = [
  {
    eyebrow: "Vision AI",
    title: "AI Skin Analyzer",
    text: "Upload skin photos with history to assess allergy, itching, hair loss, hot spots, ringworm, mange and lumps.",
    includes: "Multi-photo skin intake, lesion guidance, urgency triage, and a downloadable case report for your vet.",
    image: "/images/home-tool-vision.png",
    alt: "Veterinarian reviewing a cat in a certified facility",
    to: "/tools/image-diagnosis",
    popular: true,
  },
  {
    eyebrow: "Core Tool",
    title: "AI Symptom Checker",
    text: "Instant text & multi-symptom analysis for fast clinical triage and risk classification.",
    includes:
      "Multi-symptom breakdown, severity rating, immediate home care tips, and emergency clinic indicators.",
    image: "/images/home-tool-rabbits.png",
    alt: "Three rabbits sitting in the grass",
    to: "/tools/text-diagnosis",
    popular: false,
  },
  {
    eyebrow: "Clinical Suite",
    title: "Digital Health Records & Utility",
    text: "Log symptoms, track medication schedules, and generate clinical PDF summaries for your vet.",
    includes: "Vet-ready PDF export, medication schedule alerts, 19+ specialized AI health tools.",
    image: "/images/home-tool-records.png",
    alt: "Person holding a golden retriever puppy",
    to: "/tools/pet-records",
    popular: false,
  },
];

const PLANS = [
  {
    name: "Trial",
    price: "$5",
    note: "One-time",
    points: ["10 credits", "Symptom check", "Photo analysis"],
    featured: false,
  },
  {
    name: "Starter",
    price: "$10",
    note: "One-time",
    points: ["20 credits", "PDF summary", "Multi-species"],
    featured: false,
  },
  {
    name: "Standard",
    price: "$20",
    note: "One-time",
    points: ["40 credits", "SOAP notes", "24/7 access"],
    featured: false,
  },
  {
    name: "Professional",
    price: "$29",
    note: "Most popular",
    points: ["100 credits", "Priority queue", "Export & share"],
    featured: true,
  },
  {
    name: "Premium",
    price: "$50",
    note: "Best value",
    points: ["200 credits", "Clinic records", "Priority support"],
    featured: false,
  },
];

const FAQS = [
  {
    q: "Can AI Vet Doctor replace an in-person emergency clinic?",
    a: "AI Vet Doctor provides initial triage, urgency classification, and educational guidance. In life-threatening emergencies (such as difficulty breathing, severe trauma, or unconsciousness), we immediately direct you to the nearest open emergency veterinary hospital.",
  },
  {
    q: "How accurate is the AI symptom and image diagnosis?",
    a: "The tools are built for fast educational triage, not a final diagnosis. Photo and symptom checks help you judge urgency and what to monitor, then share a summary with your veterinarian.",
  },
  {
    q: "What animal species are supported?",
    a: "Dogs, cats, horses, birds, and many other companion and small animals are supported across the symptom, image, and records tools.",
  },
  {
    q: "Are my pet's medical photos and records private and secure?",
    a: "Photos and records are tied to your account and used to run the check you requested. They are not sold, and you can download or keep a summary for your own vet.",
  },
];

function HomeSections() {
  const [openFaq, setOpenFaq] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [reviewIndex, setReviewIndex] = useState(0);

  useEffect(() => {
    getReviews()
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        setReviews(list);
        setReviewIndex(0);
      })
      .catch(() => setReviews([]));
  }, []);

  const review = reviews[reviewIndex];
  const showPreviousReview = () => {
    if (!reviews.length) return;
    setReviewIndex((index) => (index - 1 + reviews.length) % reviews.length);
  };
  const showNextReview = () => {
    if (!reviews.length) return;
    setReviewIndex((index) => (index + 1) % reviews.length);
  };

  return (
    <div className="home-sections">
      <section className="home-block home-tools">
        <div className="home-tools__head">
          <div>
            <p className="home-kicker">AI Diagnostic Tools</p>
            <h2>
              Choose the AI tool
              <br />
              your pet needs now
            </h2>
          </div>
          <p>
            Start with an instant symptom scan, or run visual diagnosis across 19+ veterinary AI
            modules.
          </p>
        </div>
        <div className="home-tool-list">
          {TOOLS.map((tool) => (
            <Link
              key={tool.title}
              to={tool.to}
              className={`home-tool-card${tool.popular ? " is-popular" : ""}`}
            >
              {tool.popular && <span className="home-tool-card__badge">Most popular</span>}
              <img src={tool.image} alt={tool.alt} loading="lazy" decoding="async" />
              <div className="home-tool-card__body">
                <p className="home-tool-card__eyebrow">
                  <span />
                  {tool.eyebrow}
                </p>
                <h3>{tool.title}</h3>
                <p>{tool.text}</p>
                <div className="home-tool-card__includes">
                  <strong>Includes</strong>
                  <p>{tool.includes}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
        <div className="home-tools__cta">
          <Link to="/tools">Start Analysis →</Link>
        </div>
      </section>

      <section className="home-block home-answers">
        <div className="home-answers__main">
          <p className="home-kicker">Why AI Vet Doctor</p>
          <h2>
            Immediate answers
            <br />
            when your pet
            <br />
            needs care
          </h2>
          <div className="home-answers__cards">
            <article className="home-answer-card">
              <span className="home-answer-card__icon" aria-hidden="true">
                <i className="fas fa-heart" />
              </span>
              <div>
                <h3>Instant AI Triage</h3>
                <p>
                  24/7 symptom analysis, immediate triage level classification, and clear guidance on
                  whether home monitoring or an emergency veterinary clinic is needed right away.
                </p>
              </div>
            </article>
            <article className="home-answer-card">
              <span className="home-answer-card__icon" aria-hidden="true">
                <i className="fas fa-clock" />
              </span>
              <div>
                <h3>Multi-Modal Health Checks</h3>
                <p>
                  Advanced computer vision image diagnosis for eye health checks, parasite
                  inspection, hot spots, dental assessments, and skin condition analysis within
                  seconds.
                </p>
              </div>
            </article>
            <article className="home-answer-card">
              <span className="home-answer-card__icon" aria-hidden="true">
                <i className="fas fa-heart" />
              </span>
              <div>
                <h3>Tailored to Your Pet</h3>
                <p>
                  Breed-specific, age-adjusted insights covering dogs, cats, and small animals with
                  customized dietary, hydration, recovery, and home-care protocols.
                </p>
              </div>
            </article>
          </div>
        </div>
        <div className="home-answers__side">
          <p>
            Accessible pet triage, accurate symptom checks, and peace of mind — 24 hours a
            day, 7 days a week.
          </p>
          <img src="/images/home-cat-grass.png" alt="Black and white cat playing in the grass" loading="lazy" decoding="async" />
        </div>
      </section>

      <section className="home-block home-pocket">
        <div className="home-pocket__intro">
          <img className="home-pocket__paws" src="/images/home-paws.png" alt="" loading="lazy" decoding="async" />
          <h2>
            Advanced Pet Health.
            <br />
            In Your Pocket.
          </h2>
        </div>
        <div className="home-pocket__grid">
          <article className="home-pocket__card home-pocket__card--dogs">
            <img src="/images/home-pocket-dogs.png" alt="Two beagles playing with a rope toy" loading="lazy" decoding="async" />
            <span className="home-pocket__pill">Real-Time AI Triage</span>
            <div className="home-pocket__alert">
              <div className="home-pocket__alert-top">
                <span>AI Vet Triage</span>
                <span>Mild Severity</span>
              </div>
              <p>
                <i className="fas fa-circle" aria-hidden="true" />
                <strong>Mild dermatitis detected</strong>
                Recommended soothing rinse &amp; monitor for 24h.
              </p>
            </div>
          </article>

          <article className="home-pocket__card home-pocket__card--kitten">
            <img src="/images/home-pocket-kitten.png" alt="Kitten lying on a soft blanket" loading="lazy" decoding="async" />
            <div className="home-pocket__caption">
              <span>Multi-diagnostic</span>
              <h3>19+ Specialized AI Health Tools</h3>
              <p>From eye checks to ECG interpretation, toxic ingestion assessments, and parasite identification.</p>
            </div>
          </article>

          <article className="home-pocket__card home-pocket__card--rabbit">
            <img src="/images/home-pocket-rabbit.png" alt="Rabbit resting in the grass" loading="lazy" decoding="async" />
            <div className="home-pocket__caption">
              <span>Wellness</span>
              <h3>Care &amp; Health Routine</h3>
              <p>Hydration monitoring, post-recovery check-ins, and activity pacing.</p>
            </div>
          </article>

          <article className="home-pocket__card home-pocket__card--always">
            <span className="home-pocket__clock" aria-hidden="true">
              <i className="fas fa-clock" />
            </span>
            <h3>24/7</h3>
            <p>Round-the-clock veterinary AI intelligence whenever an emergency or question arises.</p>
          </article>

          <article className="home-pocket__card home-pocket__card--food">
            <img src="/images/home-pocket-food.png" alt="Bowl of nutritious pet food" loading="lazy" decoding="async" />
            <div className="home-pocket__caption">
              <span>Nutrition</span>
              <h3>Nutrition &amp; Diet Plans</h3>
              <p>Custom feeding formulas, allergy-safe kibble guides, and home-cooked diets.</p>
            </div>
          </article>
        </div>
      </section>

      <section className="home-block home-plans" id="home-plans">
        <div className="home-block__head home-block__head--center">
          <h2>Plans that match your pet&apos;s needs</h2>
          <p>One-time credits. No auto-renewal — buy more anytime.</p>
        </div>
        <div className="home-plan-grid">
          {PLANS.map((plan) => (
            <article key={plan.name} className={`home-plan${plan.featured ? " is-featured" : ""}`}>
              {plan.featured && <span className="home-plan__badge">Most popular</span>}
              <h3>{plan.name}</h3>
              <p className="home-plan__price">{plan.price}</p>
              <p className="home-plan__note">{plan.note}</p>
              <ul>
                {plan.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <Link to="/pricing">Get {plan.name}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="home-block home-reviews" id="Reviews">
        <div className="home-reviews__cta">
          <Link to="/tools">Start Analysis →</Link>
        </div>
        <div className="home-reviews__head">
          <div>
            <p className="home-kicker">Reviews</p>
            <h2>
              Real pet parents,
              <br />
              real reassurance
            </h2>
          </div>
          <p>
            Accurate triage, fast peace of mind, and honest words from families who rely on Vet
            Doctor AI.
          </p>
        </div>
        {review && (
          <article className="home-review-card">
            <div className="home-review-card__stars" aria-label="5 stars">
              {Array.from({ length: 5 }).map((_, star) => (
                <span key={star}>★</span>
              ))}
            </div>
            <blockquote>“{review.message}”</blockquote>
            <div className="home-review-card__foot">
              <p>{review.name}</p>
              {reviews.length > 1 && (
                <div className="home-review-card__nav">
                  <button type="button" onClick={showPreviousReview} aria-label="Previous review">
                    ‹
                  </button>
                  <button type="button" onClick={showNextReview} aria-label="Next review">
                    ›
                  </button>
                </div>
              )}
            </div>
          </article>
        )}
      </section>

      <section className="home-block home-faq">
        <div className="home-faq__head">
          <div>
            <p className="home-kicker">FAQ</p>
            <h2>
              Good to know
              <br />
              before booking
            </h2>
          </div>
          <p>A few practical answers for first-time guests and regular daycare pups.</p>
        </div>
        <div className="home-faq__list">
          {FAQS.map((item, index) => {
            const open = openFaq === index;
            return (
              <div key={item.q} className={`home-faq__item${open ? " is-open" : ""}`}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? -1 : index)}
                >
                  {item.q}
                  <span aria-hidden="true">{open ? "▴" : "▾"}</span>
                </button>
                {open && <p>{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default HomeSections;
