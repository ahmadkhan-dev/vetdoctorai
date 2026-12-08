import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard, ImageDropzone } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, requireCreditsForUpload, formatResponseToHtml, fileToBase64, aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const GEMINI_API_URL = "/api/ai/gemini";

const ANIMAL_TYPES = ["Dog", "Cat", "Horse", "Cow", "Rabbit", "Ferret", "Bird", "Reptile", "Other"];

const LEADS = [
  "Lead II",
  "Base-Apex",
  "Lead I",
  "Lead III",
  "aVR",
  "aVL",
  "aVF",
];

const FAQ = [
  { q: "Can AI interpret ECG/EKG for dogs, cats, and horses?", a: "Yes! Our AI ECG/EKG interpreter analyzes tracings from dogs, cats, horses, rabbits, ferrets, and exotic animals. It accounts for species-specific norms—such as recognizing that respiratory sinus arrhythmia is normal in dogs but abnormal in cats—and detects atrial fibrillation, heart block, and VTach with 94-95% accuracy." },
  { q: "What are the normal ECG/EKG heart rates for veterinary patients?", a: "Normal resting heart rates vary heavily by species: Dogs (70-160 bpm), Cats (120-220 bpm), Horses (28-44 bpm), Rabbits (180-350 bpm), and Ferrets (200-400 bpm). Our AI automatically factors in these species-specific baselines when analyzing your uploaded ECG strips." },
  { q: "Can I upload ECG/EKG strip images for AI analysis?", a: "Absolutely. Upload clear photos or scans of Lead II or Base-Apex ECG strips. The AI analyzes rhythm, rate, P wave morphology, QRS width, PR interval, and QT interval to provide a comprehensive veterinary cardiology report." },
  { q: "What arrhythmias can the AI ECG/EKG interpreter detect?", a: "The AI detects atrial fibrillation (AFib), ventricular tachycardia (VTach), supraventricular tachycardia (SVT), 1st, 2nd, and 3rd-degree AV blocks, bundle branch blocks, and premature ventricular contractions (PVCs)." },
  { q: "Is sinus arrhythmia normal in dogs and cats?", a: "Respiratory sinus arrhythmia (RSA) is a normal, healthy finding in dogs, indicating high vagal tone. However, RSA is generally considered abnormal in cats and horses, and its presence in a feline ECG may warrant further investigation." },
];

const HOW_IT_WORKS = [
  { step: "Enter patient and ECG basics", description: "Species, name, age, breed, lead, and measured heart rate." },
  { step: "Upload the ECG strip (recommended)", description: "A clear Lead II or Base-Apex photo helps the AI read P-QRS-T morphology." },
  { step: "Get a cardiology-style report", description: "Rhythm analysis, possible diagnoses, urgency, and next diagnostic steps." },
];

const USE_CASES = [
  { title: "Syncope / collapse workup", text: "Screen for AFib, heart block, or VTach before referral." },
  { title: "Pre-anesthetic ECG", text: "Flag obvious rhythm abnormalities before elective procedures." },
  { title: "Equine resting rhythm", text: "Interpret base-apex tracings where AV block can be normal at rest." },
];

const RELATED = [
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "Symptom Checker", subtitle: "Collapse / weakness triage" },
  { path: "/tools/xray-analyzer", icon: "fa-x-ray", title: "X-Ray Analyzer", subtitle: "Thoracic radiographs" },
  { path: "/tools/eye-health-checker", icon: "fa-eye", title: "Eye Health Checker", subtitle: "Photo ocular screening" },
];

const SEO_DESCRIPTION =
  "AI-powered veterinary ECG/EKG interpreter for dogs, cats, horses, rabbits, ferrets, and exotic animals. Detect arrhythmias, atrial fibrillation, heart block, VTach, and PVCs. Upload ECG strips for instant AI analysis. 94-95% accuracy. Normal vs abnormal ECG values.";

