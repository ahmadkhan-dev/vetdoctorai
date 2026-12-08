import React from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ReviewSection from "../components/ReviewSection";
import ReviewsHero from "./ReviewsHero";
import ReviewsStats from "./ReviewsStats";
import ReviewsCta from "./ReviewsCta";

const ReviewsPage = () => {
  return (
    <div className="flex flex-col min-h-screen bg-white font-sans">
      <Navbar />
      <Helmet>
        <title>Reviews | Vet Doctor AI</title>
        <meta
          name="description"
          content="Read verified reviews from pet parents and veterinary teams who trust Vet Doctor AI for rapid, compassionate triage. 4.9/5 across 12,480+ cases."
        />
        <link rel="canonical" href="https://aivetdoctor.com/reviews" />
      </Helmet>
      <ReviewsHero />
      <ReviewsStats />
      <main className="flex-grow">
        <ReviewSection />
        <ReviewsCta />
      </main>
      <Footer />
    </div>
  );
};

export default ReviewsPage;
