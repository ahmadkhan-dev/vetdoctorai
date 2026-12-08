import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard, ImageDropzone } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, formatResponseToHtml, aiFetch, requireCreditsForUpload } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const FAQ = [
  { q: "What does the AI Prescription Reader extract?", a: "It pulls out the medication name, dosage and unit (mg, mL, drops), frequency (how often per day), duration, route (oral, topical, injectable), and any special instructions like 'give with food' or 'shake well before use'." },
  { q: "Can it read handwritten prescriptions?", a: "Yes. The AI is trained on both printed and handwritten veterinary prescriptions. The clearer the photo, the more accurate the extraction. If your vet's handwriting is particularly hard to read, we recommend confirming with the clinic." },
  { q: "Is this a substitute for asking my vet?", a: "No. The reader is meant to help you understand what was prescribed when you forget what the vet said. Always follow the exact instructions provided by your veterinarian and never adjust dosing without asking." },
  { q: "Does it warn me about drug interactions?", a: "The tool flags common warnings printed on the prescription (e.g. 'do not give with NSAIDs', 'avoid in pregnancy'). For full interaction checking with other medications, talk to your vet or pharmacist." },
  { q: "Will it work with prescriptions in other languages?", a: "Yes — the AI understands prescriptions in English, Spanish, French, German, Italian and several other languages. Output is provided in English by default." },
  { q: "Is my prescription image stored?", a: "We process the image and discard it. Nothing identifying you, your pet, or your vet is shared or sold." },
];

const HOW_IT_WORKS = [
  { step: "Photograph the prescription clearly", description: "Lay the prescription flat in good light. Hold your phone directly above and ensure all text is in focus and legible." },
  { step: "Upload to the reader", description: "Drag the image in or click to browse. JPG and PNG up to 5 MB work best." },
  { step: "Get a structured medication card", description: "Within seconds you receive a clear breakdown of medication name, dose, frequency, duration, special instructions, and safety warnings." },
];

const USE_CASES = [
  { title: "You forgot what the vet said", text: "Quickly remind yourself of dosing instructions without calling the clinic." },
  { title: "Sharing care with family", text: "Send a clean digital version to a partner or pet sitter so they can dose correctly." },
  { title: "Multilingual translation", text: "If your vet's prescription is in a language you're not fluent in, the AI translates the instructions into plain English." },
  { title: "Building a medical record", text: "Save extracted text into your pet's health record for long-term tracking." },
];

const RELATED = [
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "AI Symptom Checker", subtitle: "Describe symptoms, get analysis" },
  { path: "/tools/pet-records", icon: "fa-heartbeat", title: "Health Records", subtitle: "Track vaccinations & medications" },
  { path: "/tools/parasite-detector", icon: "fa-bug", title: "Parasite Detector", subtitle: "Identify ticks & fleas" },
];

const PrescriptionAnalyzer = () => {
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!requireAuth(navigate)) return;
    if (!image) return;
    setLoading(true);
    setResult(null);

    const prompt = `You are a veterinary AI assistant analyzing a prescription image. Extract and present all medication details in a structured format.

Structure your response in HTML format:
<div>
  <h4 style="color:#e87119;margin-bottom:15px;">Prescription Analysis</h4>
  <div style="background:#f0fff4;padding:15px;border-radius:8px;border-left:4px solid #38b2ac;margin:15px 0;">
    <h5 style="color:#2f855a;margin:0 0 10px;">Medication Details</h5>
    <p><strong>Medication Name:</strong> [name]</p>
    <p><strong>Dosage:</strong> [dosage and unit]</p>
    <p><strong>Frequency:</strong> [how often]</p>
    <p><strong>Duration:</strong> [treatment duration]</p>
    <p><strong>Special Instructions:</strong> [instructions]</p>
  </div>
  <div style="margin-top:15px;padding:15px;background:#fffbeb;border-radius:8px;border-left:4px solid #f59e0b;">
    <h5 style="color:#92400e;">Important Warnings</h5>
    <p style="color:#92400e;">[warnings, precautions, contraindications]</p>
  </div>
  <div style="margin-top:20px;padding:15px;background:#fff5f5;border-radius:8px;border-left:4px solid #fc8181;">
    <p style="margin:0;color:#c53030;"><strong>Disclaimer:</strong> Always follow the exact instructions of your veterinarian.</p>
  </div>
</div>`;

    try {
      const response = await aiFetch({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: image } }] }],
        max_tokens: 2000,
        temperature: 0.5,
      });
      if (await checkPaywall(response)) { setLoading(false); return; }
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "Unable to analyze prescription.";
      // Gemini doesn't reliably follow the requested <div> HTML template —
      // the backend's system instruction pushes it toward long structured
      // markdown reports instead, so a strict regex match on <div> tags was
      // silently failing most of the time and dumping raw, unstyled
      // markdown (stray ** and # characters) as the "result". Fall back to
      // rendering it as formatted HTML in that case instead.
      const divMatch = reply.match(/<div[\s\S]*<\/div>/)?.[0];
      setResult(divMatch || `<div>${formatResponseToHtml(reply)}</div>`);
    } catch (e) {
      console.error(e);
      setResult("<p style='color:#e53e3e;'>Error analyzing prescription. Please try again.</p>");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Pet Prescription Reader | Decode Vet Prescriptions Free"
        description="Free AI prescription reader for pets. Snap a photo of your veterinary prescription and instantly get readable dosage, frequency and duration with safety warnings."
        keywords="pet prescription reader, vet prescription decoder, pet medication AI, dog medicine dosage, cat prescription analyzer"
        path="/tools/prescription-analyzer"
      />
      <ToolLayout
        icon="fa-file-medical"
        title="AI Pet Prescription Reader"
        subtitle="Turn handwritten or printed vet prescriptions into clear, structured instructions"
        richContent={<ToolContent toolName="Prescription Reader" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">Why Use the Prescription Reader?</h2>
            <p className="text-gray-700 mb-3">
              Veterinary handwriting can be hard to read, and dosing mistakes are one of the
              most common causes of pet medication errors at home. Our AI extracts the
              medication name, dose, frequency, duration and any special instructions —
              presented in a format any owner can follow.
            </p>
            <p className="text-gray-700">
              The tool also flags common safety warnings (e.g. give-with-food, do-not-mix,
              storage requirements) so you have everything in one place before the first dose.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-prescription mr-2 text-indigo-600"></i> Upload Prescription</h3>
          <ImageDropzone id="prescription-upload" image={image} icon="fa-file-medical" onFile={handleFile} onClear={() => { setImage(null); setResult(null); }} hint="Photograph the prescription clearly with good lighting" guard={() => requireCreditsForUpload(navigate)} />
          <button
            className={`w-full mt-6 py-4 rounded-xl font-bold text-white transition ${loading || !image ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
            onClick={handleAnalyze}
            disabled={loading || !image}
          >
            {loading ? <><i className="fas fa-spinner fa-spin mr-2"></i> Reading...</> : <><i className="fas fa-search mr-2"></i> Read Prescription</>}
          </button>
        </div>

        <ResponseCard
          result={result}
          placeholderIcon="fa-file-medical"
          placeholderTitle="Prescription Details Will Appear Here"
          placeholderText="Upload a photo of your prescription and we'll extract the dose, frequency, duration and warnings."
        />
      </ToolLayout>
    </>
  );
};

export default PrescriptionAnalyzer;
