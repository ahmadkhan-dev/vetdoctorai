import { Link } from "react-router-dom";
import "./PricingInventory.css";

const GROUPS = [
  {
    tone: "orange",
    icon: "fa-wave-square",
    title: "Symptom & Triage",
    text: "Urgent decision support for acute distress, poisoning, and trauma triage.",
    items: [
      "Acute Gastroenteritis Screener",
      "Respiratory Distress Classifier",
      "Neurological & Gait Deviation Check",
      "Toxin & Plant Ingestion Metric",
      "Fever & Sepsis Urgency Index",
    ],
    foot: "5 Clinical Algorithms",
  },
  {
    tone: "orange",
    icon: "fa-image",
    title: "Vision & Lesions",
    text: "Computer vision deep learning for skin, eyes, teeth, and tissue surfaces.",
    items: [
      "Dermatological Rash & Hotspot AI",
      "Ocular Corneal & Conjunctival Scanner",
      "Dental Tartar & Gingivitis Scorer",
      "Laceration & Infection Evaluation",
      "Subcutaneous Mass Growth Logger",
    ],
    foot: "5 Optical Vision Models",
  },
  {
    tone: "blue",
    icon: "fa-x-ray",
    title: "Radiology & Labs",
    text: "DICOM digital radiograph metrics and automated hematology reports.",
    items: [
      "Hip Dysplasia (CHD) Caliper Tool",
      "Norberg Angle Automated Measuring",
      "Spinal Spondylosis Marker AI",
      "CBC Bloodwork Value Normalizer",
      "Thoracic Vertebral Heart Score (VHS)",
    ],
    foot: "5 Radiologic Engines",
  },
  {
    tone: "green",
    icon: "fa-utensils",
    title: "Nutrition & Records",
    text: "Prescription diets, life-stage transition, and encrypted health vaults.",
    items: [
      "Canine/Feline Calorie Calculator (RER)",
      "Life-Stage Food Transition Protocol",
      "Elimination Diet Allergy Filter",
      "Encrypted Patient Health Records Vault",
    ],
    foot: "4 Wellness Frameworks",
  },
];

function PricingInventory() {
  return (
    <section className="pricing-inventory" aria-label="Tools included with every plan">
      <p className="pricing-inventory__kicker">Clinical inventory</p>
      <h2>All 19+ AI Veterinary Tools Included Across Every Plan</h2>
      <p className="pricing-inventory__lead">
        Every plan gives you complete, unrestricted access to the entire clinical suite.
        No locked algorithms or tiered feature restrictions.
      </p>
      <div className="pricing-inventory__grid">
        {GROUPS.map((group) => (
          <article key={group.title} className={`pricing-inventory__card pricing-inventory__card--${group.tone}`}>
            <span className="pricing-inventory__icon"><i className={`fas ${group.icon}`} aria-hidden="true" /></span>
            <h3>{group.title}</h3>
            <p>{group.text}</p>
            <ul>
              {group.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <Link to="/tools">{group.foot} <span aria-hidden="true">→</span></Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export default PricingInventory;
