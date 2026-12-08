import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PricingSection from "../components/PricingSection";
import PricingHero from "./PricingHero";
import PricingInventory from "./PricingInventory";
import PricingSupport from "./PricingSupport";
import PricingFaq from "./PricingFaq";
import { Helmet } from "react-helmet-async";

const PricingPage = () => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <Helmet>
        <title>Pricing Plans | AI Vet Doctor</title>
        <meta name="description" content="Affordable veterinary AI analysis plans starting at $5. Flexible credit packages for pet owners, breeders, and clinical practices with instant activation." />
        <link rel="canonical" href="https://aivetdoctor.com/pricing" />
      </Helmet>
      <PricingHero />
      <main className="flex-grow px-4 pb-20">
         <PricingSection />
         <PricingInventory />
         <PricingSupport />
         <PricingFaq />
      </main>
      <Footer />
    </div>
  );
};

export default PricingPage;
