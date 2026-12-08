import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";

// aiFetch() (every React tool page) sends the page path that triggered the
// call, e.g. "/tools/image-diagnosis" -- mapped here to a readable name.
// Legacy .html paths are kept for older usage rows recorded before those
// tools moved to React routes.
const TOOL_LABELS = {
  "/tools/text-diagnosis": "AI Symptom Checker",
  "/tools/image-diagnosis": "AI Skin Analyzer",
  "/tools/parasite-detector": "Parasite Detector",
  "/tools/prescription-analyzer": "Prescription Analyzer",
  "/tools/xray-analyzer": "X-Ray Analyzer",
  "/tools/breed-analysis": "Breed Analysis",
  "/tools/grooming": "AI Pet Grooming",
  "/tools/training": "Training Plan Generator",
  "/tools/name-generator": "Pet Name Generator",
  "/tools/pet-records": "Pet Health Records",
  "/tools/qr-generator": "Pet ID QR Generator",
  "/tools/qr-scanner": "QR Scanner",
  "/tools/barcode-scanner": "Barcode Scanner",
  "/tools/clinic-finder": "Clinic Finder",
  "/tools/clinic-finder.html": "Clinic Finder",
  "/tools/dental-health-assessment": "Dental Health Assessment",
  "/tools/dental-health-assessment.html": "Dental Health Assessment",
  "/tools/ecg-interpreter": "ECG Interpreter",
  "/tools/ecg-interpreter.html": "ECG Interpreter",
  "/tools/eye-health-checker": "Eye Health Checker",
  "/tools/eye-health-checker.html": "Eye Health Checker",
  "/tools/pregnancy-planner": "Pregnancy Planner",
  "/tools/pregnancy-planner.html": "Pregnancy Planner",
  "/tools/soap-note-generator": "SOAP Note Generator",
  "/tools/soap-note-generator.html": "SOAP Note Generator",
  "/tools/ultrasound-analyzer": "Ultrasound Analyzer",
  "/tools/ultrasound-analyzer.html": "Ultrasound Analyzer",
  // Fallback for rows recorded before tool-name tracking existed, or from
  // a standalone HTML tool (which sends no x-tool-name header).
  "/api/ai/chat": "AI Tool Use",
  "/api/ai/analyze": "AI Analysis",
  "/api/ai/gemini": "AI Tool Use",
};

const STATUS_STYLES = {
  active: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  expired: "bg-gray-100 text-gray-600 ring-1 ring-gray-200",
  cancelled: "bg-red-50 text-red-700 ring-1 ring-red-200",
};

const AccountUsage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) {
      navigate("/sign-in?return_to=" + encodeURIComponent("/account/usage"));
      return;
    }
    fetch("/api/billing/my-usage", { headers: { "x-user-id": user.id } })
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => setError("Could not load your usage. Please try again."))
      .finally(() => setIsLoading(false));
  }, [navigate]);

  const sub = data?.subscription;
  const transactions = data?.transactions || [];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <Helmet>
        <title>My Usage | AI Vet Doctor</title>
        <meta name="description" content="View your AI Vet Doctor plan, remaining credits, and AI tool usage history." />
      </Helmet>

      <main className="flex-grow pt-10 px-4 pb-20 max-w-4xl mx-auto w-full">
        <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-6">My Usage</h1>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <i className="fas fa-spinner fa-spin text-3xl text-[#6c63ff]"></i>
          </div>
        ) : error ? (
          <div className="text-center text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl py-3 px-5">
            {error}
          </div>
        ) : !sub ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <i className="fas fa-bolt text-4xl text-amber-400 mb-4"></i>
            <h2 className="text-lg font-bold text-gray-900 mb-2">You don't have a plan yet</h2>
            <p className="text-gray-500 mb-5">Subscribe to a plan to start using AI Vet Doctor's tools.</p>
            <Link
              to="/pricing"
              className="inline-block px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#6c63ff] to-[#ff6584] hover:opacity-95 transition"
            >
              View Plans
            </Link>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Current Plan</p>
                  <h2 className="text-xl font-extrabold text-gray-900">{sub.plan_name}</h2>
                </div>
                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${STATUS_STYLES[sub.status] || "bg-gray-100 text-gray-700"}`}>
                  {sub.status}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Credits Remaining</p>
                  <p className="text-2xl font-extrabold text-gray-900">{sub.credits_remaining}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Last Purchase</p>
                  <p className="text-lg font-bold text-gray-900">${sub.price_usd} one-time</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Expires</p>
                  <p className="text-lg font-bold text-gray-900">Never — until used up</p>
                </div>
              </div>

              {sub.status !== "active" && (
                <div className="mt-5 pt-5 border-t border-gray-100">
                  <Link
                    to="/pricing"
                    className="inline-block px-5 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#6c63ff] to-[#ff6584] hover:opacity-95 transition text-sm"
                  >
                    Subscribe to a Plan
                  </Link>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-900">Recent Tool Usage</h3>
              </div>
              {transactions.length === 0 ? (
                <p className="px-6 py-8 text-center text-sm text-gray-500">No tool usage yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50/80">
                      <tr>
                        {["Tool", "Credits Used", "When"].map((h) => (
                          <th key={h} className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {transactions.map((tx, i) => (
                        <tr key={i} className="hover:bg-gray-50/70">
                          <td className="px-6 py-3 text-sm font-medium text-gray-900">
                            {TOOL_LABELS[tx.tool_path] || tx.tool_path || "AI Tool Use"}
                          </td>
                          <td className="px-6 py-3 text-sm text-gray-700">{tx.delta}</td>
                          <td className="px-6 py-3 text-sm text-gray-500">{fmtDateTime(tx.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default AccountUsage;
