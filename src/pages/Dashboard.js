import Navbar from "../components/Navbar";
import HomeFooter from "../components/homepage/HomeFooter";
import "../App.css";
import Hero from "../components/homepage/Hero";
import HomeSections from "../components/homepage/HomeSections";
import { Helmet } from "react-helmet-async";

const Dashboard = () => {
  return (
    <div>
      <Helmet>
        {/*
          ACTION 1: Optimize Title Tag (Max 60 characters)
          - Keywords: AI Veterinary Doctor, Online Pet Health
        */}
        <title>AI Veterinary Doctor | 24/7 Online Pet Health Consultation</title>

        {/*
          ACTION 2: Optimize Meta Description (Max 160 characters)
          - Keywords: AI Animal Doctor, pet assessment, virtual veterinarian
          - Includes a clear Call-to-Action (CTA) and addresses 'near me' intent.
        */}
        <meta
          name="description"
          content="Need a vet now? Get instant advice from our certified AI Animal Doctor. Trusted virtual veterinarian for quick pet health assessment. Start your free check now!"
        />

        {/*
          ACTION 3: Add Meta Keywords Tag (Good for historical SEO/context)
        */}
        <meta
          name="keywords"
          content="AI veterinary doctor, AI pet doctor, AI animal doctor, virtual veterinarian, online pet doctor, vet alternative, 24/7 vet, pet health assessment"
        />

        {/* ACTION 4: Add Canonical Tag (Crucial for avoiding duplicate content issues) */}
        <link rel="canonical" href="https://aivetdoctor.com/" />

        {/*
          ACTION 5: Add Open Graph Tags (Crucial for social media sharing previews)
          These control how your link looks when shared on Facebook, WhatsApp, etc.
        */}
        <meta property="og:title" content="AI Veterinary Doctor | 24/7 Online Pet Health Consultation" />
        <meta property="og:description" content="Need a vet now? Get instant advice from our certified AI Animal Doctor. Trusted virtual veterinarian for quick pet health assessment. Start your free check now!" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://aivetdoctor.com/" />

        <script type="application/ld+json">{`{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "AI Vet Doctor",
  "url": "https://aivetdoctor.com",
  "description": "AI-powered veterinary triage and educational guidance for domestic, livestock, and exotic animals.",
  "applicationCategory": "HealthApplication",
  "medicalAudience": {
    "@type": "MedicalAudience",
    "audienceType": "Animal owners and livestock caretakers"
  },
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  "author": { "@type": "Organization", "name": "AI Vet Doctor" }
}`}</script>
        <script type="application/ld+json">{`{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "Can an AI Vet Doctor diagnose my pet?", "acceptedAnswer": { "@type": "Answer", "text": "AI Vet Doctor provides educational triage guidance only and does not diagnose or treat animals." } },
    { "@type": "Question", "name": "Is AI Vet Doctor available in my area?", "acceptedAnswer": { "@type": "Answer", "text": "Yes, AI Vet Doctor is a virtual platform available worldwide without geographic limitations." } }
  ]
}`}</script>
      </Helmet>

      <div className="flex flex-col">
        <Navbar />
        <Hero />
        <HomeSections />
        <HomeFooter />
      </div>
    </div>
  );
};

export default Dashboard;
