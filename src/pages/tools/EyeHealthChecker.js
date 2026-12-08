import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard, ImageDropzone } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, requireCreditsForUpload, formatResponseToHtml, fileToBase64, aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const GEMINI_API_URL = "/api/ai/gemini";

const ANIMAL_TYPES = ["Dog", "Cat", "Horse", "Rabbit", "Ferret", "Guinea Pig", "Bird", "Reptile", "Other"];

const EYE_SIDES = [
  { value: "Both", label: "Both Eyes" },
  { value: "Left", label: "Left Eye" },
  { value: "Right", label: "Right Eye" },
];

const CLINICAL_SIGNS = [
  { value: "Redness", label: "Redness / Conjunctivitis" },
  { value: "Discharge", label: "Discharge / Watery Eye" },
  { value: "Cloudy", label: "Cloudy / Cataract" },
  { value: "Swelling", label: "Swelling / Cherry Eye" },
  { value: "Squinting", label: "Squinting / Pain" },
  { value: "Vision Loss", label: "Vision Loss / Blindness" },
  { value: "Dry Eye", label: "Dry Eye / KCS" },
  { value: "Other", label: "Other" },
];

const FAQ = [
  { q: "Can AI detect eye problems in dogs and cats?", a: "Yes! Our AI eye health checker analyzes photos of your pet's eyes to detect conjunctivitis, cataracts, glaucoma, corneal ulcers, cherry eye, KCS, uveitis, and retinal diseases with 94-95% accuracy. It supports dogs, cats, horses, rabbits, guinea pigs, ferrets, birds, and other exotic animals." },
  { q: "How accurate is the AI eye health checker?", a: "Our AI model achieves 94–95% accuracy in detecting common ocular conditions including cataracts, conjunctivitis, glaucoma, corneal ulcers, cherry eye, KCS, and uveitis across multiple species including dogs, cats, horses, rabbits, and exotic animals." },
  { q: "Can I upload eye photos for AI analysis?", a: "Absolutely! Upload clear photos of your pet's eyes (front view and close-up). Our AI analyzes the sclera, cornea, pupil, lens, iris, and surrounding tissues for signs of disease, injury, cherry eye, entropion, ectropion, or abnormal growth." },
  { q: "What eye conditions can the AI detect?", a: "The AI can detect conjunctivitis (pink eye), cataracts, glaucoma, corneal ulcers, keratoconjunctivitis sicca (dry eye/KCS), uveitis, cherry eye, entropion, ectropion, proptosis, Horner's syndrome, feline herpesvirus eye infections, and retinal diseases." },
  { q: "Can AI detect cataracts in older dogs?", a: "Yes! Cataract detection is one of our AI's core capabilities. It identifies lens opacities, nuclear sclerosis vs true cataracts, and can help differentiate senile cataracts from diabetic cataracts in dogs and cats." },
  { q: "Can this AI help diagnose glaucoma in cats?", a: "Yes! The AI detects signs of feline glaucoma including corneal edema, buphthalmos (enlarged globe), and mydriasis (dilated pupil). Early detection is crucial for preserving vision." },
  { q: "What is cherry eye in dogs and can AI detect it?", a: "Cherry eye is a prolapse of the nictitans gland that appears as a red, fleshy mass in the corner of a dog's eye. Our AI can detect cherry eye, especially in breeds like Bulldogs, Pugs, Beagles, and Cocker Spaniels." },
  { q: "Can AI detect equine uveitis (moon blindness) in horses?", a: "Yes! Our AI detects signs of equine recurrent uveitis including corneal clouding, miosis, and aqueous flare. Early detection is critical for preventing blindness in horses." },
];

const HOW_IT_WORKS = [
  { step: "Enter patient and eye details", description: "Species, name, age, breed, which eye, and the main clinical sign." },
  { step: "Add observations and a photo", description: "Optional notes plus a clear close-up of the eye improve accuracy." },
  { step: "Get an ophthalmology-style report", description: "Possible conditions, severity, urgency, action plan, and breed-specific risks." },
];

const USE_CASES = [
  { title: "Red eye / discharge", text: "Screen conjunctivitis vs ulcer vs foreign body before a clinic visit." },
  { title: "Cloudy lens in seniors", text: "Help separate nuclear sclerosis from true cataracts." },
  { title: "Cherry eye / squinting", text: "Flag nictitans prolapse or painful corneal disease early." },
];

