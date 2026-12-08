import React from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import T from "./T";

const upCommingFeatures=[
 {
    icon: "support",
    title: "vetSupport",
    description: "vetSupportDesc",
  },
  {
    icon: "video",
    title: "videoAnalysis",
    description: "videoAnalysisDesc",
  },
  {
    icon: "shop",
    title: "ourShop",
    description: "ourShopDesc",
  },
]
const features = [
  {
    icon: "upload",
    title: "uploadImage",
    description: "uploadImageDesc",
  },
  {
    icon: "analysis",
    title: "aiAnalysis",
    description: "aiAnalysisDesc",
  },
  {
    icon: "results",
    title: "instantResults",
    description: "instantResultsDesc",
  },
  {
    icon: "emergency",
    title: "emergencyCare",
    description: "emergencyCareDesc",
  }
];

function FeaturesSection() {
  const { t } = useTranslation();

  const getIcon = (iconName) => {
    switch (iconName) {
      case "upload":
        return (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M7 10V7C7 5.34315 8.34315 4 10 4H14C15.6569 4 17 5.34315 17 7V10M12 14V20M12 20L9 17M12 20L15 17M21 14C21 17.866 17.866 21 14 21H10C6.13401 21 3 17.866 3 14C3 10.134 6.13401 7 10 7H14C17.866 7 21 10.134 21 14Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case "analysis":
        return (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 3V17H17M7 21H21V7L17 3L7 7L3 21H7Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8 12L12 8L16 12L20 8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case "results":
        return (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 17L7 19L5 17M13 17L11 19L9 17M17 17L15 19L13 17M19 17L17 19L15 17M3 3H21V7H3V3Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3 11H21V15H3V11Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3 19H21V21H3V19Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case "emergency":
        return (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 9V12M12 12V15M12 12H15M12 12H9M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case "support":
        return (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M18 15C18 15 16.5 17 12 17C7.5 17 6 15 6 15M3 5H21V16C21 17.1046 20.1046 18 19 18H5C3.89543 18 3 17.1046 3 16V5Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M10 9H14M10 13H12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );

      case "video":
        return (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 10L19 7V17L15 14M5 7H13C14.1046 7 15 7.89543 15 9V15C15 16.1046 14.1046 17 13 17H5C3.89543 17 3 16.1046 3 15V9C3 7.89543 3.89543 7 5 7Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case "shop":
        return (
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 9H21L20 20H4L3 9Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M16 3H8L9 6H15L16 3Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      default:
        return null;
    }
  };

  const cardVariants = {
    offscreen: {
      y: 50,
      opacity: 0,
    },
    onscreen: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        bounce: 0.4,
        duration: 0.8,
      },
    },
  };

  const gradientColors = {
    from: "#4f46e5", // More professional indigo shade
    to: "#ec4899", // Professional pink shade
  };

  return (
    <section id="features" className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span
            className="inline-block bg-gradient-to-r from-[#4f46e5] to-[#ec4899] text-white px-4 py-1 rounded-full text-sm font-medium mb-4"
            style={{
              backgroundImage: `linear-gradient(to right, ${gradientColors.from}, ${gradientColors.to})`,
            }}
          >
            {t("howItWorks")}
          </span>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            {t("featuresSubtitle")}
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            {t("featuresDescription")}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="relative"
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.5 }}
              variants={cardVariants}
              custom={index}
            >
              <div className="h-full bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all flex flex-col">
                <div
                  className={`w-12 h-12 rounded-lg mb-4 flex items-center justify-center ${
                    index % 2 === 0
                      ? "bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] text-white"
                      : "bg-gradient-to-br from-[#ec4899] to-[#f97316] text-white"
                  }`}
                >
                  {getIcon(feature.icon)}
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {t(feature.title)}
                </h3>
                <p className="text-gray-600 text-sm mb-4 flex-grow">
                  {t(feature.description)}
                </p>

                <div
                  className="text-xl font-bold text-transparent bg-clip-text"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${gradientColors.from}, ${gradientColors.to})`,
                  }}
                >
                  0{index + 1}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
  {/* <h2 className="mt-6 text-3xl font-bold text-gray-900 mb-4">
            <T>Upcoming Features</T>
          </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {upCommingFeatures.map((feature, index) => (
            <motion.div
              key={index}
              className="relative"
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.5 }}
              variants={cardVariants}
              custom={index}
            >
              <div className="h-full bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-all flex flex-col">
                <div
                  className={`w-12 h-12 rounded-lg mb-4 flex items-center justify-center ${
                    index % 2 === 0
                      ? "bg-gradient-to-br from-[#4f46e5] to-[#7c3aed] text-white"
                      : "bg-gradient-to-br from-[#ec4899] to-[#f97316] text-white"
                  }`}
                >
                  {getIcon(feature.icon)}
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {t(feature.title)}
                </h3>
                <p className="text-gray-600 text-sm mb-4 flex-grow">
                  {t(feature.description)}
                </p>

                <div
                  className="text-xl font-bold text-transparent bg-clip-text"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${gradientColors.from}, ${gradientColors.to})`,
                  }}
                >
                  0{index + 1}
                </div>
              </div>
            </motion.div>
          ))}
        </div> */}
        {/* Emergency Care Highlight Section */}
        {/* <motion.div
          className="mt-16 bg-gradient-to-r from-[#4f46e5] to-[#ec4899] rounded-xl p-8 text-white"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row items-center">
              <div className="md:w-1/2 mb-6 md:mb-0 md:pr-8">
                <h3 className="text-2xl font-bold mb-4">
                  {t("emergencyCareTitle")}
                </h3>
                <p className="mb-4">{t("emergencyCareHighlight")}</p>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <svg
                      className="h-5 w-5 mr-2 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {t("emergencyCarePoint1")}
                  </li>
                  <li className="flex items-start">
                    <svg
                      className="h-5 w-5 mr-2 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {t("emergencyCarePoint2")}
                  </li>
                  <li className="flex items-start">
                    <svg
                      className="h-5 w-5 mr-2 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    {t("emergencyCarePoint3")}
                  </li>
                </ul>
              </div>
              <div className="md:w-1/2 bg-white bg-opacity-10 rounded-lg p-6 border border-white border-opacity-20">
                <div className="flex items-center mb-4">
                  <div className="bg-white bg-opacity-20 rounded-full p-3 mr-4">
                    <svg
                      className="h-8 w-8"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h4 className="text-xl font-bold">
                    {t("emergencyCareAvailable")}
                  </h4>
                </div>
                <p className="mb-6">{t("emergencyCareDetails")}</p>
                <button className="bg-white text-[#4f46e5] px-6 py-2 rounded-lg font-medium hover:bg-opacity-90 transition">
                  {t("learnMore")}
                </button>
              </div>
            </div>
          </div>
        </motion.div> */}
      </div>
    </section>
  );
}

export default FeaturesSection;
