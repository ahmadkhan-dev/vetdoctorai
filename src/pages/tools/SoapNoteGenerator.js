import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, formatResponseToHtml, aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const GEMINI_API_URL = "/api/ai/gemini";

const SPECIES = [
  "Dog", "Cat", "Horse", "Cattle", "Rabbit", "Bird", "Reptile", "Ferret", "Other",
];

const SEX_OPTIONS = ["Male", "Female", "Neutered / Spayed", "Unknown"];

const FAQ = [
  { q: "What is a veterinary SOAP note?", a: "SOAP stands for Subjective, Objective, Assessment, and Plan — the standard clinical documentation format used by veterinarians to record visits clearly and consistently." },
  { q: "Can I dictate or paste messy exam notes?", a: "Yes. Paste freeform findings, voice-to-text, or structured fields. The AI reorganizes them into a professional S/O/A/P note." },
  { q: "Does the AI invent diagnoses?", a: "It drafts differentials and a plan based on the clinical data you provide. Always review and edit before charting — this is an assistive draft, not a final medical record." },
  { q: "Can I download the SOAP note as a PDF?", a: "Yes. After generation, use the download button on the result card to save a PDF with the AI Vet Doctor header." },
  { q: "Does this replace my clinic EMR?", a: "No. Use it to draft clean SOAP language you can copy into your practice management system. The full HTML clinical dashboard was a prototype; this React tool focuses on fast SOAP generation." },
];

const HOW_IT_WORKS = [
  { step: "Enter patient basics", description: "Species, name, age, sex, and optional owner/weight details." },
  { step: "Add exam findings", description: "Chief complaint, vitals, physical exam, labs — or paste freeform clinical notes." },
  { step: "Generate the SOAP note", description: "Gemini drafts Subjective, Objective, Assessment, and Plan you can copy or PDF." },
];

const USE_CASES = [
  { title: "After a busy appointment", text: "Turn rough notes into a clean chart-ready SOAP draft in seconds." },
  { title: "Student / associate support", text: "Practice structuring differentials and treatment plans from exam data." },
  { title: "Referral summaries", text: "Produce a readable S/O/A/P summary to share with specialists." },
];

const RELATED = [
  { path: "/tools/prescription-analyzer", icon: "fa-file-medical", title: "Prescription Analyzer", subtitle: "Med label insights" },
  { path: "/tools/pet-records", icon: "fa-heartbeat", title: "Health Records", subtitle: "Track visit history" },
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "Symptom Checker", subtitle: "Triage support" },
];

const SEO_DESCRIPTION =
  "Turn veterinary exam findings into a professional SOAP note in seconds. Dictate or type clinical history, vitals, and exam notes — AI drafts Subjective, Objective, Assessment, and Plan.";

const SEO_KEYWORDS =
  "veterinary SOAP note generator, AI SOAP note, veterinary medical records, clinical documentation AI, vet EMR SOAP, animal hospital SOAP, veterinary AI tools, aivetdoctor";