const RELATED = [
  { path: "/tools/image-diagnosis", icon: "fa-camera", title: "Image Diagnosis", subtitle: "Broader photo triage" },
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "Symptom Checker", subtitle: "Text-based triage" },
  { path: "/tools/dental-health-assessment", icon: "fa-tooth", title: "Dental Assessment", subtitle: "Oral photo screening" },
];

const SEO_DESCRIPTION =
  "AI-powered veterinary eye health checker for dogs, cats, horses, rabbits, guinea pigs, ferrets, birds, and exotic animals. Detect conjunctivitis, cataracts, glaucoma, corneal ulcers, uveitis, KCS, cherry eye, and retinal diseases. Upload eye photos for instant AI analysis. 94-95% accuracy.";

const SEO_KEYWORDS =
  "AI eye health checker, veterinary ophthalmology AI, dog eye problems, dog eye infection, cat conjunctivitis, cat eye discharge, horse eye disease, horse moon blindness, rabbit eye infection, cataract detection dog, glaucoma in cats, corneal ulcer in dogs, cherry eye in dogs, keratoconjunctivitis sicca, dry eye, KCS, aivetdoctor";

const EyeHealthChecker = () => {
  const navigate = useNavigate();
  const [animalType, setAnimalType] = useState("Dog");
  const [animalOther, setAnimalOther] = useState("");
  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [breed, setBreed] = useState("");
  const [eyeSide, setEyeSide] = useState("Both");
  const [eyeSigns, setEyeSigns] = useState("Redness");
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
    setEyeSide("Both");
    setEyeSigns("Redness");
    setFindings("");
    clearImage();
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!patientName.trim() || !age.trim() || !breed.trim()) return;
    if (!requireAuth(navigate)) return;

    setLoading(true);
    setResult(null);

    const effectiveType = animalType === "Other" && animalOther.trim() ? animalOther.trim() : animalType;
    const eyeText = findings.trim() || "No specific observations provided.";

    const prompt = `You are a board-certified veterinary ophthalmologist AI specialist with 94-95% accuracy. Analyze the following eye health information and uploaded images (if any).

PATIENT:
- Animal: ${effectiveType}
- Name: ${patientName.trim()}
- Age: ${age.trim()}
- Breed: ${breed.trim()}

EYE EXAM:
- Eye(s) Examined: ${eyeSide}
- Clinical Signs: ${eyeSigns}

OBSERVATIONS:
${eyeText}

${selectedFile ? "IMAGES: 1 eye photo uploaded. Analyze the sclera, cornea, lens, pupil, iris, and surrounding tissues carefully." : "No images uploaded. Analysis will be based on observations only."}

IMPORTANT SPECIES-SPECIFIC CONTEXT:
- Dogs: Common issues include cataracts, glaucoma, cherry eye, KCS (dry eye), corneal ulcers, and entropion.
- Cats: Common issues include herpesvirus conjunctivitis, eosinophilic keratitis, uveitis, and glaucoma.
- Horses: Common issues include recurrent uveitis (moon blindness), corneal ulcers, and squamous cell carcinoma.
- Rabbits: Common issues include dental-related epiphora (watery eyes), corneal ulcers, and cataracts.
- Exotics: Watch for species-specific ocular anatomy and conditions.

Provide a comprehensive veterinary ophthalmology assessment with these sections:

1. DETECTED EYE CONDITIONS: List possible ocular conditions based on observations and images. Include:
   - Conjunctivitis (pink eye)
   - Cataracts (lens opacities)
   - Glaucoma (elevated IOP signs)
   - Corneal ulcers (epithelial defects)
   - Keratoconjunctivitis Sicca (dry eye/KCS)
   - Uveitis (intraocular inflammation)
   - Cherry eye (nictitans prolapse)
   - Entropion/Ectropion
   - Retinal diseases
   - Neoplasia/masses
   With confidence levels (High/Medium/Low)

2. SEVERITY ASSESSMENT:
   - Overall ocular health score (1-10)
   - Severity level: MILD, MODERATE, or SEVERE
   - Vision risk assessment

3. URGENCY ASSESSMENT:
   - Classify as CRITICAL (immediate emergency - acute glaucoma, corneal perforation, sudden blindness, proptosis), URGENT (within 24-48h), MODERATE (within 1 week), or MILD (schedule elective exam)

4. RECOMMENDED ACTION PLAN:
   - Immediate actions to take at home
   - Medications to consider (topical/ systemic)
   - When to see a veterinary ophthalmologist
   - Expected diagnostic tests (Schirmer tear test, tonometry, fluorescein stain)

5. ADDITIONAL NOTES:
   - Breed-specific ocular risks
   - Prevention tips
   - Signs to watch for
   - Prognosis considerations

Format with clear section headers. Use bullet points. Be professional, thorough, and clinically oriented.`;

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
        title="AI Vet Doctor · Animal Eye Health Checker · Dog · Cat · Horse · Rabbit · Exotic | aivetdoctor.com"
        description={SEO_DESCRIPTION}
        keywords={SEO_KEYWORDS}
        path="/tools/eye-health-checker"
      />
      <ToolLayout
        icon="fa-eye"
        title="Animal Eye Health Checker"
        subtitle="AI screening for conjunctivitis, cataracts, glaucoma, corneal ulcers, cherry eye, KCS, and more"
        richContent={<ToolContent toolName="Eye Health Checker" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">When To Use Eye Health Checker</h2>
            <p className="text-gray-700 mb-3">
              Use this tool for redness, discharge, cloudiness, squinting, cherry eye, or suspected vision loss.
              A clear close-up photo of the eye improves the assessment.
            </p>
            <p className="text-gray-700">
              This checker is educational only and does not replace a veterinary ophthalmology exam, tonometry,
              or fluorescein staining. Sudden blindness, severe pain, or a bulging eye needs emergency care.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-eye mr-2 text-indigo-600" /> Eye Health Assessment</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="eye-type">Animal Type</label>
              <select id="eye-type" className="w-full border border-gray-300 rounded-lg p-3" value={animalType} onChange={(e) => setAnimalType(e.target.value)}>
                {ANIMAL_TYPES.map((v) => <option key={v} value={v}>{v === "Bird" ? "Bird / Avian" : v === "Other" ? "Other Exotic" : v}</option>)}
              </select>
              {animalType === "Other" && (
                <input className="w-full border border-gray-300 rounded-lg p-3 mt-2" placeholder="Please specify the animal" value={animalOther} onChange={(e) => setAnimalOther(e.target.value)} />
              )}
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="eye-name">Patient Name</label>
              <input id="eye-name" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Max, Daisy, Bella" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="eye-age">Age</label>
              <input id="eye-age" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. 5 years, 6 months" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="eye-breed">Breed / Species</label>
              <input id="eye-breed" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Labrador, Persian, Bulldog, Pug" value={breed} onChange={(e) => setBreed(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="eye-side">Eye Examined</label>
              <select id="eye-side" className="w-full border border-gray-300 rounded-lg p-3" value={eyeSide} onChange={(e) => setEyeSide(e.target.value)}>
                {EYE_SIDES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="eye-signs">Clinical Signs</label>
              <select id="eye-signs" className="w-full border border-gray-300 rounded-lg p-3" value={eyeSigns} onChange={(e) => setEyeSigns(e.target.value)}>
                {CLINICAL_SIGNS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="block font-medium text-gray-700 mb-2" htmlFor="eye-findings">Clinical Observations (optional)</label>
            <textarea
              id="eye-findings"
              rows="3"
              className="w-full border border-gray-300 rounded-lg p-3"
              placeholder="OPTIONAL: Describe eye color, discharge type, pupil size, redness, swelling, cloudiness, squinting, behavior changes..."
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
            />
          </div>

          <div className="mt-5">
            <ImageDropzone
              id="eye-health-upload"
              image={previewUrl}
              icon="fa-camera"
              onFile={handleFile}
              onClear={clearImage}
              hint="JPG, PNG, or WEBP — clear front and close-up eye photos"
              guard={() => requireCreditsForUpload(navigate)}
            />
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              className={`flex-1 py-4 rounded-xl font-bold text-white ${loading || !patientName.trim() || !age.trim() || !breed.trim() ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
              onClick={handleAnalyze}
              disabled={loading || !patientName.trim() || !age.trim() || !breed.trim()}
            >
              {loading ? <><i className="fas fa-spinner fa-spin mr-2" /> Analyzing...</> : <><i className="fas fa-wand-magic-sparkles mr-2" /> Analyze Eye Health</>}
            </button>
            <button type="button" className="px-5 py-4 rounded-xl font-bold border border-gray-300 text-gray-700" onClick={clearAll} disabled={loading}>
              <i className="fas fa-undo-alt mr-2" /> Clear
            </button>
          </div>
        </div>

        <ResponseCard
          result={result}
          image={previewUrl}
          placeholderIcon="fa-eye"
          placeholderTitle="Eye Report Will Appear Here"
          placeholderText="Enter patient details and clinical signs, optionally upload an eye photo, then analyze."
        />
      </ToolLayout>
    </>
  );
};

export default EyeHealthChecker;
