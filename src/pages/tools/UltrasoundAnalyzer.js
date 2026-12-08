import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard, ImageDropzone } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, requireCreditsForUpload, fileToBase64, aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const GEMINI_API_URL = "/api/ai/gemini";

const SPECIES = [
  "Dog", "Cat", "Cattle", "Buffalo", "Horse", "Sheep", "Goat", "Pig",
  "Rabbit", "Bird / Poultry", "Camel", "custom_species",
];

const SEX_OPTIONS = [
  "Male", "Female", "Female (Pregnant / Suspected)",
  "Neutered Male", "Spayed Female", "Unknown",
];

const ULTRASOUND_TYPES = [
  "Abdominal Ultrasound", "Transabdominal Ultrasound", "Transrectal Ultrasound",
  "Transvaginal Ultrasound", "Cardiac / Echocardiography", "Thoracic / Lung Ultrasound",
  "Musculoskeletal / Tendon Ultrasound", "Ocular / Eye Ultrasound",
  "FAST Scan (Focused Assessment)", "Pregnancy Check Ultrasound", "Doppler Ultrasound",
  "B-Mode / 2D Greyscale", "M-Mode Ultrasound", "Contrast-Enhanced Ultrasound",
  "Point-of-Care Ultrasound (POCUS)", "Other / Not Sure",
];

const COMMON_REGIONS = [
  "Abdominal / General", "Liver", "Kidney / Urinary", "Bladder",
  "Reproductive Tract / Uterus", "Pregnancy Check", "Cardiac / Heart",
  "Thoracic / Lung", "Musculoskeletal / Tendon", "Thyroid / Neck", "Ocular / Eye",
];

const ADDITIONAL_ORGANS = [
  "Spleen", "Pancreas", "Gallbladder", "Stomach", "Small Intestine",
  "Large Intestine / Colon", "Prostate", "Ovary", "Testis", "Adrenal Gland",
  "Lymph Node", "Thyroid Gland", "Mammary Gland", "Joint / Synovium",
  "Bone Surface / Periosteum", "Skin / Subcutaneous", "Vascular / Vessel",
  "Fetal Assessment", "Placenta",
];

const FAQ = [
  { q: "What is an AI ultrasound analyzer for animals?", a: "A veterinary imaging tool that uses AI to examine an uploaded ultrasound scan of a dog, cat, cattle, horse or other animal and produce a structured analysis of echogenicity, tissue texture, fluid regions and image quality." },
  { q: "Can I enter a custom species?", a: "Yes. Choose Other / Custom Species in the species dropdown and type the exact species name (e.g. Ferret, Iguana, Parrot, Hedgehog, Tortoise). The AI adjusts its reference context accordingly." },
  { q: "Can the AI detect pregnancy in animals?", a: "The AI can highlight anechoic fluid regions that may correspond to a gestational sac or fetal fluid. Pregnancy must always be confirmed by a licensed veterinarian using real-time ultrasound." },
  { q: "Can I enter a custom organ?", a: "Yes. Choose Other / Custom Organ in the scan region dropdown and type the organ name — the AI adjusts its analysis context accordingly." },
  { q: "What types of ultrasound are supported?", a: "Abdominal, transabdominal, transrectal, transvaginal, cardiac, musculoskeletal, ocular, thoracic, FAST, pregnancy check, Doppler, M-mode, contrast-enhanced and B-mode." },
  { q: "Is the report downloadable as a PDF?", a: "Yes. Every report is downloadable as a PDF including the AI Vet Doctor branded header, all findings, recommendations and the full veterinary disclaimer." },
  { q: "Does this AI replace a veterinarian?", a: "No. This tool is for educational and triage purposes only. It does not provide a veterinary diagnosis and cannot replace examination by a licensed veterinarian or board-certified veterinary radiologist." },
];

