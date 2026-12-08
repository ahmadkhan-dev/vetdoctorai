import React, { useState, useEffect, useRef } from "react";
import { getReviews, postReview } from "../utils/api";
import { useTranslation } from "react-i18next";
import "./ReviewSection.css";

const TOOLS = [
  "Emergency Triage Engine",
  "AI Symptom Checker",
  "AI Skin Analyzer",
  "Eye Health Checker",
  "Dental Health Assessment",
  "ECG Interpreter",
  "Ultrasound Analyzer",
  "SOAP Note Generator",
  "Other AI Tool",
];

const RATING_LABELS = {
  1: "1.0 - Poor",
  2: "2.0 - Fair",
  3: "3.0 - Good",
  4: "4.0 - Great",
  5: "5.0 - Exceptional",
};

const emptyForm = {
  name: "",
  pet: "",
  tool: TOOLS[0],
  rating: 5,
  message: "",
  image: null,
};

const REVIEWS_PER_PAGE = 6;

const ReviewSection = () => {
  const { t } = useTranslation();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(emptyForm);
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchReviews = async () => {
    try {
      const res = await getReviews();
      setReviews(Array.isArray(res?.data) ? res.data : []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviews([]);
    }
  };

  useEffect(() => {
    fetchReviews();
    if (localStorage.getItem("hasReviewed")) setHasReviewed(true);
  }, []);

  const totalPages = Math.max(1, Math.ceil(reviews.length / REVIEWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageReviews = reviews.slice(
    (currentPage - 1) * REVIEWS_PER_PAGE,
    currentPage * REVIEWS_PER_PAGE
  );

  const goToPage = (next) => {
    setPage(Math.min(totalPages, Math.max(1, next)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const story = [
        form.message.trim(),
        form.pet ? `Pet / Clinic: ${form.pet.trim()}` : "",
        form.tool ? `Tool used: ${form.tool}` : "",
        `Rating: ${form.rating}/5`,
      ]
        .filter(Boolean)
        .join("\n");

      const data = new FormData();
      data.append("name", form.name.trim());
      data.append("message", story);
      if (form.image) data.append("image", form.image);

      await postReview(data);
      setForm(emptyForm);
      if (fileInputRef.current) fileInputRef.current.value = "";
      localStorage.setItem("hasReviewed", "true");
      setHasReviewed(true);
      await fetchReviews();
    } catch (error) {
      console.error("Error submitting review:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="review-portal" id="Reviews">
      <div className="review-portal__inner">
        {reviews.length > 0 && (
          <div className="review-portal__list">
            <div className="review-portal__list-head">
              <h3>{t("review_section_heading")}</h3>
              <p>{t("review_section_subheading")}</p>
            </div>

            <div className="review-portal__cards" role="list">
              {pageReviews.map((review) => (
                <article key={review.id} className="review-portal__card" role="listitem">
                  <div className="review-portal__card-top">
                    <div className="review-portal__avatar">
                      {review.image ? (
                        <img
                          src={`${process.env.REACT_APP_IMAGE_BASE_URL}/reviews/${review.image}`}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <i className="fas fa-user" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <strong>{review.name}</strong>
                      <div className="stars" aria-label="5 stars">
                        {[...Array(5)].map((_, i) => (
                          <i key={i} className="fas fa-star" aria-hidden="true" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p>“{review.message}”</p>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="review-portal__pager" aria-label="Review pages">
                <button
                  type="button"
                  className="review-portal__pager-btn"
                  disabled={currentPage <= 1}
                  onClick={() => goToPage(currentPage - 1)}
                >
                  Previous
                </button>
                <span className="review-portal__pager-status">
                  {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  className="review-portal__pager-btn review-portal__pager-btn--next"
                  disabled={currentPage >= totalPages}
                  onClick={() => goToPage(currentPage + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}

        <div className="review-portal__submit-block">
          <div className="review-portal__head">
            <p className="review-portal__kicker">Verified submission portal</p>
            <h2>Share Your Experience</h2>
            <p>
              Help fellow pet parents and veterinary clinicians by contributing your triage
              experience or outcome documentation.
            </p>
          </div>

          {!hasReviewed ? (
            <form className="review-portal__form" onSubmit={handleSubmit}>
              <div className="review-portal__grid">
                <div className="review-portal__field">
                  <label htmlFor="review-name">Your Name</label>
                  <input
                    id="review-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Dr. Laura Bennett or Alex Rivera"
                  />
                </div>

                <div className="review-portal__field">
                  <label htmlFor="review-pet">Pet Breed &amp; Name</label>
                  <input
                    id="review-pet"
                    type="text"
                    value={form.pet}
                    onChange={(e) => setForm({ ...form, pet: e.target.value })}
                    placeholder="e.g. Luna (Border Collie, 2 yrs)"
                  />
                </div>

                <div className="review-portal__field">
                  <label htmlFor="review-tool">Tool Used</label>
                  <select
                    id="review-tool"
                    value={form.tool}
                    onChange={(e) => setForm({ ...form, tool: e.target.value })}
                  >
                    {TOOLS.map((tool) => (
                      <option key={tool} value={tool}>
                        {tool}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="review-portal__field">
                  <label>Your Rating</label>
                  <div className="review-portal__stars">
                    <div className="review-portal__stars-btns" role="group" aria-label="Star rating">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={star <= form.rating ? "is-on" : ""}
                          aria-label={`${star} star${star > 1 ? "s" : ""}`}
                          onClick={() => setForm({ ...form, rating: star })}
                        >
                          <i className="fas fa-star" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                    <em>{RATING_LABELS[form.rating]}</em>
                  </div>
                </div>

                <div className="review-portal__field review-portal__field--full">
                  <label htmlFor="review-message">Tell Your Story &amp; Clinical Outcome</label>
                  <textarea
                    id="review-message"
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Describe the symptoms observed, how quickly the AI assessed the condition, and what the attending clinic determined..."
                    rows={5}
                  />
                </div>
              </div>

              <div className="review-portal__upload">
                <span className="review-portal__upload-icon" aria-hidden="true">
                  <i className="fas fa-paperclip" />
                </span>
                <div className="review-portal__upload-copy">
                  <strong>
                    {form.image
                      ? form.image.name
                      : "Upload Vet Consultation Outcome / Photo (Optional)"}
                  </strong>
                  <span>PDF, JPG, PNG up to 15MB for expedited verified status</span>
                </div>
                <label className="review-portal__browse">
                  Browse
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf,application/pdf"
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.files?.[0] || null })
                    }
                  />
                </label>
              </div>

              <button
                type="submit"
                className="review-portal__submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? t("review_section_submitting_button") : "Submit Verified Review"}
              </button>

              <p className="review-portal__note">
                <i className="fas fa-shield-alt" aria-hidden="true" />
                Submissions undergo cryptographic verification before public listing.
              </p>
            </form>
          ) : (
            <div className="review-portal__thanks">{t("review_section_thank_you")}</div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ReviewSection;
