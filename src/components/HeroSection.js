import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import LanguageInput from "./LanguageInput";
import ResultsSection from "./ResultsSection";
import { analyzeFile } from "../utils/api";
import { getUserType } from "../utils/auth";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import T from "./T";

function HeroSection() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("image"); // 'image', 'audioVideo'
  const [showAlert, setShowAlert] = useState(false);
  const [state, setState] = useState({
    previewUrl: null,
    selectedFile: null,
    userText: "",
    isLoading: false,
    language: [],
    parsedResult: null,
    error: null,
    audioVideoUrl: null,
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

  const handleAudioVideoChange = (e) => {
    const file = e.target.files[0];
    if (!file?.type.startsWith("audio/") && !file?.type.startsWith("video/"))
      return;

    const reader = new FileReader();
    reader.onloadend = () =>
      setState((prev) => ({
        ...prev,
        audioVideoUrl: reader.result,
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

  const handleSkinAnalyze = async () => {
    const userType = getUserType();
    if (!userType) {
      setShowAlert(true);
      setTimeout(() => {
        navigate("/sign-in");
      }, 2000);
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
      if (selectedFile)
        formData.append(
          activeTab === "skin"
            ? "skinImage"
            : activeTab === "audioVideo"
            ? "media"
            : "image",
          selectedFile
        );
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

  const handleAnalyze = async () => {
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
      if (selectedFile)
        formData.append(
          activeTab === "audioVideo" ? "media" : "image",
          selectedFile
        );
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

  const {
    previewUrl,
    userText,
    isLoading,
    parsedResult,
    error,
    audioVideoUrl,
  } = state;

  return (
    <>
      <motion.div
        className="max-w-6xl mx-auto px-4 lg:-mt-12" // 👈 yahan -mt-6 use kia
        id="analyze"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-red-100 text-red-700 p-4 rounded-xl flex items-center gap-3 mb-8 border-l-4 border-red-500"
          >
            <i className="fas fa-exclamation-circle text-xl"></i>
            <span className="font-medium">{error}</span>
          </motion.div>
        )}

        {/* Main Card */}
        <motion.section
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 w-full lg:w-[1100px] mx-auto"
        >
          {showAlert && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
              <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full text-center animate-fade-in">
                <h2 className="text-red-600 text-xl font-bold mb-2">
                  🚫 <T>Access Required</T>
                </h2>
                <p className="text-gray-700">
                  <T>To analyze your skin, please sign in first.</T>
                </p>
                <p className="text-sm text-gray-500 mt-2"><T>Redirecting...</T></p>
              </div>
            </div>
          )}

          {/* Gradient Header */}
          <motion.div
            className="relative bg-gradient-to-r from-[#6c63ff] to-[#ff6584] p-3 md:p-5 text-white overflow-hidden"
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            {/* Floating Images */}
         <div className="absolute inset-0 z-0 overflow-hidden">
  <img
    src="/images/img1.jpg"
    alt="Doctor avatar header img1"
    className="absolute top-3 left-4 w-14 h-14 rounded-full object-cover opacity-30 animate-float"
  />
  <img
    src="/images/img2.jpg"
    alt="Doctor avatar header img2"
    className="absolute top-10 right-6 w-16 h-16 rounded-full object-cover opacity-30 animate-float-slow"
  />
  <img
    src="/images/img3.jpg"
    alt="Doctor avatar header img3"
    className="absolute bottom-8 left-10 w-14 h-14 rounded-full object-cover opacity-30 animate-float-medium"
  />
  <img
    src="/images/img4.jpg"
    alt="Doctor avatar header img4"
    className="absolute bottom-16 right-4 w-14 h-14 rounded-full object-cover opacity-30 animate-float-fast"
  />
  <img
    src="/images/img5.jpg"
    alt="Doctor avatar header img5"
    className="absolute top-1/4 left-12 w-16 h-16 rounded-full object-cover opacity-30 animate-float"
  />
  <img
    src="/images/img6.jpg"
    alt="Doctor avatar header img6"
    className="absolute top-6 right-1/3 w-14 h-14 rounded-full object-cover opacity-30 animate-float-slow"
  />
  <img
    src="/images/img7.jpg"
    alt="Doctor avatar header img7"
    className="absolute bottom-1/3 left-1/3 w-16 h-16 rounded-full object-cover opacity-30 animate-float-medium"
  />
  <img
    src="/images/img8.jpg"
    alt="Doctor avatar header img8"
    className="absolute top-1/2 right-1/4 w-16 h-16 rounded-full object-cover opacity-30 animate-float"
  />
  <img
    src="/images/img12.jpg"
    alt="Doctor avatar header img12"
    className="absolute bottom-3 right-1/3 w-14 h-14 rounded-full object-cover opacity-30 animate-float-fast"
  />
  <img
    src="/images/img10.jpg"
    alt="Doctor avatar header img10"
    className="absolute top-2 left-1/2 w-14 h-14 rounded-full object-cover opacity-30 animate-float-medium"
  />
</div>


            {/* Text Content */}
            {/* <div className="relative z-10 text-center">
              <h2 className="text-base md:text-xl font-semibold">
                {t("uploadTitle")}
              </h2>
              <p className="mt-1 text-xs md:text-sm opacity-90">
                {t("uploadSubtitle")}
              </p>
            </div> */}
            {/* Text Content (SEO Optimized) */}
            <div className="relative z-10 text-center">
              {/* The H1 is the most important on-page element for SEO, replacing the h2 */}
              <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-2 leading-tight">
                <T>Need an AI Vet **Near Me**? Get Instant Veterinary Care 24/7</T>
              </h1>

              {/* A strong subheading reinforcing the value proposition */}
              <p className="mt-4 text-lg md:text-xl opacity-95 mx-auto max-w-2xl">
                <T>Skip the wait and get immediate, expert advice from the leading **AI Veterinary Doctor** platform, available 24/7 anywhere, anytime</T>
              </p>
          </div>
          </motion.div>

          {/* Form Content */}
          <motion.div
            className="p-6 md:p-8 grid md:grid-cols-2 gap-8 overflow-y-auto  md:max-h-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            {/* Left Column - Inputs */}
            <motion.div
              className="space-y-6"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.5 }}
            >
              {/* Language Selector */}
              <motion.div
                className="bg-gray-50 p-4 rounded-xl"
                whileHover={{ scale: 1.01 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t("selectLanguage")}
                </label>
                <LanguageInput
                  onLanguagesChange={(lang) =>
                    setState((prev) => ({ ...prev, language: lang }))
                  }
                />
              </motion.div>

              {/* Content for each tab */}
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === "image" && (
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t("uploadImage")}
                    </label>
                    <motion.div
                      className="flex flex-col items-center border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-[#6c63ff] transition cursor-pointer relative"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <input
                        type="file"
                        id="petImage"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <label
                        htmlFor="petImage"
                        className="flex flex-col items-center justify-center text-center w-full"
                      >
                        {previewUrl ? (
                          <motion.img
                            src={previewUrl}
                            alt={t("imagePreviewAlt")}
                            className="w-full max-h-[250px] object-contain rounded-xl border-2 border-[#6c63ff] shadow-sm"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                          />
                        ) : (
                          <>
                            <motion.div
                              className="bg-gradient-to-r from-[#6c63ff] to-[#ff6584] p-1 rounded-full mb-3 shadow-md"
                              whileHover={{ scale: 1.1 }}
                            >
                              <div className="bg-white text-[#6c63ff] w-14 h-14 rounded-full flex items-center justify-center">
                                <i className="fas fa-camera text-2xl"></i>
                              </div>
                            </motion.div>
                            <span className="text-gray-600 font-medium">
                              {t("chooseImage")}
                            </span>
                            <span className="text-sm text-gray-500 mt-1">
                              {t("orDragAndDrop")}
                            </span>
                          </>
                        )}
                      </label>
                    </motion.div>
                  </div>
                )}
              </motion.div>
            </motion.div>

            {/* Right Column - Text Input and Analyze */}
            <motion.div
              className="space-y-6 flex flex-col h-full"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.5 }}
            >
              {/* Text Input */}
              <motion.div
                className="bg-gray-50 p-4 rounded-xl flex-grow flex flex-col"
                whileHover={{ scale: 1.01 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {activeTab === "text" ? t("enterText") : t("orEnterText")}
                </label>
                <motion.textarea
                  value={userText}
                  onChange={handleTextChange}
                  placeholder={
                    activeTab === "text"
                      ? t("historyPlaceholder")
                      : t("historyPlaceholder")
                  }
                  className="flex-grow w-full p-4 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#6c63ff] focus:border-transparent resize-none"
                  rows="8"
                  whileFocus={{ scale: 1.005 }}
                />
              </motion.div>

              {/* Analyze Buttons - Compact Mobile Version */}
              <motion.div
                className="flex justify-end gap-2 md:gap-4" // Reduced gap on mobile
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.6 }}
              >
                {/* Skin Analysis Button */}
                {activeTab === "image" && (
                  <motion.button
                    onClick={state.selectedFile ? handleSkinAnalyze : undefined}
                    disabled={!state.selectedFile || isLoading}
                    className={`w-full md:w-auto py-2 px-3 md:py-4 md:px-6 rounded-xl font-bold shadow-lg text-sm md:text-base ${
                      state.selectedFile
                        ? "bg-gradient-to-r from-[#6c63ff] to-[#ff6584] text-white hover:shadow-xl"
                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                    }`}
                    whileHover={state.selectedFile ? { scale: 1.02 } : {}}
                    whileTap={{ scale: 0.98 }}
                  >
                    <i className="fas fa-hand-holding-medical mr-1 md:mr-2"></i>
                    {/* <span className="hidden xs:inline">
                      {t("SkinAnalysis")}
                    </span> */}
                    <span className="hidden xs:inline">
                    Get **AI Pet Assessment**
                    </span>
                    <span className="xs:hidden"> {t("SkinAnalysis")}</span>
                  </motion.button>
                )}

                {/* Regular Analyze Button */}
                <motion.button
                  onClick={handleAnalyze}
                  disabled={
                    isLoading ||
                    (activeTab === "image" && state.selectedFile) ||
                    (!state.selectedFile &&
                      !state.userText.trim() &&
                      !state.language.length)
                  }
                  className={`w-full md:w-auto py-2 px-3 md:py-4 md:px-6 rounded-xl font-bold shadow-lg text-sm md:text-base ${
                    !isLoading &&
                    !(activeTab === "image" && state.selectedFile) &&
                    (state.selectedFile ||
                      state.userText.trim() ||
                      state.language.length)
                      ? "bg-gradient-to-r from-[#6c63ff] to-[#ff6584] text-white hover:shadow-xl"
                      : "bg-gray-200 text-gray-500 cursor-not-allowed"
                  }`}
                  whileHover={
                    !isLoading &&
                    !(activeTab === "image" && state.selectedFile) &&
                    (state.selectedFile ||
                      state.userText.trim() ||
                      state.language.length)
                      ? { scale: 1.02 }
                      : {}
                  }
                  whileTap={{ scale: 0.98 }}
                >
                  <i className="fas fa-search mr-1 md:mr-2"></i>
                  {/* <span className="hidden sm:inline">{t("analyze")}</span>
                  <span className="sm:hidden">{t("analyze")}</span> */}
                  <span className="hidden sm:inline"><T>Start **Expert Vet Chat**</T></span>
                  <span className="sm:hidden"><T>Start **Chat**</T></span>
                </motion.button>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.section>

        {/* Loading State */}
        {isLoading && (
          <motion.div
            className="mt-12 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center space-x-3">
              <motion.div
                className="w-8 h-8 border-4 border-[#6c63ff] border-t-transparent rounded-full"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              ></motion.div>
              <h3 className="text-xl font-semibold text-gray-800">
                {t("analyzingTitle")}
              </h3>
            </div>
            <p className="text-gray-600 mt-2 max-w-md mx-auto">
              {t("analyzingSubtitle")}
            </p>
          </motion.div>
        )}

        {/* Results Section */}
        {parsedResult && (
          <motion.div
            className="mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="bg-gradient-to-r from-[#6c63ff] to-[#ff6584] p-1 rounded-2xl shadow-lg"
              whileHover={{ scale: 1.005 }}
            >
              <div className="bg-white rounded-xl p-6 md:p-8">
                <ResultsSection parsedResult={parsedResult} t={t} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </motion.div>
    </>
  );
}

export default HeroSection;