const SEO_KEYWORDS =
  "AI ECG interpreter, veterinary cardiology AI, dog ECG analysis, cat ECG interpretation, horse ECG, equine base-apex ECG, arrhythmia detection, atrial fibrillation dog, heart block cat, ventricular tachycardia, veterinary EKG, aivetdoctor";

const EcgInterpreter = () => {
  const navigate = useNavigate();
  const [animalType, setAnimalType] = useState("Dog");
  const [animalOther, setAnimalOther] = useState("");
  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [breed, setBreed] = useState("");
  const [lead, setLead] = useState("Lead II");
  const [heartRate, setHeartRate] = useState("");
  const [findings, setFindings] = useState("");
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
    setPatientName("");
    setAge("");
    setBreed("");
    setLead("Lead II");
    setHeartRate("");
    setFindings("");
    clearImage();
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!patientName.trim() || !age.trim() || !breed.trim() || !heartRate.trim()) return;
    if (!requireAuth(navigate)) return;

    setLoading(true);
    setResult(null);

    const effectiveType = animalType === "Other" && animalOther.trim() ? animalOther.trim() : animalType;
    const ecgText = findings.trim() || "No specific findings provided - AI will analyze uploaded image(s) if available.";

    const prompt = `
            You are a board-certified veterinary cardiologist AI specialist with 94-95% accuracy. Analyze the following ECG information and uploaded images (if any).

            PATIENT:
            - Animal: ${effectiveType}
            - Name: ${patientName.trim()}
            - Age: ${age.trim()}
            - Breed: ${breed.trim()}

            ECG PARAMETERS:
            - Lead: ${lead}
            - Heart Rate: ${heartRate.trim()} bpm

            CLINICAL FINDINGS:
            ${ecgText}

            ${selectedFile ? "IMAGES: 1 ECG image uploaded. Analyze the tracing carefully for P-QRS-T morphology, intervals, and rhythm strips." : "No images uploaded. Analysis will be based on clinical findings only."}

            IMPORTANT SPECIES-SPECIFIC CONTEXT:
            - Dogs: Respiratory sinus arrhythmia is NORMAL. High vagal tone. Normal HR 70-160.
            - Cats: Sinus arrhythmia is ABNORMAL. Watch for LVH/HCM patterns. Normal HR 120-220.
            - Horses: 1st and 2nd degree AV block can be normal at rest. Base-Apex lead is standard. Normal HR 28-44.
            - Rabbits/Exotics: Extremely high baseline heart rates are normal (180-350+ bpm).

            Provide a comprehensive veterinary ECG interpretation with these sections:

            1. RHYTHM ANALYSIS: Describe the rhythm (sinus, AFib, VTach, heart block, etc.). Include regularity, P wave morphology, QRS width, PR interval, QT interval if assessable.
            2. POSSIBLE DIAGNOSES: List potential cardiac conditions based on the ECG findings (e.g., AFib, V-tach, bundle branch block, myocardial ischemia, electrolyte disturbances, HCM, DCM).
            3. URGENCY ASSESSMENT: Classify as CRITICAL (immediate emergency), URGENT (within 24h), MODERATE (48-72h), or MILD (monitor). Give specific reasons.
            4. RECOMMENDED ACTION PLAN: Step-by-step plan including immediate actions, diagnostic tests (echocardiogram, blood pressure, bloodwork, cardiac biomarkers like NT-proBNP or cTnI), medications to consider, and when to seek emergency care.
            5. ADDITIONAL NOTES: Any warnings, precautions, breed-specific cardiac risks, or follow-up recommendations.

            Format with clear section headers. Use bullet points. Be professional, thorough, and clinically oriented for veterinary use.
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
        title="AI Vet Doctor · ECG AI ECG Interpreter · Dog · Cat · Horse · Exotic | aivetdoctor.com"
        description={SEO_DESCRIPTION}
        keywords={SEO_KEYWORDS}
        path="/tools/ecg-interpreter"
      />
      <ToolLayout
        icon="fa-heart-pulse"
        title="ECG AI Interpreter"
        subtitle="Upload an ECG strip for species-aware rhythm analysis — AFib, heart block, VTach, PVCs, and more"
        richContent={<ToolContent toolName="ECG Interpreter" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">When To Use ECG Interpreter</h2>
            <p className="text-gray-700 mb-3">
              Use this tool for syncope, collapse, arrhythmia screening, or when you have a Lead II / Base-Apex
              strip and need a structured veterinary cardiology read with urgency guidance.
            </p>
            <p className="text-gray-700">
              This interpreter is educational only and does not replace a board-certified cardiologist, echo,
              or emergency care. Unstable patients need immediate veterinary attention.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-heart-pulse mr-2 text-indigo-600" /> ECG Interpretation</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="ecg-type">Animal Type</label>
              <select id="ecg-type" className="w-full border border-gray-300 rounded-lg p-3" value={animalType} onChange={(e) => setAnimalType(e.target.value)}>
                {ANIMAL_TYPES.map((v) => (
                  <option key={v} value={v}>{v === "Bird" ? "Bird / Avian" : v === "Other" ? "Other Exotic" : v}</option>
                ))}
              </select>
              {animalType === "Other" && (
                <input className="w-full border border-gray-300 rounded-lg p-3 mt-2" placeholder="Please specify the animal" value={animalOther} onChange={(e) => setAnimalOther(e.target.value)} />
              )}
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="ecg-name">Patient Name</label>
              <input id="ecg-name" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Max, Daisy" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="ecg-age">Age</label>
              <input id="ecg-age" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. 5 years" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="ecg-breed">Breed / Species</label>
              <input id="ecg-breed" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Labrador, Persian, Arabian" value={breed} onChange={(e) => setBreed(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="ecg-lead">ECG Lead</label>
              <select id="ecg-lead" className="w-full border border-gray-300 rounded-lg p-3" value={lead} onChange={(e) => setLead(e.target.value)}>
                {LEADS.map((v) => (
                  <option key={v} value={v}>{v === "Lead II" ? "Lead II (Standard)" : v === "Base-Apex" ? "Base-Apex (Equine/Large Animal)" : v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="ecg-hr">Heart Rate (bpm)</label>
              <input id="ecg-hr" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. 140" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} />
            </div>
          </div>

          <div className="mt-4">
            <label className="block font-medium text-gray-700 mb-2" htmlFor="ecg-findings">Clinical Findings (optional)</label>
            <textarea
              id="ecg-findings"
              rows="3"
              className="w-full border border-gray-300 rounded-lg p-3"
              placeholder="OPTIONAL: Describe rhythm, P waves, QRS morphology, ST changes, clinical signs (syncope, collapse, weakness)..."
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
            />
          </div>

          <div className="mt-5">
            <ImageDropzone
              id="ecg-upload"
              image={previewUrl}
              icon="fa-heart-pulse"
              onFile={handleFile}
              onClear={clearImage}
              hint="JPG, PNG, or WEBP — clear ECG / EKG strip photo"
              guard={() => requireCreditsForUpload(navigate)}
            />
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              className={`flex-1 py-4 rounded-xl font-bold text-white ${loading || !patientName.trim() || !age.trim() || !breed.trim() || !heartRate.trim() ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
              onClick={handleAnalyze}
              disabled={loading || !patientName.trim() || !age.trim() || !breed.trim() || !heartRate.trim()}
            >
              {loading ? <><i className="fas fa-spinner fa-spin mr-2" /> Analyzing...</> : <><i className="fas fa-wand-magic-sparkles mr-2" /> Analyze ECG</>}
            </button>
            <button type="button" className="px-5 py-4 rounded-xl font-bold border border-gray-300 text-gray-700" onClick={clearAll} disabled={loading}>
              <i className="fas fa-undo-alt mr-2" /> Clear
            </button>
          </div>
        </div>

        <ResponseCard
          result={result}
          image={previewUrl}
          placeholderIcon="fa-heart-pulse"
          placeholderTitle="ECG Report Will Appear Here"
          placeholderText="Enter patient details and heart rate, optionally upload an ECG strip, then analyze."
        />
      </ToolLayout>
    </>
  );
};

export default EcgInterpreter;