const SoapNoteGenerator = () => {
  const navigate = useNavigate();
  const [patientName, setPatientName] = useState("");
  const [species, setSpecies] = useState("Dog");
  const [customSpecies, setCustomSpecies] = useState("");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("Male");
  const [weight, setWeight] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [presentIllness, setPresentIllness] = useState("");
  const [pastHistory, setPastHistory] = useState("");
  const [vitals, setVitals] = useState("");
  const [physicalExam, setPhysicalExam] = useState("");
  const [labsImaging, setLabsImaging] = useState("");
  const [workingDx, setWorkingDx] = useState("");
  const [treatmentNotes, setTreatmentNotes] = useState("");
  const [freeformNotes, setFreeformNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const effectiveSpecies = species === "Other" && customSpecies.trim() ? customSpecies.trim() : species;

  const hasClinicalContent = Boolean(
    chiefComplaint.trim() ||
    presentIllness.trim() ||
    pastHistory.trim() ||
    vitals.trim() ||
    physicalExam.trim() ||
    labsImaging.trim() ||
    workingDx.trim() ||
    treatmentNotes.trim() ||
    freeformNotes.trim()
  );

  const canGenerate = patientName.trim() && age.trim() && hasClinicalContent;

  const buildClinicalData = () => {
    const lines = [
      "━━━ PATIENT ━━━",
      `Animal Name: ${patientName.trim()}`,
      `Species: ${effectiveSpecies}`,
      `Breed: ${breed.trim() || "N/A"}`,
      `Age: ${age.trim()}`,
      `Sex: ${sex}`,
      `Weight: ${weight.trim() || "N/A"}`,
      `Owner: ${ownerName.trim() || "N/A"}`,
      "",
    ];
    if (chiefComplaint.trim() || presentIllness.trim() || pastHistory.trim()) {
      lines.push("━━━ CLINICAL HISTORY ━━━");
      if (chiefComplaint.trim()) lines.push(`Chief Complaint: ${chiefComplaint.trim()}`);
      if (presentIllness.trim()) lines.push(`History of Present Illness: ${presentIllness.trim()}`);
      if (pastHistory.trim()) lines.push(`Past Medical / Surgical History: ${pastHistory.trim()}`);
      lines.push("");
    }
    if (vitals.trim()) {
      lines.push("━━━ VITALS ━━━");
      lines.push(vitals.trim());
      lines.push("");
    }
    if (physicalExam.trim()) {
      lines.push("━━━ PHYSICAL EXAM ━━━");
      lines.push(physicalExam.trim());
      lines.push("");
    }
    if (labsImaging.trim()) {
      lines.push("━━━ LAB RESULTS & IMAGING ━━━");
      lines.push(labsImaging.trim());
      lines.push("");
    }
    if (workingDx.trim() || treatmentNotes.trim()) {
      lines.push("━━━ DIAGNOSIS & TREATMENT NOTES ━━━");
      if (workingDx.trim()) lines.push(`Working / Presumptive Diagnosis: ${workingDx.trim()}`);
      if (treatmentNotes.trim()) lines.push(`Treatment / Medications Notes: ${treatmentNotes.trim()}`);
      lines.push("");
    }
    if (freeformNotes.trim()) {
      lines.push("━━━ ADDITIONAL / FREEFORM CLINICAL NOTES ━━━");
      lines.push(freeformNotes.trim());
      lines.push("");
    }
    lines.push(`Generated input for AI Vet Doctor · ${new Date().toLocaleString()}`);
    return lines.join("\n");
  };

  const clearAll = () => {
    setPatientName("");
    setSpecies("Dog");
    setCustomSpecies("");
    setBreed("");
    setAge("");
    setSex("Male");
    setWeight("");
    setOwnerName("");
    setChiefComplaint("");
    setPresentIllness("");
    setPastHistory("");
    setVitals("");
    setPhysicalExam("");
    setLabsImaging("");
    setWorkingDx("");
    setTreatmentNotes("");
    setFreeformNotes("");
    setResult(null);
  };

  const handleGenerate = async () => {
    if (!canGenerate) return;
    if (!requireAuth(navigate)) return;

    setLoading(true);
    setResult(null);

    const clinicalData = buildClinicalData();
    const prompt = `You are a licensed veterinary doctor and expert veterinary medical record specialist. Convert the following comprehensive veterinary clinical history and examination record into a complete, professional, highly structured veterinary SOAP note (Subjective, Objective, Assessment, Plan).

Include:
- Subjective (S): Patient details, owner complaint, clinical history, onset & duration
- Objective (O): Vitals, physical examination by system, lab/imaging findings
- Assessment (A): Differential & confirmed diagnoses, severity, clinical evaluation
- Plan (P): Immediate treatment, medications (drug, dose, route, frequency), diagnostics, monitoring, follow-up, client education

Use clear section headers (SUBJECTIVE / OBJECTIVE / ASSESSMENT / PLAN) and bullet points. Be thorough but clinically concise. Do not invent facts that contradict the provided data; when information is missing, note it as not recorded. End with a brief reminder that this is an AI-assisted draft for clinician review.

Clinical Data:
${clinicalData}`;

    try {
      const response = await aiFetch({ prompt, images: [] }, GEMINI_API_URL);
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
      setResult(`<p style='color:#e53e3e;'>Error: ${e.message || "Generation failed. Please try again."}</p>`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="Veterinary SOAP Note Generator | AI Vet Doctor"
        description={SEO_DESCRIPTION}
        keywords={SEO_KEYWORDS}
        path="/tools/soap-note-generator"
      />
      <ToolLayout
        icon="fa-notes-medical"
        title="Veterinary SOAP Note Generator"
        subtitle="Turn exam findings into a professional S/O/A/P note — type structured fields or paste freeform clinical notes"
        richContent={<ToolContent toolName="SOAP Note Generator" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">When To Use SOAP Note Generator</h2>
            <p className="text-gray-700 mb-3">
              Use this tool after an appointment when you have rough notes, vitals, exam findings, or a pasted
              clinical summary and need a clean Subjective / Objective / Assessment / Plan draft.
            </p>
            <p className="text-gray-700">
              AI-generated SOAP notes are drafts for clinician review only. Verify every medication dose,
              diagnosis, and plan before placing them in the medical record.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl space-y-6">
          <div>
            <h3 className="text-xl font-bold mb-3"><i className="fas fa-paw mr-2 text-indigo-600" /> Patient</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-name">Patient Name</label>
                <input id="soap-name" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Bella" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-species">Species</label>
                <select id="soap-species" className="w-full border border-gray-300 rounded-lg p-3" value={species} onChange={(e) => setSpecies(e.target.value)}>
                  {SPECIES.map((v) => <option key={v} value={v}>{v === "Other" ? "Other / Custom" : v}</option>)}
                </select>
                {species === "Other" && (
                  <input className="w-full border border-gray-300 rounded-lg p-3 mt-2" placeholder="Specify species" value={customSpecies} onChange={(e) => setCustomSpecies(e.target.value)} />
                )}
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-breed">Breed</label>
                <input id="soap-breed" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Golden Retriever" value={breed} onChange={(e) => setBreed(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-age">Age</label>
                <input id="soap-age" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. 6 years" value={age} onChange={(e) => setAge(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-sex">Sex</label>
                <select id="soap-sex" className="w-full border border-gray-300 rounded-lg p-3" value={sex} onChange={(e) => setSex(e.target.value)}>
                  {SEX_OPTIONS.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-weight">Weight</label>
                <input id="soap-weight" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. 32.4 kg" value={weight} onChange={(e) => setWeight(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-owner">Owner Name</label>
                <input id="soap-owner" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Emma Larsson" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-3"><i className="fas fa-clipboard-list mr-2 text-indigo-600" /> Clinical Findings</h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-cc">Chief Complaint</label>
                <input id="soap-cc" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Vomiting for 2 days, lethargy" value={chiefComplaint} onChange={(e) => setChiefComplaint(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-hpi">History of Present Illness</label>
                <textarea id="soap-hpi" rows="3" className="w-full border border-gray-300 rounded-lg p-3" placeholder="Onset, duration, progression, appetite, thirst, urine/stool…" value={presentIllness} onChange={(e) => setPresentIllness(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-pmh">Past Medical / Surgical History</label>
                <textarea id="soap-pmh" rows="2" className="w-full border border-gray-300 rounded-lg p-3" placeholder="Prior illnesses, surgeries, chronic meds, vaccines…" value={pastHistory} onChange={(e) => setPastHistory(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-vitals">Vitals</label>
                <textarea id="soap-vitals" rows="2" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. T 39.2°C · HR 140 · RR 32 · CRT &lt;2s · MM pink" value={vitals} onChange={(e) => setVitals(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-pe">Physical Examination</label>
                <textarea id="soap-pe" rows="4" className="w-full border border-gray-300 rounded-lg p-3" placeholder="Systems exam findings (cardio, resp, abd, neuro, integument, MSK…)" value={physicalExam} onChange={(e) => setPhysicalExam(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-labs">Labs / Imaging</label>
                <textarea id="soap-labs" rows="2" className="w-full border border-gray-300 rounded-lg p-3" placeholder="CBC/Chem, UA, radiographs, ultrasound findings…" value={labsImaging} onChange={(e) => setLabsImaging(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-dx">Working Diagnosis <span className="text-gray-400 font-normal">(optional)</span></label>
                <input id="soap-dx" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g. Suspected gastroenteritis" value={workingDx} onChange={(e) => setWorkingDx(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-tx">Treatment / Medication Notes <span className="text-gray-400 font-normal">(optional)</span></label>
                <textarea id="soap-tx" rows="2" className="w-full border border-gray-300 rounded-lg p-3" placeholder="Fluids, drugs considered, procedures planned…" value={treatmentNotes} onChange={(e) => setTreatmentNotes(e.target.value)} />
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-2" htmlFor="soap-free">Or paste freeform / dictated notes</label>
                <textarea id="soap-free" rows="5" className="w-full border border-gray-300 rounded-lg p-3" placeholder="Paste messy notes, voice-to-text, or a full visit dump — the AI will reorganize into SOAP." value={freeformNotes} onChange={(e) => setFreeformNotes(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              className={`flex-1 py-4 rounded-xl font-bold text-white ${loading || !canGenerate ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
              onClick={handleGenerate}
              disabled={loading || !canGenerate}
            >
              {loading ? <><i className="fas fa-spinner fa-spin mr-2" /> Generating...</> : <><i className="fas fa-wand-magic-sparkles mr-2" /> Generate AI SOAP Note</>}
            </button>
            <button type="button" className="px-5 py-4 rounded-xl font-bold border border-gray-300 text-gray-700" onClick={clearAll} disabled={loading}>
              <i className="fas fa-undo-alt mr-2" /> Clear
            </button>
          </div>
        </div>

        <ResponseCard
          result={result}
          placeholderIcon="fa-notes-medical"
          placeholderTitle="SOAP Note Will Appear Here"
          placeholderText="Enter patient details and clinical findings (or paste freeform notes), then generate."
        />
      </ToolLayout>
    </>
  );
};

export default SoapNoteGenerator;
