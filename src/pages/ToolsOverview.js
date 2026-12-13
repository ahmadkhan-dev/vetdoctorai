import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import T from "../components/T";
import ToolsHero from "./tools/ToolsHero";
import "./tools/ToolsSandbox.css";
import "./tools/ToolsPlans.css";
import "./tools/ToolsTabs.css";
import "./tools/ToolsCards.css";

const CATEGORIES = [
  {
    id: "diagnosis",
    label: "Diagnosis",
    icon: "fa-stethoscope",
    heading: "Core Clinical AI Diagnostics",
    blurb: "Multi-modal triage algorithms, automated radiological pattern flags, and microscopic screening.",
    order: ["text-diagnosis", "lab-report-analyzer", "image-diagnosis", "xray-analyzer", "parasite-detector", "eye-health-checker", "ecg-interpreter", "ultrasound-analyzer"],
  },
  {
    id: "records",
    label: "Records",
    icon: "fa-file-medical",
    heading: "Records & Clinical Notes",
    blurb: "Prescription reading, health history, dental photos, and structured SOAP notes.",
    order: ["prescription-analyzer", "pet-records", "dental-health-assessment", "soap-note-generator"],
  },
  {
    id: "pet-care",
    label: "Pet Care",
    icon: "fa-paw",
    heading: "Everyday Pet Care",
    blurb: "Grooming plans, training programs, breed insights, names, and pregnancy timing.",
    order: ["grooming", "training", "breed-analysis", "name-generator", "pregnancy-planner"],
  },
  {
    id: "utility",
    label: "Utility",
    icon: "fa-screwdriver-wrench",
    heading: "Utility Tools",
    blurb: "QR pet tags, barcode scans, and clinic matching.",
    order: ["qr-generator", "qr-scanner", "barcode-scanner", "clinic-finder"],
  },
];

const CARD_LOOK = {
  "text-diagnosis": { tone: "peach", icon: "fa-comment", name: "Text Diagnosis (AI Symptom Checker)", badges: [{ text: "Pathologist Verified", kind: "mint" }, { text: "Instant", kind: "sand" }], meta: "Symptom triage", accent: true, cta: "Run Symptom Triage", primary: true },
  "lab-report-analyzer": { tone: "blue", icon: "fa-flask", badges: [{ text: "CBC & Chem", kind: "sky" }, { text: "PDF", kind: "mint" }], meta: "Blood work", accent: true, cta: "Analyze Lab Report", primary: true },
  "image-diagnosis": { tone: "sand", icon: "fa-camera", badges: [{ text: "Dermatology AI", kind: "orange" }], meta: "Up to 4 Photos", cta: "Analyze Skin" },
  "xray-analyzer": { tone: "blue", icon: "fa-table-cells", badges: [{ text: "Orthopedic AI", kind: "sky" }], meta: "DICOM Compatible", cta: "DICOM Demo" },
  "parasite-detector": { tone: "peach", icon: "fa-bug", badges: [{ text: "Macro Zoom", kind: "mint" }], meta: "Species Flagging", cta: "Details" },
  "eye-health-checker": { tone: "sand", icon: "fa-eye", badges: [{ text: "Demo Live", kind: "orange" }], meta: "Photo screening", accent: true, cta: "Test Ocular AI", primary: true },
  "ecg-interpreter": { tone: "blue", icon: "fa-heart-pulse", badges: [{ text: "Telemetry", kind: "sky" }], meta: "Continuous Stream", cta: "View Stream" },
  "ultrasound-analyzer": { tone: "peach", icon: "fa-bars-staggered", badges: [{ text: "Organ Mapping", kind: "sand" }], meta: "Image report", cta: "Analyzer Specs" },
  "prescription-analyzer": { tone: "peach", icon: "fa-file-medical", badges: [{ text: "Label Reader", kind: "sand" }], meta: "Dose & warnings", cta: "Read Prescription", primary: true },
  "pet-records": { tone: "sand", icon: "fa-heartbeat", badges: [{ text: "Health Vault", kind: "mint" }], meta: "Vaccines & weight", cta: "Open Records" },
  "dental-health-assessment": { tone: "peach", icon: "fa-tooth", badges: [{ text: "Photo Exam", kind: "orange" }], meta: "Dental photos", cta: "Start Assessment" },
  "soap-note-generator": { tone: "blue", icon: "fa-notes-medical", badges: [{ text: "Structured Note", kind: "sky" }], meta: "Dictate or type", cta: "Draft SOAP Note" },
  "grooming": { tone: "peach", icon: "fa-scissors", badges: [{ text: "Coat Plan", kind: "sand" }], meta: "Weekly routine", cta: "Build Plan", primary: true },
  "training": { tone: "sand", icon: "fa-graduation-cap", badges: [{ text: "4-Week Plan", kind: "orange" }], meta: "Obedience", cta: "Start Coaching" },
  "breed-analysis": { tone: "blue", icon: "fa-dna", badges: [{ text: "Photo ID", kind: "sky" }], meta: "Single photo", cta: "Analyze Breed" },
  "name-generator": { tone: "peach", icon: "fa-font", badges: [{ text: "20 Names", kind: "sand" }], meta: "Species & style", cta: "Generate Names" },
  "pregnancy-planner": { tone: "sand", icon: "fa-calendar-check", badges: [{ text: "Due Date", kind: "mint" }], meta: "Multi-species", cta: "Plan Pregnancy" },
  "qr-generator": { tone: "peach", icon: "fa-qrcode", badges: [{ text: "Free Tag", kind: "mint" }], meta: "Owner & vet", cta: "Create QR", primary: true },
  "qr-scanner": { tone: "sand", icon: "fa-qrcode", badges: [{ text: "Photo Scan", kind: "sand" }], meta: "Pet ID tag", cta: "Scan Tag" },
  "barcode-scanner": { tone: "blue", icon: "fa-barcode", badges: [{ text: "Pack Scan", kind: "sky" }], meta: "UPC / EAN", cta: "Scan Barcode" },
  "clinic-finder": { tone: "peach", icon: "fa-hospital", badges: [{ text: "Worldwide", kind: "orange" }], meta: "Specialty match", cta: "Find a Clinic" },
};

