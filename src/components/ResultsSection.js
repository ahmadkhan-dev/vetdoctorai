import React from "react";
import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  LinkedinShareButton,
  FacebookIcon,
  TwitterIcon,
  WhatsappIcon,
  LinkedinIcon,
} from "react-share";

function ResultsSection({ parsedResult, t }) {
  // console.log("Parsed Result:", parsedResult.parsedData);
  const healthCards = [
    { icon: "fas fa-paw", title: "Animal name" },
    { icon: "fas fa-band-aid", title: "Skin issue name" },
    { icon: "fas fa-exclamation-triangle", title: "Common causes" },
    { icon: "fas fa-eye", title: "Visible symptoms" },
    { icon: "fas fa-pills", title: "Possible Treatments" },
    { icon: "fas fa-shield-alt", title: "Prevention" },
    { icon: "fas fa-apple-alt", title: "Nutrition" },
  ];
  const getResultValueByIndex = (index) => {
    if (!parsedResult || !parsedResult.parsedData) return t("notAvailable");

    let value = parsedResult.parsedData[String(index)];

    // Remove markdown bold like **...**
    value = value?.replace(/\*\*(.*?)\*\*/g, "").trim();

    // Remove everything before and including the first ":" or "-"
    value = value?.replace(/^[^:–-]*[:–-]\s*/, "").trim();

    return value && value !== "" ? value : t("notAvailable");
  };

  const shareUrl = window.location.href;
  const shareMessage =
    t("shareMessage") || "Check out this animal health analysis result!";

  return (
    <div className="max-w-4xl mx-auto lg:w-[1100px]">
      {/* Header Section */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 mb-4">
          <svg
            className="w-10 h-10 text-indigo-600"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M21 10c-1.1 0-2 .9-2 2v3h-2v-2h-2v2h-2v-3c0-1.1-.9-2-2-2s-2 .9-2 2v5H7v-2H5v2H3v-5c0-2.21 1.79-4 4-4h.5L6 7.5V5c0-1.1.9-2 2-2s2 .9 2 2v2.5L8.5 10H11c1.1 0 2-.9 2-2V5c0-1.1.9-2 2-2s2 .9 2 2v3c0 1.1.9 2 2 2h1v5h-2v-3z" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {t("resultTitle")}
        </h2>
        <p className="text-gray-600">
          Detailed analysis of your pet's condition
        </p>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {healthCards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-center mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-indigo-50 mr-3">
                <i className={`${card.icon} text-indigo-600`}></i>
              </div>
              <h3 className="text-lg font-medium text-gray-900">
                {card.title}
              </h3>
            </div>
            <p className="text-gray-700 pl-13">
              {getResultValueByIndex(index + 1)}
            </p>
          </div>
        ))}
      </div>

      {/* Share Section */}
      <div className="text-center border-t border-gray-200 pt-10">
        <h4 className="text-lg font-medium text-gray-900 mb-5">
          {t("shareResults")}
        </h4>
        <div className="flex justify-center space-x-4">
          <FacebookShareButton
            url={shareUrl}
            quote={shareMessage}
            className="transition-transform hover:scale-110"
          >
            <FacebookIcon size={40} round className="shadow-sm" />
          </FacebookShareButton>

          <TwitterShareButton
            url={shareUrl}
            title={shareMessage}
            className="transition-transform hover:scale-110"
          >
            <TwitterIcon size={40} round className="shadow-sm" />
          </TwitterShareButton>

          <WhatsappShareButton
            url={shareUrl}
            title={shareMessage}
            className="transition-transform hover:scale-110"
          >
            <WhatsappIcon size={40} round className="shadow-sm" />
          </WhatsappShareButton>

          <LinkedinShareButton
            url={shareUrl}
            summary={shareMessage}
            className="transition-transform hover:scale-110"
          >
            <LinkedinIcon size={40} round className="shadow-sm" />
          </LinkedinShareButton>
        </div>
      </div>
    </div>
  );
}

export default ResultsSection;
