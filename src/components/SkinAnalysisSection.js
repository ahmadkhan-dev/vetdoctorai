import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import LanguageInput from "./LanguageInput";
import ResultsSection from "./ResultsSection";
import { analyzeFile } from "../utils/api";
import { getUserType } from "../utils/auth";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

function SkinAnalysisSection() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [showAlert, setShowAlert] = useState(false);
  const [state, setState] = useState({
    previewUrl: null,
    selectedFile: null,
    userText: "",
    isLoading: false,
    language: [],
    parsedResult: null,
    error: null,
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file?.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onloadend = () =>
      setState((prev) => ({
        ...prev,
        previewUrl: reader.result,
        selectedFile: file,
      }));
    reader.readAsDataURL(file);
  };

  const handleTextChange = (e) =>
    setState((prev) => ({
      ...prev,
      userText: e.target.value,
    }));

  const parseResult = (result) => {
    if (!result?.status || !result.message) return result;

    const lines = result.message.split("\n");
    const parsed = {};
    let currentKey = null;
    let buffer = [];

    lines.forEach((line) => {
      const match = line.match(/^(\d+)[.:]\s*(?:\*\*(.+?)\*\*:)?\s*(.*)$/);

      if (match) {
        // If we already collected content, save it
        if (currentKey !== null && buffer.length > 0) {
          parsed[currentKey] = buffer.join("\n").trim();
        }

        currentKey = match[1]; // e.g. "1"
        const firstLineContent = match[3].trim();
        buffer = firstLineContent ? [firstLineContent] : [];
      } else if (currentKey !== null) {
        // Continuation of previous key
        buffer.push(line.trim());
      }
    });

    // Final save for the last block
    if (currentKey !== null && buffer.length > 0) {
      parsed[currentKey] = buffer.join("\n").trim();
    }

    return { ...result, parsedData: parsed };
  };

  const handleAnalyze = async () => {
    const userType = getUserType();
    if (!userType) {
      setShowAlert(true);
      setTimeout(() => {
        navigate("/sign-in");
      }, 2000);
      return;
    }

    const { selectedFile, userText, language, isLoading } = state;
    if ((!selectedFile && !userText.trim() && !language.length) || isLoading) {
      return setState((prev) => ({
        ...prev,
        error: t("pleaseProvideInput"),
      }));
    }

    setState((prev) => ({
      ...prev,
      isLoading: true,
      parsedResult: null,
      error: null,
    }));

    try {
      const formData = new FormData();
      if (selectedFile) formData.append("skinImage", selectedFile);
      if (userText.trim()) formData.append("text", userText.trim());
      if (language.length) formData.append("language", language);

      const result = await analyzeFile(formData, (chunkText) => {
        setState((prev) => ({
          ...prev,
          parsedResult: parseResult({ status: "success", message: chunkText })
        }));
      });
      
      setState((prev) => ({ ...prev, parsedResult: parseResult(result) }));
    } catch (error) {
      console.error("Analysis error:", error);
      setState((prev) => ({ ...prev, error: t("analysisError") }));
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const { previewUrl, userText, isLoading, parsedResult, error } = state;

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-tr from-white via-[#f7f8ff] to-[#fdf6ff] flex items-center justify-center px-4 py-12"
      id="skin-analyze"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <motion.section
        className="bg-white/90 backdrop-blur-xl border border-gray-100 rounded-2xl shadow-2xl w-full max-w-6xl overflow-hidden"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Error Message */}
        {error && (
          <motion.div
            className="bg-red-100 text-red-700 p-4 text-sm flex items-center gap-3 border-l-4 border-red-500"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <i className="fas fa-exclamation-circle text-lg"></i>
            <span>{error}</span>
          </motion.div>
        )}

        {/* Access Alert */}
        {showAlert && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl text-center">
              <h2 className="text-red-600 text-xl font-bold mb-2">
                🚫 Access Required
              </h2>
              <p className="text-gray-700">
                Please <strong>sign in</strong> to analyze your skin.
              </p>
              <p className="text-sm text-gray-500 mt-2">Redirecting...</p>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="bg-gradient-to-r from-[#6c63ff] to-[#ff6584] p-6 text-white text-center">
          <h2 className="text-2xl font-bold">{t("skinAnalysisTitle")}</h2>
          <p className="text-sm opacity-90 mt-1">{t("skinAnalysisSubtitle")}</p>
        </div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row">
          {/* Left Panel - Upload Section */}
          <div className="w-full lg:w-2/5 p-6 md:p-8 space-y-8 border-r border-gray-100">
            {/* Language Input */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <i className="fas fa-language text-[#6c63ff]"></i>
                {t("selectLanguage")}
              </h3>
              <LanguageInput
                onLanguagesChange={(lang) =>
                  setState((prev) => ({ ...prev, language: lang }))
                }
              />
            </div>

            {/* Image Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <i className="fas fa-camera text-[#6c63ff]"></i>
                {t("uploadSkinImage")}
              </h3>
              <motion.div
                className="flex flex-col items-center border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-[#6c63ff] transition cursor-pointer relative"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <input
                  type="file"
                  id="skinImage"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <label
                  htmlFor="skinImage"
                  className="flex flex-col items-center justify-center w-full"
                >
                  {previewUrl ? (
                    <motion.img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full max-h-[250px] object-contain rounded-xl border-2 border-[#6c63ff] shadow-md"
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.5 }}
                    />
                  ) : (
                    <>
                      <div className="bg-gradient-to-r from-[#6c63ff] to-[#ff6584] text-white w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-md">
                        <i className="fas fa-cloud-upload-alt text-2xl"></i>
                      </div>
                      <span className="text-gray-600 font-medium text-center">
                        {t("chooseSkinImage")}
                      </span>
                      <span className="text-sm text-gray-500 mt-1 text-center">
                        {t("orDragAndDrop")}
                      </span>
                    </>
                  )}
                </label>
              </motion.div>
            </div>

            {/* Text Input */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <i className="fas fa-comment-dots text-[#6c63ff]"></i>
                {t("describeSkinConcerns")}
              </h3>
              <motion.textarea
                value={userText}
                onChange={handleTextChange}
                placeholder={t("skinConcernsPlaceholder")}
                className="w-full p-4 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#6c63ff] focus:border-transparent resize-none"
                rows="5"
                whileFocus={{ scale: 1.01 }}
              />
            </div>

            {/* Analyze Button */}
            <motion.button
              onClick={handleAnalyze}
              disabled={
                isLoading ||
                (!state.selectedFile &&
                  !state.userText.trim() &&
                  !state.language.length)
              }
              className={`w-full py-3 px-6 rounded-full font-semibold shadow-lg text-base transition duration-300 ${
                !isLoading &&
                (state.selectedFile ||
                  state.userText.trim() ||
                  state.language.length)
                  ? "bg-gradient-to-r from-[#6c63ff] to-[#ff6584] text-white hover:shadow-xl"
                  : "bg-gray-200 text-gray-500 cursor-not-allowed"
              }`}
              whileHover={{ scale: !isLoading ? 1.02 : 1 }}
              whileTap={{ scale: 0.98 }}
            >
              <i className="fas fa-search mr-2"></i>
              {t("analyzeSkin")}
            </motion.button>
          </div>

          {/* Right Panel - Features Section */}
          <div className="w-full lg:w-3/5 p-6 md:p-8 bg-gray-50">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <i className="fas fa-star text-[#ff6584]"></i>
              Advanced Skin Analysis Features
            </h3>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Feature 1 */}
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <div className="w-10 h-10 bg-[#6c63ff]/10 rounded-full flex items-center justify-center mb-3">
                  <i className="fas fa-search-plus text-[#6c63ff]"></i>
                </div>
                <h4 className="font-bold text-gray-800 mb-2">
                  Detailed Skin Examination
                </h4>
                <p className="text-gray-600 text-sm">
                  Our AI analyzes your skin for conditions, lesions, and
                  abnormalities with medical-grade precision.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <div className="w-10 h-10 bg-[#ff6584]/10 rounded-full flex items-center justify-center mb-3">
                  <i className="fas fa-paw text-[#ff6584]"></i>
                </div>
                <h4 className="font-bold text-gray-800 mb-2">
                  Animal Disease Detection
                </h4>
                <p className="text-gray-600 text-sm">
                  Identify common skin diseases in pets and livestock with
                  specialized veterinary knowledge.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <div className="w-10 h-10 bg-[#6c63ff]/10 rounded-full flex items-center justify-center mb-3">
                  <i className="fas fa-prescription-bottle-alt text-[#6c63ff]"></i>
                </div>
                <h4 className="font-bold text-gray-800 mb-2">
                  Treatment Recommendations
                </h4>
                <p className="text-gray-600 text-sm">
                  Get personalized treatment plans including medications, home
                  remedies, and care routines.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <div className="w-10 h-10 bg-[#ff6584]/10 rounded-full flex items-center justify-center mb-3">
                  <i className="fas fa-lightbulb text-[#ff6584]"></i>
                </div>
                <h4 className="font-bold text-gray-800 mb-2">
                  Prevention Tips
                </h4>
                <p className="text-gray-600 text-sm">
                  Learn how to prevent future skin issues with tailored advice
                  based on your analysis.
                </p>
              </div>

              {/* Feature 5 */}
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <div className="w-10 h-10 bg-[#6c63ff]/10 rounded-full flex items-center justify-center mb-3">
                  <i className="fas fa-history text-[#6c63ff]"></i>
                </div>
                <h4 className="font-bold text-gray-800 mb-2">
                  Progress Tracking
                </h4>
                <p className="text-gray-600 text-sm">
                  Monitor your skin condition over time with our built-in
                  tracking tools.
                </p>
              </div>

              {/* Feature 6 */}
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <div className="w-10 h-10 bg-[#ff6584]/10 rounded-full flex items-center justify-center mb-3">
                  <i className="fas fa-user-md text-[#ff6584]"></i>
                </div>
                <h4 className="font-bold text-gray-800 mb-2">
                  Veterinary Connect
                </h4>
                <p className="text-gray-600 text-sm">
                  Option to connect with veterinary professionals for
                  consultations.
                </p>
              </div>
            </div>

            {/* Testimonials */}
            <div className="mt-8 bg-gradient-to-r from-[#6c63ff] to-[#ff6584] p-5 rounded-xl text-white">
              <h4 className="font-bold mb-3 flex items-center gap-2">
                <i className="fas fa-quote-left"></i>
                Trusted by Pet Owners Worldwide
              </h4>
              <div className="flex items-start gap-3">
                <i className="fas fa-paw mt-1"></i>
                <p className="text-sm">
                  "This tool helped identify my dog's skin condition when my
                  local vet was closed. The treatment suggestions worked
                  perfectly!" - Sarah K.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Loading Spinner */}
        {isLoading && (
          <motion.div
            className="text-center mt-6 pb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center space-x-3">
              <motion.div
                className="w-8 h-8 border-4 border-[#6c63ff] border-t-transparent rounded-full"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              />
              <h3 className="text-lg font-semibold text-gray-800">
                {t("analyzingSkinTitle")}
              </h3>
            </div>
            <p className="text-gray-600 text-sm mt-1">
              {t("analyzingSkinSubtitle")}
            </p>
          </motion.div>
        )}

        {/* Results Section */}
        {parsedResult && (
          <motion.div
            className="p-6 md:p-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-gradient-to-r from-[#6c63ff] to-[#ff6584] p-1 rounded-2xl shadow-lg">
              <div className="bg-white rounded-xl p-6 md:p-8">
                <ResultsSection parsedResult={parsedResult} t={t} />
              </div>
            </div>
          </motion.div>
        )}
      </motion.section>
    </motion.div>
  );
}

export default SkinAnalysisSection;