export const tools = [
  { id: "text-diagnosis",        category: "diagnosis", chip: "Text Diagnosis",      title: "AI Symptom Checker",        description: "Describe your pet's symptoms and receive an instant AI veterinary triage with possible conditions, urgency and next steps.", icon: "fa-stethoscope",    path: "/tools/text-diagnosis",        color: "bg-rose-100 text-rose-600" },
  { id: "lab-report-analyzer",   category: "diagnosis", chip: "Lab Report Analyzer", title: "AI Lab Report Analyzer",    description: "Upload pet blood work, CBC or chemistry panels — or type values — to see what is high or low, what it can mean, and what to ask your vet.", icon: "fa-flask",          path: "/tools/lab-report-analyzer",   color: "bg-sky-100 text-sky-600" },
  { id: "image-diagnosis",       category: "diagnosis", chip: "Skin Analyzer",       title: "AI Skin Analyzer",          description: "Upload skin photos with history to assess allergy, itching, hair loss, hot spots, ringworm, mange, infection and lumps.", icon: "fa-camera",         path: "/tools/image-diagnosis",       color: "bg-amber-100 text-amber-600" },
  { id: "parasite-detector",     category: "diagnosis", chip: "Parasite Detector",   title: "Parasite & Insect Detector",description: "Identify ticks, fleas, mites and other parasites by photo and get health-risk and removal advice.",                       icon: "fa-bug",            path: "/tools/parasite-detector",     color: "bg-red-100 text-red-600" },
  { id: "xray-analyzer",         category: "diagnosis", chip: "X-Ray Analyzer",      title: "X-Ray Analyzer",            description: "AI-powered analysis of pet radiographs to detect fractures, abnormalities and abnormal findings.",                         icon: "fa-x-ray",          path: "/tools/xray-analyzer",         color: "bg-blue-100 text-blue-600" },
  { id: "prescription-analyzer", category: "records",   chip: "Prescription Analyzer", title: "Prescription Reader",       description: "Snap a vet prescription and instantly extract dosage, frequency, duration and key warnings.",                              icon: "fa-file-medical",   path: "/tools/prescription-analyzer", color: "bg-green-100 text-green-600" },
  { id: "grooming",              category: "pet-care",  chip: "Grooming",            title: "AI Pet Grooming",             description: "Breed-specific grooming schedules for dogs, cats and rabbits — plus nail, teeth and tail guides, optional photo analysis and PDF download.", icon: "fa-scissors",       path: "/tools/grooming",              color: "bg-purple-100 text-purple-600" },
  { id: "training",              category: "pet-care",  chip: "Training",            title: "AI Training Coach",         description: "Custom 4-week training programs for obedience, potty training, leash walking and more.",                                  icon: "fa-graduation-cap", path: "/tools/training",              color: "bg-orange-100 text-orange-600" },
  { id: "breed-analysis",        category: "pet-care",  chip: "Breed Analysis",      title: "AI Breed Analyzer",         description: "Identify breed mix, temperament, energy level and care needs from a single clear photo.",                                 icon: "fa-dna",            path: "/tools/breed-analysis",        color: "bg-indigo-100 text-indigo-600" },
  { id: "name-generator",        category: "pet-care",  chip: "Name Generator",      title: "Pet Name Generator",        description: "Generate 20 creative, on-style names tailored to your pet's species, gender and personality.",                            icon: "fa-font",           path: "/tools/name-generator",        color: "bg-yellow-100 text-yellow-600" },
  { id: "qr-generator",          category: "utility",   chip: "QR Generator",        title: "Pet ID QR Generator",       description: "Create a free, scannable digital ID tag with owner contact, medical alerts and vet details.",                             icon: "fa-qrcode",         path: "/tools/qr-generator",          color: "bg-pink-100 text-pink-600" },
  { id: "qr-scanner",            category: "utility",   chip: "QR Scanner",          title: "Pet QR Code Scanner",       description: "Scan any pet QR tag from a photo to read owner, medical and vet information instantly.",                                 icon: "fa-qrcode",         path: "/tools/qr-scanner",            color: "bg-fuchsia-100 text-fuchsia-600" },
  { id: "barcode-scanner",       category: "utility",   chip: "Barcode Scanner",     title: "Product Barcode Scanner",   description: "Decode UPC, EAN, Code-128 and other barcodes from photos of pet food and medication packs.",                              icon: "fa-barcode",        path: "/tools/barcode-scanner",       color: "bg-slate-100 text-slate-600" },
  { id: "pet-records",           category: "records",   chip: "Health Records",      title: "Pet Health Records",        description: "Track every pet's medical history, weight, vaccinations and check-up reminders in one secure place.",                    icon: "fa-heartbeat",      path: "/tools/pet-records",           color: "bg-cyan-100 text-cyan-600" },
  { id: "dental-health-assessment", category: "records", chip: "Dental Assessment", title: "Dental Health Assessment",  description: "AI-powered dental exam from a photo — periodontal disease, tartar, gingivitis, broken teeth and more, with 94-95% accuracy.", icon: "fa-tooth",       path: "/tools/dental-health-assessment", color: "bg-teal-100 text-teal-600" },
  { id: "soap-note-generator",      category: "records", chip: "SOAP Note Generator", title: "Veterinary SOAP Note Generator", description: "Turn exam findings into a professional, structured SOAP note in seconds — dictate or type, AI drafts and corrects it.", icon: "fa-notes-medical", path: "/tools/soap-note-generator", color: "bg-violet-100 text-violet-600" },
  { id: "clinic-finder",            category: "utility", chip: "Clinic Finder", title: "AI Veterinary Clinic Finder", description: "Match your pet's needs to the right clinic worldwide by specialty, emergency capability, cost and telemedicine options.", icon: "fa-hospital",    path: "/tools/clinic-finder", color: "bg-sky-100 text-sky-600" },
  { id: "eye-health-checker",       category: "diagnosis", chip: "Eye Health Checker", title: "Animal Eye Health Checker", description: "Photo-based AI screening for common eye conditions across dogs, cats, horses, rabbits and exotic pets.", icon: "fa-eye",         path: "/tools/eye-health-checker", color: "bg-lime-100 text-lime-600" },
  { id: "pregnancy-planner",        category: "pet-care", chip: "Pregnancy Planner", title: "Pregnancy Planner",        description: "Due-date and gestation calculator for dogs, cats, horses, cows, sheep, goats, rabbits and exotic pets.", icon: "fa-calendar-check", path: "/tools/pregnancy-planner", color: "bg-pink-200 text-pink-700" },
  { id: "ecg-interpreter",          category: "diagnosis", chip: "ECG Interpreter", title: "ECG AI Interpreter",       description: "Upload an ECG strip for AI-assisted rhythm interpretation in dogs, cats, horses and exotic animals.", icon: "fa-heart-pulse", path: "/tools/ecg-interpreter", color: "bg-red-200 text-red-700" },
  { id: "ultrasound-analyzer",      category: "diagnosis", chip: "Ultrasound Analyzer", title: "AI Ultrasound Analyzer",   description: "Upload an animal ultrasound image and get an instant AI-read report — echogenicity, fluid regions, tissue texture and a downloadable PDF.", icon: "fa-wave-square", path: "/tools/ultrasound-analyzer", color: "bg-violet-200 text-violet-700" },
];

