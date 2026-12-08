import React, { useState } from "react";

const availableLanguages = [
  "English",
  "Urdu",
  "Spanish",
  "French",
  "Arabic",
  "Hindi",
  "Chinese",
  "German",
  "Italian",
  "Russian",
];

const LanguageInput = ({ onLanguagesChange }) => {
  const [language, setLanguage] = useState("");

  const handleChange = (value) => {
    setLanguage(value);
    onLanguagesChange([value]); // Send as array for consistency
  };

  return (
    <div className="">
      <label htmlFor="language" className="sr-only">
    Select language
  </label>
      <select
        className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#6c63ff] focus:border-transparent transition"
        value={language}
        id="language"
        onChange={(e) => handleChange(e.target.value)}
      >
        <option value="en">Select Language</option>
        {availableLanguages.map((langOption, idx) => (
          <option key={idx} value={langOption}>
            {langOption}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageInput;