const HOW_IT_WORKS = [
  { step: "Upload the ultrasound image", description: "A clear B-mode or other greyscale scan of the organ or region of interest." },
  { step: "Enter patient and scan details", description: "Species, age, sex, ultrasound type, and organ/region — custom species and organs supported." },
  { step: "Get a structured AI report", description: "Image quality, echogenicity, fluid regions, differentials, and next-step recommendations." },
];

const USE_CASES = [
  { title: "Abdominal workup", text: "Screen liver, kidney, spleen, or GI scans for fluid, masses, or texture changes." },
  { title: "Pregnancy check support", text: "Flag anechoic regions that may relate to gestational fluid before vet confirmation." },
  { title: "Cardiac / FAST triage", text: "Support echo or focused assessment reviews when a specialist read is pending." },
];

const RELATED = [
  { path: "/tools/xray-analyzer", icon: "fa-x-ray", title: "X-Ray Analyzer", subtitle: "Radiograph AI read" },
  { path: "/tools/ecg-interpreter", icon: "fa-heart-pulse", title: "ECG Interpreter", subtitle: "Rhythm strip analysis" },
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "Symptom Checker", subtitle: "Clinical triage" },
];

const SEO_DESCRIPTION =
  "Premium AI ultrasound analyzer for animals. Upload a dog, cat, cattle or horse ultrasound image and get an instant AI veterinary PDF report.";

const SEO_KEYWORDS =
  "AI ultrasound analyzer,veterinary ultrasound AI,animal ultrasound analysis,dog ultrasound AI,cat ultrasound analyzer,pet ultrasound online,veterinary imaging AI,livestock ultrasound,cattle pregnancy ultrasound,equine ultrasound AI,animal scan analysis,veterinary AI tool,AI vet doctor,ultrasound image analysis animals,veterinary radiology AI";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function levelLabel(level) {
  if (level === "al") return "Alert";
  if (level === "wr") return "Watch";
  return "OK";
}

function formatUltrasoundReport(parsed, patient, organLabel) {
  const findings = Array.isArray(parsed.findings) ? parsed.findings : [];
  const diags = Array.isArray(parsed.possibleDiagnosis) && parsed.possibleDiagnosis.length
    ? parsed.possibleDiagnosis
    : [{ name: "Insufficient basis for a differential list", likelihood: "Low", rationale: "The AI did not return specific differentials for this image; correlate with clinical findings." }];
  const recs = Array.isArray(parsed.recs) ? parsed.recs : [];

  const findingsHtml = findings.map((f) =>
    `<li><strong>${esc(f.title || "Finding")}</strong> <em>(${esc(levelLabel(f.level))} · ${Math.round(Number(f.conf) || 70)}%)</em><br/>${esc(f.text || "")}</li>`
  ).join("");

  const diagHtml = diags.map((d, i) =>
    `<li><strong>${i + 1}. ${esc(d.name || "Unspecified")}</strong> — ${esc(d.likelihood || "Low")} likelihood${d.rationale ? `<br/>${esc(d.rationale)}` : ""}</li>`
  ).join("");

  const recHtml = recs.map((r) => `<li>${esc(r)}</li>`).join("");

  return `
    <p><strong>Patient:</strong> ${esc(patient.name)} · ${esc(patient.species)}${patient.breed ? ` (${esc(patient.breed)})` : ""} · ${esc(String(patient.age))} ${esc(patient.ageUnit)} · ${esc(patient.sex)}${patient.weight ? ` · ${esc(String(patient.weight))} kg` : ""}</p>
    <p><strong>Scan:</strong> ${esc(patient.ultrasoundType)} of ${esc(organLabel)}</p>
    <p><strong>Image quality:</strong> ${esc(parsed.qualityLabel || "Good")} (${Number(parsed.qualityScore) || 70}/100) · <strong>Overall confidence:</strong> ${Number(parsed.confidence) || 70}%</p>
    <h3>AI Findings</h3>
    <ul>${findingsHtml || "<li>No findings returned.</li>"}</ul>
    <h3>Possible Diagnoses</h3>
    <ul>${diagHtml}</ul>
    <h3>Recommended Next Steps</h3>
    <ul>${recHtml || "<li>Correlate with clinical exam and veterinary imaging review.</li>"}</ul>
    <h3>AI Impression</h3>
    <p>${esc(parsed.impression || "—")}</p>
    <p><em>Educational AI analysis only — not a veterinary diagnosis. Confirm with a licensed veterinarian or veterinary radiologist.</em></p>
  `;
}

