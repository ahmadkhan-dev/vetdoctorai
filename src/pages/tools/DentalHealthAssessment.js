import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard, ImageDropzone } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, requireCreditsForUpload, formatResponseToHtml, fileToBase64, aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const GEMINI_API_URL = "/api/ai/gemini";

const FAQ = [
  { q: "Can AI detect dental disease from a photo?", a: "Yes. Our AI analyzes symptoms and uploaded photos to detect periodontal disease, tartar, gingivitis, broken teeth, stomatitis, and tooth resorption in dogs, cats, horses, sheep, goats, and cows with 94-95% accuracy." },
  { q: "Do I need to upload a photo?", a: "Photos improve accuracy, but you can also run an assessment from symptoms alone if a clear mouth photo is not available." },
  { q: "Which animals are supported?", a: "Dogs, cats, horses, cows, sheep, goats, and other animals you specify." },
  { q: "Does this replace a vet dental exam?", a: "No. It is educational triage and screening support. Professional veterinary dentistry is required for diagnosis and treatment." },
];

const HOW_IT_WORKS = [
  { step: "Enter patient details", description: "Species, name, age, breed, and what you are seeing in the mouth." },
  { step: "Upload a dental photo (optional but recommended)", description: "Clear close-ups of teeth and gums help the AI stage periodontal disease and spot tartar or fractures." },
  { step: "Get a structured dental report", description: "Conditions, severity score, urgency, home care, and when to book a professional cleaning." },
];

const USE_CASES = [
  { title: "Bad breath / tartar", text: "Screen for gingivitis and calculus before booking a cleaning." },
  { title: "Cat tooth resorption concerns", text: "Flag possible FORL/resorption patterns that need dental radiographs." },
  { title: "Broken tooth after chewing", text: "Assess urgency for pulp exposure vs monitoring." },
];

const RELATED = [
  { path: "/tools/image-diagnosis", icon: "fa-camera", title: "Image Diagnosis", subtitle: "Broader photo triage" },
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "Symptom Checker", subtitle: "Text-based triage" },
  { path: "/tools/prescription-analyzer", icon: "fa-file-medical", title: "Prescription Reader", subtitle: "Decode dental meds" },
];

const SEO_DESCRIPTION =
  "AI veterinary dental health assessment for dogs, cats, horses, sheep, goats & cows. 94-95% accuracy. Detect periodontal disease, tartar, gingivitis, broken teeth, stomatitis, tooth resorption. Upload photos for AI analysis. Results in ~1 min.";

const SEO_KEYWORDS =
  "AI dental health, dog dental health, cat dental health, horse dental health, veterinary dentistry AI, periodontal disease detection, gingivitis screening, tartar analysis, broken teeth assessment, stomatitis detection, tooth resorption AI, AI vet dentist, pet dental check, aivetdoctor";

