import { useState } from "react";
import "./PricingFaq.css";

const QUESTIONS = [
  {
    q: "How do prepaid packages work without auto-renewal?",
    a: "Vet Doctor AI uses one-time prepaid credit purchases. You buy credits in advance and use them for eligible AI features. There are no automatic recurring subscriptions or automatic renewals.",
  },
  {
    q: "Can I get a refund if the AI does not answer my query?",
    a: "You can request a refund by contacting support@aivetdoctor.com. For credit purchases, the refund is based on unused credits remaining in your account. Credits already used for a premium AI feature are deducted from the refundable amount.",
  },
  {
    q: "What happens when I run out of analysis credits?",
    a: "One credit is used for each eligible premium AI feature. When your balance is used up, you can buy another credit package. Nothing renews on its own.",
  },
  {
    q: "How does this report assist my physical veterinarian?",
    a: "The report is general information you can share with your veterinarian before a visit. It does not replace a licensed veterinarian, a physical examination, a diagnosis, or treatment.",
  },
  {
    q: "Is my pet's medical data kept private and secure?",
    a: "Vet Doctor AI takes reasonable measures to protect information submitted through the platform. The Privacy Policy explains how information is collected, used, stored, and protected.",
  },
];

function PricingFaq() {
  const [open, setOpen] = useState(null);

  return (
    <section className="pricing-faq" aria-label="Pricing questions">
      <div className="pricing-faq__notice">
        <span aria-hidden="true"><i className="fas fa-scale-balanced" /></span>
        <div>
          <p>Paid service &amp; billing disclosure</p>
          Vet Doctor AI provides prepaid, non-recurring AI-powered veterinary information and image-analysis credit packages. AI-generated output is provided for general informational purposes only and does not replace a licensed veterinarian, clinical diagnosis, treatment, or emergency care. Live-veterinarian consultations and emergency veterinary services are not currently available.
        </div>
      </div>
      <p className="pricing-faq__kicker">Frequently asked questions</p>
      <h2>Got Questions About Pricing?</h2>
      <p className="pricing-faq__lead">Everything you need to know about our prepaid non-recurring AI credits.</p>
      <div className="pricing-faq__list">
        {QUESTIONS.map((item, index) => {
          const isOpen = open === index;
          return (
            <article key={item.q} className={isOpen ? "is-open" : ""}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : index)}
              >
                {item.q}
                <i className={`fas fa-chevron-${isOpen ? "up" : "down"}`} aria-hidden="true" />
              </button>
              {isOpen && <p>{item.a}</p>}
            </article>
          );
        })}
      </div>
      {/* <div className="pricing-faq__sales">
        <span>Need custom shelter, multi-branch clinic or high-volume hospital volume?</span>
        <a href="mailto:support@aivetdoctor.com">Contact Clinical Sales</a>
      </div> */}
    </section>
  );
}

export default PricingFaq;