const UltrasoundAnalyzer = () => {
  const navigate = useNavigate();
  const [animalName, setAnimalName] = useState("");
  const [species, setSpecies] = useState("");
  const [customSpecies, setCustomSpecies] = useState("");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [ageUnit, setAgeUnit] = useState("years");
  const [sex, setSex] = useState("");
  const [weight, setWeight] = useState("");
  const [ultrasoundType, setUltrasoundType] = useState("");
  const [region, setRegion] = useState("");
  const [customOrgan, setCustomOrgan] = useState("");
  const [notes, setNotes] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const isCustomSpecies = species === "custom_species";
  const isCustomOrgan = region === "custom";

  const canAnalyze =
    !!selectedFile &&
    animalName.trim() &&
    species &&
    (!isCustomSpecies || customSpecies.trim()) &&
    age !== "" &&
    !Number.isNaN(Number(age)) &&
    Number(age) >= 0 &&
    sex &&
    ultrasoundType &&
    region &&
    (!isCustomOrgan || customOrgan.trim());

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
    setAnimalName("");
    setSpecies("");
    setCustomSpecies("");
    setBreed("");
    setAge("");
    setAgeUnit("years");
    setSex("");
    setWeight("");
    setUltrasoundType("");
    setRegion("");
    setCustomOrgan("");
    setNotes("");
    clearImage();
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!canAnalyze) return;
    if (!requireAuth(navigate)) return;

    setLoading(true);
    setResult(null);

    const effectiveSpecies = isCustomSpecies ? customSpecies.trim() : species;
    const organLabel = isCustomOrgan ? customOrgan.trim() : region;
    const patient = {
      name: animalName.trim(),
      species: effectiveSpecies,
      isCustomSpecies,
      breed: breed.trim(),
      age: Number(age),
      ageUnit,
      sex,
      weight: weight ? Number(weight) : null,
      ultrasoundType,
      notes: notes.trim(),
    };

    const prompt = `You are an expert veterinary radiologist AI. Carefully examine this ultrasound image.

PATIENT: ${patient.name}, species: ${patient.species}${patient.isCustomSpecies ? " (custom/exotic species)" : ""}, breed: ${patient.breed || "not specified"}, age: ${patient.age} ${patient.ageUnit}, sex: ${patient.sex}${patient.weight ? `, weight: ${patient.weight} kg` : ""}.
SCAN: ${patient.ultrasoundType} of the ${organLabel}.
${patient.notes ? `CLINICAL NOTES: ${patient.notes}` : ""}

Respond with ONLY valid JSON (no markdown fences, no commentary) in exactly this shape:
{"qualityScore":<0-100>,"qualityLabel":"<Excellent|Good|Fair|Limited>","confidence":<0-100>,"findings":[{"level":"<ok|wr|al>","title":"<short finding title>","text":"<1-2 sentence finding description>","conf":<0-100>}],"possibleDiagnosis":[{"name":"<differential diagnosis name>","likelihood":"<High|Moderate|Low>","rationale":"<1 sentence tying it to the specific findings above>"}],"recs":["<recommendation>"],"impression":"<2-4 sentence overall impression ending by noting this is an educational AI analysis, not a diagnosis>"}

Include 5-8 findings covering: image quality, echogenicity pattern (hypo/hyper/isoechoic), any anechoic (fluid) regions and their likely significance, any hyperechoic foci, tissue texture/homogeneity, organ-specific and species-specific considerations for this scan type.

For possibleDiagnosis: list 2-5 realistic differential diagnoses a veterinary radiologist would consider given these specific findings, this species, and this organ/scan type -- ordered most to least likely. If the image looks essentially normal, still include "No significant abnormality detected" as the top entry with likelihood "High" plus 1-2 lower-likelihood differentials worth ruling out. Never leave this list empty. Each rationale must reference the actual findings, not generic text.

Include 4-7 practical recommendations. Use "al" only for findings that appear genuinely concerning, "wr" for findings warranting attention/follow-up, "ok" for normal findings.`;

    try {
      const dataUrl = previewUrl || (await fileToBase64(selectedFile));
      const rawBase64 = String(dataUrl).includes(",") ? String(dataUrl).split(",")[1] : String(dataUrl);
      const body = {
        prompt,
        images: [{ data: rawBase64, mimeType: selectedFile.type || "image/jpeg" }],
      };

      const response = await aiFetch(body, GEMINI_API_URL);
      if (await checkPaywall(response)) return;
      if (response.status === 401) {
        navigate(`/sign-up?return_to=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `API error ${response.status}`);
      const text = String(data.text || "").replace(/```json\s*|```\s*/g, "").trim();
      if (!text) throw new Error("No response from AI.");
      const parsed = JSON.parse(text);
      if (!parsed.findings || !parsed.recs || !parsed.impression) throw new Error("Incomplete AI response.");
      setResult(formatUltrasoundReport(parsed, patient, organLabel));
    } catch (e) {
      console.error(e);
      setResult(`<p style='color:#e53e3e;'>Error: ${esc(e.message || "Analysis failed. Please try again.")}</p>`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Ultrasound Analyzer for Animals – Premium Vet AI | AI Vet Doctor"
        description={SEO_DESCRIPTION}
        keywords={SEO_KEYWORDS}
        path="/tools/ultrasound-analyzer"
      />
      <ToolLayout
        icon="fa-wave-square"
        title="AI Ultrasound Analyzer"
        subtitle="Upload an animal ultrasound image for AI analysis of echogenicity, fluid regions, tissue texture, and differentials"
        richContent={<ToolContent toolName="Ultrasound Analyzer" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">When To Use Ultrasound Analyzer</h2>
            <p className="text-gray-700 mb-3">
              Use this tool when you have a veterinary ultrasound image and want a structured educational read —
              image quality, echogenicity pattern, anechoic fluid regions, differentials, and recommended next steps.
            </p>
            <p className="text-gray-700">
              This analyzer is educational only and does not replace a licensed veterinarian or board-certified
              veterinary radiologist. Never make treatment or breeding decisions from this report alone.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-wave-square mr-2 text-indigo-600" /> Ultrasound Analysis</h3>

          <div className="mb-5">
            <ImageDropzone
              id="ultrasound-upload"
              image={previewUrl}
              icon="fa-wave-square"
              onFile={handleFile}
              onClear={clearImage}
              hint="JPG, PNG, or WEBP — clear ultrasound scan required"
              guard={() => requireCreditsForUpload(navigate)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="us-name">Animal Name</label>
              <input id="us-name" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Bella" maxLength={40} value={animalName} onChange={(e) => setAnimalName(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="us-species">Species</label>
              <select id="us-species" className="w-full border border-gray-300 rounded-lg p-3" value={species} onChange={(e) => setSpecies(e.target.value)}>
                <option value="">Select species</option>
                {SPECIES.map((v) => (
                  <option key={v} value={v}>{v === "custom_species" ? "Other / Custom Species…" : v}</option>
                ))}
              </select>
              {isCustomSpecies && (
                <input className="w-full border border-gray-300 rounded-lg p-3 mt-2" placeholder="e.g. Ferret, Iguana, Parrot…" maxLength={50} value={customSpecies} onChange={(e) => setCustomSpecies(e.target.value)} />
              )}
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="us-breed">Breed <span className="text-gray-400 font-normal">(optional)</span></label>
              <input id="us-breed" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Labrador Retriever" maxLength={40} value={breed} onChange={(e) => setBreed(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="us-age">Age</label>
              <div className="flex gap-2">
                <input id="us-age" type="number" min="0" max="60" step="0.1" className="flex-1 border border-gray-300 rounded-lg p-3" placeholder="3" value={age} onChange={(e) => setAge(e.target.value)} />
                <select className="w-28 border border-gray-300 rounded-lg p-3" value={ageUnit} onChange={(e) => setAgeUnit(e.target.value)}>
                  <option value="years">Years</option>
                  <option value="months">Months</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="us-sex">Sex</label>
              <select id="us-sex" className="w-full border border-gray-300 rounded-lg p-3" value={sex} onChange={(e) => setSex(e.target.value)}>
                <option value="">Select sex</option>
                {SEX_OPTIONS.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="us-wt">Weight <span className="text-gray-400 font-normal">(kg, optional)</span></label>
              <input id="us-wt" type="number" min="0" max="2000" step="0.1" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. 24" value={weight} onChange={(e) => setWeight(e.target.value)} />
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="us-type">Ultrasound Type</label>
              <select id="us-type" className="w-full border border-gray-300 rounded-lg p-3" value={ultrasoundType} onChange={(e) => setUltrasoundType(e.target.value)}>
                <option value="">Select ultrasound type</option>
                {ULTRASOUND_TYPES.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium text-gray-700 mb-2" htmlFor="us-region">Scan Region / Organ</label>
              <select id="us-region" className="w-full border border-gray-300 rounded-lg p-3" value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="">Select organ or region</option>
                <optgroup label="Common Regions">
                  {COMMON_REGIONS.map((v) => <option key={v} value={v}>{v}</option>)}
                </optgroup>
                <optgroup label="Additional Organs">
                  {ADDITIONAL_ORGANS.map((v) => <option key={v} value={v}>{v}</option>)}
                </optgroup>
                <option value="custom">Other / Custom Organ…</option>
              </select>
              {isCustomOrgan && (
                <input className="w-full border border-gray-300 rounded-lg p-3 mt-2" placeholder="e.g. Mesentery, Pericardium…" maxLength={80} value={customOrgan} onChange={(e) => setCustomOrgan(e.target.value)} />
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="block font-medium text-gray-700 mb-2" htmlFor="us-notes">Clinical Notes / Reason for Scan</label>
            <textarea
              id="us-notes"
              rows="3"
              maxLength={400}
              className="w-full border border-gray-300 rounded-lg p-3"
              placeholder="e.g. Vomiting for 3 days, suspected pregnancy, abdominal pain…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              className={`flex-1 py-4 rounded-xl font-bold text-white ${loading || !canAnalyze ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
              onClick={handleAnalyze}
              disabled={loading || !canAnalyze}
            >
              {loading ? <><i className="fas fa-spinner fa-spin mr-2" /> Analyzing...</> : <><i className="fas fa-wand-magic-sparkles mr-2" /> Analyze with AI</>}
            </button>
            <button type="button" className="px-5 py-4 rounded-xl font-bold border border-gray-300 text-gray-700" onClick={clearAll} disabled={loading}>
              <i className="fas fa-undo-alt mr-2" /> Reset
            </button>
          </div>
        </div>

        <ResponseCard
          result={result}
          image={previewUrl}
          placeholderIcon="fa-wave-square"
          placeholderTitle="Ultrasound Report Will Appear Here"
          placeholderText="Upload an ultrasound image, enter patient and scan details, then analyze."
        />
      </ToolLayout>
    </>
  );
};

export default UltrasoundAnalyzer;
