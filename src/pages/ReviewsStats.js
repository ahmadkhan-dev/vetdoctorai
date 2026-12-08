import "./ReviewsStats.css";

const STATS = [
  {
    icon: "fa-star",
    tone: "orange",
    value: "4.9 / 5.0",
    label: "12,480+ Pet Owner Reviews",
  },
  {
    icon: "fa-check",
    tone: "green",
    value: "99.4%",
    label: "Clinical Triage Agreement",
  },
  {
    icon: "fa-bolt",
    tone: "orange",
    value: "<12s",
    label: "Avg Symptom Assessment",
  },
];

function ReviewsStats() {
  return (
    <section className="reviews-stats" aria-label="Review highlights">
      <div className="reviews-stats__inner">
        {STATS.map((stat) => (
          <article key={stat.label} className="reviews-stats__card">
            <span
              className={`reviews-stats__icon reviews-stats__icon--${stat.tone}`}
              aria-hidden="true"
            >
              <i className={`fas ${stat.icon}`} />
            </span>
            <div>
              <strong>{stat.value}</strong>
              <p>{stat.label}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ReviewsStats;
