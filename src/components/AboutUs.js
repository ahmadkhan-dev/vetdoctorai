// AboutUs.jsx
import React from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import "./AboutHero.css";

const AboutUs = () => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      <main className="flex-grow">
        <Helmet>
          <title>About Us | AI Vet Doctor & AI Animal Feed</title>
          <meta
            name="description"
            content="Learn about Dr. Safdar Fareed Rabbani, the founder of AI Vet Doctor and AI Animal Feed. Discover our mission to revolutionize global veterinary care and nutrition through artificial intelligence."
          />
          <link rel="canonical" href="https://aivetdoctor.com/about-us" />
        </Helmet>

        <section className="about-hero-wrap">
          <div className="about-hero">
            <img src="/images/about-hero.png" alt="" className="about-hero__photo" />
            <div className="about-hero__shade" />
            <div className="about-hero__content">
              <div className="about-hero__badges">
                <span className="about-hero__pill">
                  <i className="about-hero__dot" />
                  Clinical intelligence &amp; compassionate animal care
                </span>
                <span className="about-hero__live">
                  <i />
                  Global Clinical Network Live
                </span>
              </div>
              <h1>
                Pioneering the Future of
                <br />
                <span>Veterinary Intelligence</span>
              </h1>
              <p>
                Where decades of clinical pathology meet empathetic AI triage. Founded by Dr. Safdar
                Fareed Rabbani to bridge hands-on medicine with instantaneous, accessible guidance
                for pets and livestock worldwide.
              </p>
              <div className="about-hero__actions">
                <a className="about-hero__btn about-hero__btn--solid" href="#about-mission">
                  Explore Our Mission ↓
                </a>
                <Link className="about-hero__btn about-hero__btn--ghost" to="/tools/text-diagnosis">
                  <i className="fas fa-paw" aria-hidden="true" /> Check Symptoms Free
                </Link>
              </div>
              <div className="about-hero__stats">
                <article>
                  <i className="fas fa-certificate" aria-hidden="true" />
                  <div>
                    <strong>99.4% Precision</strong>
                    <span>Pathologist Calibrated</span>
                  </div>
                </article>
                <article>
                  <i className="fas fa-bolt" aria-hidden="true" />
                  <div>
                    <strong>24/7 Triage Active</strong>
                    <span>Sub-60s Initial Analysis</span>
                  </div>
                </article>
                <article>
                  <i className="fas fa-wave-square" aria-hidden="true" />
                  <div>
                    <strong>19+ AI Models</strong>
                    <span>Companion &amp; Livestock</span>
                  </div>
                </article>
                <article>
                  <i className="fas fa-globe" aria-hidden="true" />
                  <div>
                    <strong>6 Jurisdictions</strong>
                    <span>WES • RCVS • CVMA • AAVSB</span>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section id="about-mission" className="about-founder">
          <p className="about-founder__kicker">
            <i /> Meet the founder &amp; clinical pathologist
          </p>
          <h2>Dr. Safdar Fareed Rabbani</h2>
          <div className="about-founder__grid">
            <div>
              <figure className="about-founder__photo">
                <img src="/Safdar-Fareed.jpeg" alt="Dr. Safdar Fareed Rabbani" />
                <figcaption>
                  <span className="about-founder__badge" aria-hidden="true">
                    <i className="fas fa-certificate" />
                  </span>
                  <div>
                    <strong>Dr. Safdar Fareed Rabbani</strong>
                    <span>DVM • MPhil Veterinary Pathology</span>
                  </div>
                  <div className="about-founder__verify">
                    <em>Verified WES</em>
                    <span>Global Equivalence</span>
                  </div>
                </figcaption>
              </figure>
              <div className="about-founder__pills">
                <span><i className="fas fa-certificate" /> <b>Specialty</b> Clinical Pathology</span>
                <span><i className="fas fa-globe" /> <b>Research base</b> China &amp; Global AI</span>
              </div>
            </div>
            <div className="about-founder__copy">
              <article>
                <h3>A Lifelong Journey from the Farm to the Digital Frontier</h3>
                <p>
                  My mission began long before the age of AI. Growing up on my family’s dairy farm,
                  I spent my childhood learning the “silent language” of animals. This hands-on
                  foundation in livestock health shaped my career, leading me to pursue the highest
                  levels of veterinary science to serve animals globally.
                </p>
                <p>
                  Today, as a DVM and MPhil in Veterinary Pathology, I bridge the gap between
                  traditional medicine and the “AI Revolution.” Based in China and operating globally,
                  I lead research into AI-driven diagnostics to ensure that high-quality veterinary
                  knowledge is no longer a luxury, but a reachable resource for all.
                </p>
                <p className="about-founder__bridge">
                  <i className="fas fa-link" aria-hidden="true" /> Bridging Empirical Pathology &amp; Neural Nets
                </p>
              </article>
              <blockquote>
                <div className="about-founder__stars" aria-hidden="true">★★★★★</div>
                <p>
                  “Medicine is an evolving science; by combining my clinical pathology background
                  with AI, we can save more lives, faster.”
                </p>
                <footer>
                  <strong>Dr. Safdar Fareed Rabbani</strong>
                  <span>Founder, Lead Veterinary Pathologist</span>
                </footer>
              </blockquote>
            </div>
          </div>
        </section>

        <section className="about-creds">
          <div className="about-creds__head">
            <div>
              <p className="about-creds__kicker"><i /> Verified medical standards</p>
              <h2>Global Credentials &amp; Verifiable Excellence</h2>
            </div>
            <p>
              Trust is the cornerstone of medicine. To ensure absolute credibility, Dr. Safdar’s
              educational credentials have been verified by World Education Services (WES), USA,
              meeting the highest international equivalency standards.
            </p>
          </div>
          <div className="about-creds__grid">
            {[
              { icon: "fa-shield-halved", tag: "Verified", tone: "orange", name: "WES (USA)", org: "World Education Services, United States of America", meta: "Status", value: "Credentials Verified" },
              { icon: "fa-shield-halved", tag: "UK Registry", tone: "slate", name: "RCVS (UK)", org: "Royal College of Veterinary Surgeons, United Kingdom", meta: "Reference ID", value: "ID: 7711310" },
              { icon: "fa-landmark", tag: "Canada", tone: "slate", name: "CVMA / NEB (Canada)", org: "Canadian Veterinary Medical Association / National Examining Board", meta: "Reference ID", value: "ID: 4008361" },
              { icon: "fa-id-card", tag: "New York State", tone: "orange", name: "VIVA / VTNE (NY, USA)", org: "Veterinary Information Verifying Agency • New York State Board", meta: "Licensure code", value: "ID: 401885" },
              { icon: "fa-clipboard-check", tag: "US Federal", tone: "orange", name: "AAVSB (USA)", org: "American Association of Veterinary State Boards", meta: "Accreditation", value: "VTNE Licensed" },
              { icon: "fa-building", tag: "Veterinary Council", tone: "slate", name: "PVMC (Pakistan)", org: "Pakistan Veterinary Medical Council • Registered Practitioner", meta: "License reg", value: "RVMP License: 6600" },
            ].map((cred) => (
              <article key={cred.name} className="about-cred">
                <header>
                  <span className="about-cred__icon"><i className={`fas ${cred.icon}`} /></span>
                  <span className={`about-cred__tag about-cred__tag--${cred.tone}`}>
                    <i /> {cred.tag}
                  </span>
                </header>
                <h3>{cred.name}</h3>
                <p>{cred.org}</p>
                <footer>
                  <span>{cred.meta}</span>
                  <strong>{cred.value}</strong>
                </footer>
              </article>
            ))}
          </div>
        </section>

        <section className="about-pillars">
          <div className="about-pillars__dots" aria-hidden="true">
            <i /><i /><i />
          </div>
          <h2>Two Strategic Pillars.<br />One Global Standard.</h2>
          <p className="about-pillars__lead">
            Structured digital ecosystems built directly from empirical pathology data,
            clinical diagnostic algorithms, and animal nutrition models.
          </p>
          <div className="about-pillars__grid">
            <article className="about-pillar about-pillar--dark">
              <p className="about-pillar__kicker"><i /> Pillar one • Diagnostic intelligence</p>
              <h3>About AI Vet Doctor</h3>
              <p>
                Welcome to AI Vet Doctor, a world-class digital ecosystem where decades of
                clinical expertise meet the cutting edge of Artificial Intelligence. Our platform
                is dedicated to providing pet owners, farmers, and veterinary professionals with
                accurate, real-time diagnostic insights.
              </p>
              <h4>What we do — AI-enhanced veterinary intelligence</h4>
              <ul>
                {[
                  { icon: "fa-paw", title: "Companion Animal Health", desc: "Specialized diagnostics for dogs, cats, and exotic pets." },
                  { icon: "fa-cow", title: "Livestock & Bovine", desc: "Optimizing herd health leveraging Dr. Safdar’s dairy farming roots." },
                  { icon: "fa-horse", title: "Equine Medicine", desc: "Advanced monitoring for performance and pleasure horses." },
                  { icon: "fa-house-medical", title: "Specialized Clinics", desc: "Focused AI training for Dermatology and Ophthalmology." },
                ].map((item) => (
                  <li key={item.title}>
                    <i className={`fas ${item.icon}`} aria-hidden="true" />
                    <span>
                      <strong>{item.title}</strong>
                      {item.desc}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="about-pillar__mission">
                <p><i /> Our 2026 mission</p>
                To be the world’s most trusted “Answer Engine” for veterinary health. We empower the global animal community by delivering ethical, AI-enhanced care.
              </div>
            </article>
            <article className="about-pillar about-pillar--light">
              <p className="about-pillar__kicker"><i /> Pillar two • Preventive nutrition</p>
              <h3>About AI Animal Feed</h3>
              <p>
                AI Animal Feed is a world-class digital ecosystem where clinical veterinary
                excellence meets the cutting edge of Artificial Intelligence. We provide
                evidence-based nutritional protocols and real-time diagnostic insights to
                prevent disease before it starts.
              </p>
              <h4>The AI advantage in animal nutrition</h4>
              <ul>
                {[
                  { icon: "fa-rotate", title: "Optimized Production", desc: "Enhancing livestock and bovine herd health through data-driven nutrition." },
                  { icon: "fa-location-dot", title: "Specialized Prevention", desc: "Focusing on Dermatology and Ophthalmology to prevent ailments through diet." },
                  { icon: "fa-bolt", title: "Elite Equine Care", desc: "Precision-engineered monitoring for the equine industry." },
                  { icon: "fa-bullseye", title: "Global Accessibility", desc: "Making high-quality veterinary nutrition accessible to every corner of the globe." },
                ].map((item) => (
                  <li key={item.title}>
                    <i className={`fas ${item.icon}`} aria-hidden="true" />
                    <span>
                      <strong>{item.title}</strong>
                      {item.desc}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="about-pillar__mission">
                <p><i /> Our 2026 mission</p>
                To be the world’s most trusted “Nutritional Answer Engine.” We empower the global animal community by delivering ethical, AI-enhanced care.
              </div>
            </article>
          </div>
        </section>

        <section className="about-care">
          <div className="about-care__head">
            <div>
              <p className="about-care__kicker"><i /> Clinical advisory team</p>
              <h2>Kind hands, qualified veterinary science &amp; AI</h2>
              <p className="about-care__points">
                <span><i /> Licensed Veterinarian review board</span>
                <span><i /> Peer-reviewed triage algorithms</span>
              </p>
            </div>
            <p>
              Our AI models are trained alongside clinical emergency vets, veterinary
              technicians, and animal health researchers to uphold the highest ethical protocols.
            </p>
          </div>
          <div className="about-care__grid">
            {[
              {
                icon: "fa-asterisk",
                title: "Emergency Hospital Triage",
                body: "Vet Doctor AI is engineered for triage stratification, not replacement of acute trauma interventions. Whenever immediate hands-on clinical care is warranted, users are guided instantly to their nearest physical hospital.",
                note: "Real-time Severity Classification",
              },
              {
                icon: "fa-certificate",
                title: "Empirical Pathology Backing",
                body: "Every diagnostic decision tree is calibrated directly against peer-reviewed veterinary histopathology, hematology, and clinical biomarker registries under Dr. Safdar Fareed Rabbani’s direct oversight.",
                note: "WES & RCVS Standard Compliance",
              },
              {
                icon: "fa-lock",
                title: "Secure Animal Health Vault",
                body: "Pet records, diagnostic uploads, and dietary profiles are protected with SOC-2 compliant 256-bit encryption. Your pet’s clinical data remains strictly private and exportable as vet-ready PDF dossiers.",
                note: "End-to-End Encrypted Records",
              },
            ].map((card) => (
              <article key={card.title} className="about-care__card">
                <span className="about-care__icon"><i className={`fas ${card.icon}`} aria-hidden="true" /></span>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
                <span className="about-care__note"><i /> {card.note}</span>
              </article>
            ))}
          </div>
          <div className="about-care__banner">
            <div>
              <p><i /> Instant 24/7 veterinary intelligence</p>
              <h3>Need immediate triage or dietary analysis?</h3>
              <span>
                Get accurate triage, animal nutrition protocols, and peace of mind — powered by Dr. Safdar Fareed Rabbani’s clinical models.
              </span>
            </div>
            <div className="about-care__actions">
              <Link to="/tools/text-diagnosis">Check Symptoms Now</Link>
              <Link to="/tools">Explore All AI Tools</Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AboutUs;
