import "./BlogHero.css";

const STATS = [
  {
    icon: "fa-file-alt",
    value: "140+",
    note: "New",
    label: "Peer-Reviewed Articles",
  },
  {
    icon: "fa-shield-alt",
    value: "Dr. S. F. Rabbani",
    label: "DVM & Pathology Lead",
  },
  {
    icon: "fa-clock",
    value: "Weekly",
    label: "Clinical Case Digests",
  },
  {
    icon: "fa-users",
    value: "35,000+",
    label: "Vets & Conscientious Owners",
  },
];

function BlogHero() {
  return (
    <section className="blog-hero" aria-label="Blog hero">
      <div className="blog-hero__glow blog-hero__glow--left" aria-hidden="true" />
      <div className="blog-hero__glow blog-hero__glow--right" aria-hidden="true" />

      <div className="blog-hero__inner">
        <div className="blog-hero__copy">
          <p className="blog-hero__kicker">
            <span>Clinical Journal &amp; Veterinary Intelligence</span>
            <span className="blog-hero__kicker-dot" aria-hidden="true" />
            <span>Peer-Reviewed Insights</span>
          </p>

          <span className="blog-hero__edition">
            <i className="fas fa-bolt" aria-hidden="true" />
            2026 Interactive Edition
          </span>

          <h1 className="blog-hero__title">
            Evidence-Based Veterinary Care, Explained by Pathologists &amp; AI.
          </h1>

          <p className="blog-hero__text">
            Explore real-world case breakdowns, breakthrough research in animal pathology,
            and triage protocols written by licensed DVMs and computational health
            specialists.
          </p>
        </div>

        <aside className="blog-hero__floats" aria-hidden="true">
          <div className="blog-hero__float blog-hero__float--paw">
            <i className="fas fa-paw" />
            Paw-checked by DVMs
          </div>
          <div className="blog-hero__float blog-hero__float--accuracy">
            <i className="fas fa-shield-alt" />
            Triage Accuracy: 98.4%
          </div>
        </aside>
      </div>

      <div className="blog-hero__stats-wrap">
        <div className="blog-hero__stats" role="list">
          {STATS.map((stat) => (
            <article key={stat.label} className="blog-hero__stat" role="listitem">
              <span className="blog-hero__stat-icon" aria-hidden="true">
                <i className={`fas ${stat.icon}`} />
              </span>
              <div>
                <strong>
                  {stat.value}
                  {stat.note ? (
                    <em className="blog-hero__stat-note">
                      <i className="fas fa-arrow-up" aria-hidden="true" /> {stat.note}
                    </em>
                  ) : null}
                </strong>
                <p>{stat.label}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default BlogHero;