const DentalHealthAssessment = () => {
  const navigate = useNavigate();
  const [animalType, setAnimalType] = useState("Dog");
  const [animalOther, setAnimalOther] = useState("");
  const [petName, setPetName] = useState("");
  const [age, setAge] = useState("");
  const [breed, setBreed] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (file) => {
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
  };

  const clearAll = () => {
    setAnimalType("Dog");
    setAnimalOther("");
    setPetName("");
    setAge("");
    setBreed("");
    setSymptoms("");
    clearImage();
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!petName.trim() || !age.trim() || !breed.trim() || !symptoms.trim()) return;
    if (!requireAuth(navigate)) return;

    setLoading(true);
    setResult(null);

    const effectiveType = animalType === "Other" && animalOther.trim() ? animalOther.trim() : animalType;

    const prompt = `
            You are a veterinary dentistry AI specialist with 94-95% accuracy in detecting dental conditions. Analyze the following dental health information and uploaded images (if any).

            PATIENT:
            - Animal: ${effectiveType}
            - Name: ${petName.trim()}
            - Age: ${age.trim()}
            - Breed: ${breed.trim()}

            SYMPTOMS:
            ${symptoms.trim()}

            ${selectedFile ? "IMAGES: 1 dental image uploaded. Analyze it carefully." : "No images uploaded."}

            Provide a comprehensive dental health assessment with these sections:

            1. DETECTED CONDITIONS: List all possible dental conditions based on symptoms and images. Include:
               - Periodontal disease (staging 1-4 if possible)
               - Gingivitis (mild/moderate/severe)
               - Tartar/calculus buildup
               - Broken/chipped teeth
               - Tooth discoloration
               - Oral masses/tumors
               - Stomatitis
               - Tooth resorption (especially in cats)
               - Malocclusion
               With confidence levels (High/Medium/Low)

            2. SEVERITY ASSESSMENT:
               - Overall dental health score (1-10)
               - Severity level: MILD, MODERATE, or SEVERE
               - Specific findings from images

            3. URGENCY ASSESSMENT:
               - Classify as CRITICAL (immediate emergency), URGENT (within 24-48h), MODERATE (within 1-2 weeks), or MILD (monitor, schedule regular cleaning)
               - Provide specific reasons

            4. RECOMMENDED ACTION PLAN:
               - Immediate actions to take at home
               - At-home dental care routine (brushing, dental chews, water additives)
               - Dietary recommendations
               - When to schedule a veterinary dental cleaning
               - What to expect during a professional dental procedure

            5. ADDITIONAL NOTES:
               - Breed-specific dental risks
               - Prevention tips
               - Signs to watch for

            Format with clear section headers. Use bullet points for readability. Be professional, thorough, and compassionate. Provide practical, actionable advice.
            `;

    try {
      let body = { prompt, images: [] };
      if (selectedFile) {
        const dataUrl = previewUrl || (await fileToBase64(selectedFile));
        const rawBase64 = String(dataUrl).includes(",") ? String(dataUrl).split(",")[1] : String(dataUrl);
        body = {
          prompt,
          images: [{ data: rawBase64, mimeType: selectedFile.type || "image/jpeg" }],
        };
      }

      const response = await aiFetch(body, GEMINI_API_URL);
      if (await checkPaywall(response)) return;
      if (response.status === 401) {
        navigate(`/sign-up?return_to=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `API error ${response.status}`);
      const text = data.text || "";
      if (!text) throw new Error("No response from AI.");
      setResult(formatResponseToHtml(text));
    } catch (e) {
      console.error(e);
      setResult(`<p style='color:#e53e3e;'>Error: ${e.message || "Analysis failed. Please try again."}</p>`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Vet Doctor · Dental Health Assessment · Dog · Cat · Horse · Sheep · Goat"
        description={SEO_DESCRIPTION}
        keywords={SEO_KEYWORDS}
        path="/tools/dental-health-assessment"
      />
      <ToolLayout
        icon="fa-tooth"
        title="Dental Health Assessment"
        subtitle="AI screening for periodontal disease, tartar, gingivitis, broken teeth, stomatitis, and tooth resorption"
        richContent={<ToolContent toolName="Dental Health Assessment" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">When To Use Dental Assessment</h2>
            <p className="text-gray-700 mb-3">
              Use this tool for bad breath, drooling, difficulty chewing, red gums, visible tartar, or a broken tooth.
              Upload a clear mouth photo when you can for better staging.
            </p>
            <p className="text-gray-700">
              This assessment is educational only and does not replace a veterinary dental exam, anesthesia, or radiographs.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-tooth mr-2 text-indigo-600" /> Dental Assessment</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="dental-type">Animal Type</label>
              <select id="dental-type" className="w-full border border-gray-300 rounded-lg p-3" value={animalType} onChange={(e) => setAnimalType(e.target.value)}>
                {["Dog", "Cat", "Horse", "Cow", "Sheep", "Goat", "Other"].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
              {animalType === "Other" && (
                <input className="w-full border border-gray-300 rounded-lg p-3 mt-2" placeholder="Please specify the animal" value={animalOther} onChange={(e) => setAnimalOther(e.target.value)} />
              )}
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="dental-name">Pet / Animal Name</label>
              <input id="dental-name" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Max, Daisy" value={petName} onChange={(e) => setPetName(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="dental-age">Age</label>
              <input id="dental-age" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. 5 years" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="dental-breed">Breed / Species</label>
              <input id="dental-breed" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Labrador" value={breed} onChange={(e) => setBreed(e.target.value)} />
            </div>
          </div>

          <div className="mt-4">
            <label className="block font-medium text-gray-700 mb-2" htmlFor="dental-symptoms">Symptoms & Observations</label>
            <textarea id="dental-symptoms" rows="3" className="w-full border border-gray-300 rounded-lg p-3" placeholder="Describe symptoms: bad breath, drooling, difficulty eating, red gums, tartar, broken teeth..." value={symptoms} onChange={(e) => setSymptoms(e.target.value)} />
          </div>

          <div className="mt-5">
            <ImageDropzone
              id="dental-health-upload"
              image={previewUrl}
              icon="fa-camera"
              onFile={handleFile}
              onClear={clearImage}
              hint="JPG, PNG, or WEBP — close-up of teeth and gums"
              guard={() => requireCreditsForUpload(navigate)}
            />
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              className={`flex-1 py-4 rounded-xl font-bold text-white ${loading || !petName.trim() || !age.trim() || !breed.trim() || !symptoms.trim() ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
              onClick={handleAnalyze}
              disabled={loading || !petName.trim() || !age.trim() || !breed.trim() || !symptoms.trim()}
            >
              {loading ? <><i className="fas fa-spinner fa-spin mr-2" /> Analyzing...</> : <><i className="fas fa-wand-magic-sparkles mr-2" /> Analyze Dental Health</>}
            </button>
            <button type="button" className="px-5 py-4 rounded-xl font-bold border border-gray-300 text-gray-700" onClick={clearAll} disabled={loading}>
              <i className="fas fa-undo-alt mr-2" /> Clear
            </button>
          </div>
        </div>

        <ResponseCard
          result={result}
          image={previewUrl}
          placeholderIcon="fa-tooth"
          placeholderTitle="Dental Report Will Appear Here"
          placeholderText="Enter patient details and symptoms, optionally upload a mouth photo, then analyze."
        />
      </ToolLayout>
    </>
  );
};

export default DentalHealthAssessment;
