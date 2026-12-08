import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import TextDiagnosis from "../components/ai-features/TextDiagnosis";
import ImageDiagnosis from "../components/ai-features/ImageDiagnosis";
import "../style/AIFeatures.css";

const baseUrl = process.env.REACT_APP_API_BASE_URL;

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const formatResponseToHtml = (text) => {
  // Convert markdown-style formatting to HTML
  let html = text
    // Headers
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Line breaks
    .replace(/\n/g, '<br>')
    // Numbered lists
    .replace(/(\d+)\.\s/g, '<br><strong>$1.</strong> ');
  
  return html;
};

const AIFeaturesPage = () => {
  const [activeTab, setActiveTab] = useState("text-diagnosis");
  const [textLoading, setTextLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [textResult, setTextResult] = useState(null);
  const [imageResult, setImageResult] = useState(null);

  const tabs = [
    { id: "text-diagnosis", label: "Text Diagnosis", icon: "fa-stethoscope" },
    { id: "image-diagnosis", label: "Image Diagnosis", icon: "fa-camera" },
    // Future features - disabled for now
    { id: "grooming", label: "Grooming", icon: "fa-shower", disabled: true },
    { id: "training", label: "Training", icon: "fa-graduation-cap", disabled: true },
    { id: "insurance", label: "Insurance", icon: "fa-shield-alt", disabled: true },
    { id: "pet-finder", label: "Pet Finder", icon: "fa-search", disabled: true },
    { id: "name-generator", label: "Name Generator", icon: "fa-font", disabled: true },
    { id: "qr-generator", label: "QR Generator", icon: "fa-qrcode", disabled: true },
    { id: "breed-analysis", label: "Breed Analysis", icon: "fa-dna", disabled: true },
    { id: "pet-shop", label: "Pet Shop", icon: "fa-shopping-cart", disabled: true },
    { id: "consultation", label: "Consultation", icon: "fa-video", disabled: true },
  ];

  // Handle Text Diagnosis
  const handleTextAnalyze = async ({ petType, symptoms }) => {
    setTextLoading(true);
    setTextResult(""); // Start with empty string for streaming

    const prompt = `You are an experienced veterinarian AI assistant. A user is reporting health concerns about their ${petType}.

User's description of symptoms:
"${symptoms}"

Please provide a direct and concise analysis:

1. **Possible Conditions:** List conditions with urgency level (Low/Moderate/High).

2. **Recommended Actions:** Key steps for the owner.

3. **Warning Signs:** Red flags for immediate vet care.

4. **Home Care:** Safe monitoring tips.

5. **Prevention:** Brief prevention advice.

Important: Remind that this is AI analysis and a licensed veterinarian should be consulted. Be professional and very concise.`;

    try {
      const response = await fetch(`${baseUrl}/ai/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt,
          model: "gpt-4o-mini",
          stream: true
        }),
      });

      if (!response.ok) throw new Error("Failed to connect to AI service");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (dataStr === "[DONE]") break;

            try {
              const data = JSON.parse(dataStr);
              if (data.content) {
                accumulatedText += data.content;
                setTextResult(formatResponseToHtml(accumulatedText));
              }
            } catch (e) {
              console.error("Error parsing stream chunk", e);
            }
          }
        }
      }
    } catch (error) {
      console.error("Text diagnosis error:", error);
      setTextResult("<p style='color: #e53e3e;'>Error: Failed to get AI response. Please try again.</p>");
    } finally {
      setTextLoading(false);
    }
  };

  // Handle Image Diagnosis
  const handleImageAnalyze = async ({ file, issueType }) => {
    setImageLoading(true);
    setImageResult({ content: "", imagePreview: null });

    try {
      const base64DataUrl = await fileToBase64(file);
      const mimeType = base64DataUrl.split(';')[0].split(':')[1];
      const base64Content = base64DataUrl.split(',')[1];
      
      setImageResult(prev => ({ ...prev, imagePreview: base64DataUrl }));

      const prompt = `You are an expert veterinarian. Analyze this image of a pet's ${issueType} condition. 

Provide a direct and professional analysis:

1. **Detected Condition:** Condition name with confidence.

2. **Severity Assessment:** Urgency level.

3. **Possible Causes:** Core causes.

4. **Recommended Actions:** Key guidance for the owner.

5. **When to See a Vet:** triggers for professional help.

6. **Home Care:** Safe tips.

Important: Remind that this is AI analysis and a licensed veterinarian should be consulted. Be direct and concise.`;

      const response = await fetch(`${baseUrl}/ai/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt,
          model: "gpt-4o-mini",
          base64Image: base64Content,
          mimeType: mimeType,
          stream: true
        }),
      });

      if (!response.ok) throw new Error("Failed to analyze image");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (dataStr === "[DONE]") break;

            try {
              const data = JSON.parse(dataStr);
              if (data.content) {
                accumulatedText += data.content;
                setImageResult(prev => ({
                  ...prev,
                  content: formatResponseToHtml(accumulatedText)
                }));
              }
            } catch (e) {
              console.error("Error parsing stream chunk", e);
            }
          }
        }
      }
    } catch (error) {
      console.error("Image diagnosis error:", error);
      setImageResult(prev => ({
        ...prev,
        content: "<p style='color: #e53e3e;'>Error: Failed to analyze image. Please try again.</p>"
      }));
    } finally {
      setImageLoading(false);
    }
  };

  return (
    <div className="ai-features-page">
      <Helmet>
        <title>AI Vet Features | Text & Image Diagnosis | AI Vet Doctor</title>
        <meta
          name="description"
          content="Use our AI-powered tools for pet diagnosis. Describe symptoms or upload images for instant veterinary analysis and recommendations."
        />
        <link rel="canonical" href="https://aivetdoctor.com/ai-features" />
      </Helmet>

      <Navbar />

      <div className="ai-features-container">
        {/* Tab Navigation */}
        <div className="ai-nav-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? "active" : ""} ${tab.disabled ? "btn-disabled" : ""}`}
              onClick={() => !tab.disabled && setActiveTab(tab.id)}
              disabled={tab.disabled}
              title={tab.disabled ? "Coming Soon" : tab.label}
            >
              <i className={`fas ${tab.icon}`}></i>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Disclaimer */}
        <div className="ai-disclaimer">
          <strong>⚠️ Important Disclaimer:</strong> This AI system provides preliminary pet health information only. 
          It is NOT a substitute for professional veterinary care. Always consult a licensed veterinarian for 
          medical diagnosis and treatment. In emergencies, contact your nearest animal hospital immediately.
        </div>

        {/* Feature Sections */}
        {activeTab === "text-diagnosis" && (
          <TextDiagnosis
            onAnalyze={handleTextAnalyze}
            isLoading={textLoading}
            result={textResult}
          />
        )}

        {activeTab === "image-diagnosis" && (
          <ImageDiagnosis
            onAnalyze={handleImageAnalyze}
            isLoading={imageLoading}
            result={imageResult}
          />
        )}

        {/* Placeholder for future features */}
        {/* {!["text-diagnosis", "image-diagnosis"].includes(activeTab) && (
          <div className="ai-feature-section">
            <div className="ai-response-placeholder">
              <i className="fas fa-tools"></i>
              <h4>Coming Soon!</h4>
              <p>This feature is under development and will be available soon.</p>
            </div>
          </div>
        )} */}
      </div>

      <Footer />
    </div>
  );
};

export default AIFeaturesPage;