const toolsInCategory = (categoryId) => {
  const order = CATEGORIES.find((item) => item.id === categoryId)?.order || [];
  return order.map((id) => tools.find((tool) => tool.id === id)).filter(Boolean);
};

const ToolsOverview = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const needle = query.trim().toLowerCase();
  const matchesTool = (tool) => !needle || `${tool.title} ${tool.chip} ${tool.description}`.toLowerCase().includes(needle);
  const groups = (category === "all" ? CATEGORIES : CATEGORIES.filter((item) => item.id === category))
    .map((item) => ({ ...item, tools: toolsInCategory(item.id).filter(matchesTool) }))
    .filter((item) => item.tools.length > 0);
  const listedTools = groups.flatMap((item) => item.tools);
  const renderTool = (tool, index) => {
    const look = CARD_LOOK[tool.id];
    const card = (
      <>
        <div className="tool-card__top">
          <span className={`tool-card__icon tone-${look.tone}`} aria-hidden="true">
            <i className={`fas ${look.icon}`} />
          </span>
          <span className="tool-card__badges">
            {look.badges.map((badge) => (
              <span key={badge.text} className={`tool-badge tool-badge--${badge.kind}`}><T>{badge.text}</T></span>
            ))}
          </span>
        </div>
        <h3><T>{look.name || tool.chip}</T></h3>
        <p><T>{tool.description}</T></p>
        <div className="tool-card__foot">
          <span className={look.accent ? "tool-card__meta is-accent" : "tool-card__meta"}><T>{look.meta}</T></span>
          <span className={look.primary ? "tool-card__cta is-primary" : "tool-card__cta"}>
            <T>{look.cta}</T>
            <i className={`fas ${look.primary ? "fa-chevron-right" : "fa-arrow-right"}`} aria-hidden="true" />
          </span>
        </div>
      </>
    );
    return (
      <motion.div
        key={tool.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index, 8) * 0.04 }}
      >
        {tool.external ? (
          <a href={tool.path} className="tool-card">{card}</a>
        ) : (
          <Link to={tool.path} className="tool-card">{card}</Link>
        )}
      </motion.div>
    );
  };
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "AI Vet Doctor Tools",
    itemListElement: tools.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://aivetdoctor.com${t.path}`,
      name: t.title,
    })),
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <Helmet>
        <title>All AI Veterinary Tools | 19 Free Pet Health Apps | AI Vet Doctor</title>
        <meta
          name="description"
          content="Explore 19 free AI veterinary tools — symptom checker, x-ray analyzer, parasite detector, breed analyzer, grooming plans, training coach, QR pet tags and more."
        />
        <meta name="keywords" content="AI vet tools, online veterinary tools, pet health AI, dog training AI, cat health AI, free pet apps" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://aivetdoctor.com/tools" />
        <meta property="og:title" content="All AI Veterinary Tools | AI Vet Doctor" />
        <meta property="og:description" content="19 free AI tools for pet health, training, grooming and identification." />
        <meta property="og:url" content="https://aivetdoctor.com/tools" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify(itemList)}</script>
      </Helmet>

      <Navbar />
      <ToolsHero onSearch={setQuery} />

      <main id="tools-grid" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 pb-10 sm:pt-10 sm:pb-14 md:py-16 lg:py-20">
        <div className="text-center max-w-5xl mx-auto mb-2 sm:mb-3">
          <p className="text-[0.58rem] sm:text-sm font-bold tracking-[0.1em] uppercase text-[#a16207] mb-1 sm:mb-2">
            Comprehensive directory
          </p>
          <h2 className="text-[0.85rem] sm:text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight leading-snug mb-1.5 sm:mb-2 whitespace-normal sm:whitespace-nowrap">
            {tools.length} Clinical &amp; Diagnostic AI Engines
          </h2>
          <p className="hidden md:block text-lg text-gray-600 leading-relaxed">
            Browse specialized modules calibrated across small animals, equines, and herds. Select any tool to simulate diagnostic workflow or export health summaries.
          </p>
        </div>
        <div className="tools-tabs" role="tablist" aria-label="Tool categories">
          {[{ id: "all", label: "All Tools" }, ...CATEGORIES].map((item) => {
            const count = item.id === "all" ? tools.length : item.order.length;
            const selected = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={selected ? "is-active" : ""}
                onClick={() => setCategory(item.id)}
              >
                {item.label} ({count})
              </button>
            );
          })}
        </div>
        <div className="tool-groups">
          {listedTools.length === 0 && (
            <p className="tool-groups__empty">No tools match that search in this category.</p>
          )}
          {category === "all" ? (
            <div className="tool-board">
              {listedTools.map(renderTool)}
            </div>
          ) : groups.map((group) => (
            <section key={group.id} className="tool-group-block" aria-label={group.heading}>
              <div className="tool-group">
                <span className="tool-group__icon" aria-hidden="true"><i className={`fas ${group.icon}`} /></span>
                <div>
                  <h2><T>{group.heading}</T></h2>
                  <p><T>{group.blurb}</T></p>
                </div>
                <span className="tool-group__count">{group.tools.length} Engines</span>
              </div>
              <div className="tool-board">
                {group.tools.map(renderTool)}
              </div>
            </section>
          ))}
        </div>

        <section className="tools-sandbox" aria-label="Sample diagnostic sandbox">
          <p className="tools-sandbox__kicker">
            <i className="fas fa-flask" aria-hidden="true" /> Live simulator sandbox
          </p>
          <h2>Test Our Multi-Modal Engines in Real Time</h2>
          <p className="tools-sandbox__lead">
            Toggle between visual ocular classification and the natural language symptom parser
            to experience how Vet Doctor AI delivers clinical clarity in seconds.
          </p>
          <div className="tools-sandbox__stage">
            <img
              src="/images/tools-sandbox.png"
              alt="Slit lamp beside a tablet showing a canine eye scan"
            />
            <article className="tools-sandbox__result">
              <header>
                <span>Neural detection vector</span>
                <em>98.6% Confidence</em>
              </header>
              <div className="tools-sandbox__finding">
                <span className="tools-sandbox__eye" aria-hidden="true"><i className="fas fa-eye" /></span>
                <div>
                  <strong>Corneal Vascularization / Keratitis</strong>
                  <span>Patient: Canine (Golden Retriever) • Right Eye</span>
                </div>
              </div>
              <div className="tools-sandbox__urgency">
                <div>
                  <span>Calculated Urgency Level</span>
                  <b>Mild–Moderate (Level 2/5)</b>
                </div>
                <i />
              </div>
              <p>
                <strong>Differential Observations:</strong> Superficial corneal vascular branching detected at the temporal limbus. No deep stromal ulceration or anterior chamber hypopyon observed.
              </p>
              <p className="tools-sandbox__action">
                <strong>Recommended Action:</strong> In-person ophthalmic exam with fluorescein stain within 24–48 hours. Avoid non-prescribed steroid eye drops.
              </p>
              <div className="tools-sandbox__buttons">
                <Link to="/tools/eye-health-checker">
                  <i className="fas fa-file-export" aria-hidden="true" /> Export Dossier
                </Link>
                <Link to="/tools/text-diagnosis">
                  <i className="fas fa-stethoscope" aria-hidden="true" /> Triage Vet
                </Link>
              </div>
            </article>
          </div>
        </section>

        <section className="tools-plans" aria-label="Pricing">
          <p className="tools-plans__kicker">Simple, transparent pricing</p>
          <h2>Full Access to All 19+ AI Veterinary Tools</h2>
          <p className="tools-plans__lead">
            Prepaid, secure access with no automatic surprise billings. Cancel or upgrade anytime.
          </p>
          <div className="tools-plans__grid">
            <article className="tools-plan">
              <header>
                <strong>Introductory Pass</strong>
                <span>Prepaid</span>
              </header>
              <p className="tools-plan__price"><b>$5</b> <em>/ 7 Days Access</em></p>
              <p>Full unconstrained access to evaluate symptoms, run photo screening, and test our triage engine for an acute pet scare.</p>
              <ul>
                <li>All 19+ AI Diagnostic Engines</li>
                <li>Up to 15 Full Case Evaluations</li>
                <li>Exportable Vet PDF Summaries</li>
                <li>No Auto-Renewal Requirement</li>
              </ul>
              <Link to="/pricing">Get 7-Day Access</Link>
            </article>
            <article className="tools-plan tools-plan--featured">
              <p className="tools-plan__popular">Most Popular For Pet Parents</p>
              <header>
                <strong>Pet Parent Pro</strong>
                <span>24/7 Peace of Mind</span>
              </header>
              <p className="tools-plan__price"><b>$19</b> <em>/ month</em></p>
              <p>Continuous year-round health vigilance, nutritional planning, vital telemetry tracking, and medication safety.</p>
              <ul>
                <li>Unlimited AI Symptom &amp; Photo Analysis</li>
                <li>SOC 2 Encrypted Pet Profile Vault</li>
                <li>Multi-Pet Management (Up to 5 Animals)</li>
                <li>Priority Pathologist-Calibrated Engine</li>
              </ul>
              <Link to="/pricing">Join Pet Parent Pro</Link>
            </article>
            <article className="tools-plan">
              <header>
                <strong>Clinics &amp; Shelters</strong>
                <span className="tools-plan__volume">High Volume</span>
              </header>
              <p className="tools-plan__price"><b>$49</b> <em>/ month</em></p>
              <p>Built for high-intake shelters, veterinary nurses, mobile clinics, and foster coordinators needing automated intake summaries.</p>
              <ul>
                <li>Unlimited Pet Records &amp; Shelter Cohorts</li>
                <li>Bulk DICOM X-Ray &amp; ECG Batch Scanning</li>
                <li>Livestock Herd Triage Tools Suite</li>
                <li>Custom Clinical PDF Branding</li>
              </ul>
              <Link to="/pricing">Deploy Clinic Suite</Link>
            </article>
          </div>
          <div className="tools-plans__bar">
            <div>
              <p><i className="fas fa-shield-halved" aria-hidden="true" /> 100% Satisfaction Guarantee — <Link to="/refund-policy">Refund Policy</Link></p>
              <span>Encrypted payment via Airwallex • Prepaid &amp; transparent with zero surprise fees.</span>
            </div>
            <p>Need custom shelter pricing? <a href="mailto:support@aivetdoctor.com">support@aivetdoctor.com</a></p>
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default ToolsOverview;
