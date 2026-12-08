import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import ToolSeo from "./_ToolSeo";
import ToolLayout from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, aiFetch, fileToBase64 } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";
import "./LabReportAnalyzer.css";

const PANEL = [
  ["PCV / Hematocrit", "%", 37, 55, 30, 45],
  ["WBC", "x10^9/L", 6, 17, 5.5, 19.5],
  ["Platelets", "x10^9/L", 200, 500, 300, 800],
  ["ALT", "U/L", 10, 100, 12, 130],
  ["ALP", "U/L", 23, 212, 14, 111],
  ["BUN", "mg/dL", 7, 27, 16, 36],
  ["Creatinine", "mg/dL", 0.5, 1.8, 0.8, 2.4],
  ["Glucose", "mg/dL", 74, 143, 74, 159],
  ["Total protein", "g/dL", 5.2, 8.2, 5.7, 8.9],
  ["Albumin", "g/dL", 2.3, 4, 2.3, 3.9],
  ["Calcium", "mg/dL", 7.9, 12, 7.8, 11.3],
  ["Potassium", "mmol/L", 3.5, 5.8, 3.5, 5.8],
];

const URGENT_FLAGS = [
  "Collapse, severe weakness or very lethargic",
  "Trouble breathing, or pale, blue or yellow gums",
  "Seizures or sudden confusion",
  "Repeated vomiting or not eating or drinking",
  "Straining to urinate or unable to pass urine",
  "Swollen, painful abdomen",
];

const ULBL = {
  emergency: "Emergency: contact a veterinarian or emergency clinic now",
  soon: "Book a veterinary visit within 24 to 48 hours",
  monitor: "Discuss these results with your vet at a routine visit",
};

const SECS = [
  ["Patterns your vet may consider", "patterns"],
  ["Next steps", "next_steps"],
  ["Tell your veterinarian", "tell_your_vet"],
  ["Tests to ask about", "tests_to_ask"],
  ["Seek urgent care if", "red_flags"],
];

const DISC =
  "Veterinary disclaimer: AI Lab Report Analyzer provides general educational information only. It is not a veterinary diagnosis, prescription or professional advice, and it does not create a veterinarian-client-patient relationship. Lab values must be interpreted together with a physical examination, history and other tests. Do not start, stop or change any medication, supplement or diet because of this result. If your animal is unwell, in pain or getting worse, contact a licensed veterinarian or emergency clinic immediately.";

const MAX_FILES = 3;
const MAX_MB = 10;

const FAQ = [
  { q: "Can AI read my dog's or cat's blood test results?", a: "It can read an uploaded report or typed values, flag what is high or low and explain what such changes can mean. It cannot diagnose. Only a veterinarian who has examined your animal can interpret results with signs, history and other tests." },
  { q: "What does a high ALT or ALP mean in dogs?", a: "Raised liver enzymes can be linked to liver cell injury, bile flow problems, medicines such as steroids, hormonal disease and other causes. Ask your vet which follow-up tests are needed." },
  { q: "What do high BUN and creatinine mean in cats?", a: "They can point to reduced kidney function, but dehydration, diet and other illness can also raise them. Urine concentration and tests such as SDMA help your vet decide." },
  { q: "Is the result a diagnosis?", a: "No. It is general educational information. If your animal is unwell or results look abnormal, contact a licensed veterinarian." },
];

const HOW_IT_WORKS = [
  { step: "Upload or type values", description: "Add a photo/PDF of the report and/or enter CBC and chemistry numbers for dogs and cats." },
  { step: "Add animal context", description: "Species, age, fasting status, signs and medicines help the AI interpret the panel." },
  { step: "Get a plain-language report", description: "See what is high or low, what it can mean, next steps and questions for your vet — then download a PDF." },
];

const USE_CASES = [
  { title: "Senior blood work", text: "Understand annual chemistry and CBC panels before the follow-up visit." },
  { title: "Kidney or liver concerns", text: "Flag BUN, creatinine, ALT and ALP changes to discuss with your vet." },
  { title: "Pre-surgery labs", text: "Review typed or uploaded values and prepare questions for the surgeon." },
];

const RELATED = [
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "AI Symptom Checker", subtitle: "Quick triage" },
  { path: "/tools/image-diagnosis", icon: "fa-camera", title: "AI Skin Analyzer", subtitle: "Skin photo assessment" },
  { path: "/tools/prescription-analyzer", icon: "fa-file-medical", title: "Prescription Reader", subtitle: "Decode med labels" },
];

function rangeFor(panelRow, species) {
  if (species === "Dog") return [panelRow[2], panelRow[3]];
  if (species === "Cat") return [panelRow[4], panelRow[5]];
  return null;
}

function previewFromTyped(d) {
  const ab = d.values.filter((v) => v.flag !== "Normal");
  const e = d.urgent_signs.length > 0;
  return {
    preview: true,
    urgency: e ? "emergency" : ab.length ? "soon" : "monitor",
    urgency_reason: e ? "You reported urgent signs." : "Based only on the values you typed.",
    summary: d.values.length
      ? ab.length
        ? `${ab.length} of ${d.values.length} typed values are outside the typical range.`
        : "All typed values are within the typical range shown."
      : "No typed values to compare. Upload analysis needs the AI service.",
    abnormal_values: ab.map((v) => ({
      test: v.test,
      value: v.value,
      range: v.range,
      flag: v.flag,
      meaning: `${v.flag === "High" ? "Above" : "Below"} the typical range. Interpret with your vet and your lab's own range.`,
    })),
    patterns: [],
    next_steps: [
      "Share the full report with your veterinarian, who can interpret it with an examination.",
      "Bring a list of signs, diet, medicines and supplements.",
    ],
    tell_your_vet: [
      "When the sample was taken and whether the animal had fasted",
      "Any change in drinking, urinating, appetite, weight or energy",
    ],
    tests_to_ask: ["Repeat or follow-up tests, as your vet advises"],
    red_flags: ["Collapse, trouble breathing, pale or yellow gums, seizures, repeated vomiting, or inability to urinate"],
  };
}

function parseAiJson(text) {
  if (!text) return null;
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const data = JSON.parse(match[0]);
    if (!data.urgency) return null;
    return data;
  } catch {
    return null;
  }
}

const LabReportAnalyzer = () => {
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [drag, setDrag] = useState(false);
  const [species, setSpecies] = useState("Dog");
  const [reportType, setReportType] = useState("Not sure");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [sex, setSex] = useState("Not specified");
  const [fasted, setFasted] = useState("Not sure");
  const [history, setHistory] = useState("");
  const [meds, setMeds] = useState("");
  const [urgent, setUrgent] = useState([]);
  const [typed, setTyped] = useState({});
  const [ack, setAck] = useState(false);
  const [errors, setErrors] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const showTyped = species === "Dog" || species === "Cat";

  const typedValues = useMemo(() => {
    if (!showTyped) return [];
    const out = [];
    PANEL.forEach((p, i) => {
      const raw = typed[i];
      if (raw === undefined || raw === "") return;
      const r = rangeFor(p, species);
      const x = +raw;
      out.push({
        test: p[0],
        value: `${x} ${p[1]}`,
        range: `${r[0]} - ${r[1]}`,
        flag: x < r[0] ? "Low" : x > r[1] ? "High" : "Normal",
      });
    });
    return out;
  }, [typed, species, showTyped]);

  const addFiles = (list) => {
    const msgs = [];
    const next = [...files];
    for (const f of list) {
      if (next.length >= MAX_FILES) {
        msgs.push(`Maximum ${MAX_FILES} files.`);
        break;
      }
      if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type)) {
        msgs.push(`${f.name}: use JPG, PNG, WEBP or PDF.`);
        continue;
      }
      if (f.size > MAX_MB * 1048576) {
        msgs.push(`${f.name} is over ${MAX_MB} MB.`);
        continue;
      }
      next.push({
        file: f,
        url: f.type.startsWith("image/") ? URL.createObjectURL(f) : null,
      });
    }
    setFiles(next);
    if (msgs.length) setErrors(msgs);
  };

  const collect = () => ({
    tool: "AI Lab Report Analyzer",
    species,
    report_type: reportType,
    breed: breed.trim(),
    age: age.trim(),
    weight: weight.trim(),
    sex_neuter: sex,
    fasted,
    history: history.trim(),
    medications_prior: meds.trim(),
    urgent_signs: urgent,
    values: typedValues,
    files: files.map((c) => ({ name: c.file.name, type: c.file.type, size: c.file.size })),
  });

  const validate = () => {
    const e = [];
    if (!files.length && !typedValues.length) e.push("Upload your lab report or type in at least one value.");
    if (!ack) e.push("Confirm you understand this does not replace a veterinarian.");
    return e;
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    const er = validate();
    if (er.length) {
      setErrors(er);
      return;
    }
    if (!requireAuth(navigate)) return;

    setErrors([]);
    setLoading(true);
    setStatus("Reading your lab report. This can take up to a minute.");
    const d = collect();

    const prompt = `You are a veterinary clinical pathologist AI. Analyze this pet lab intake and return ONLY valid JSON (no markdown):
{
  "urgency": "emergency" | "soon" | "monitor",
  "urgency_reason": "string",
  "summary": "string",
  "abnormal_values": [{"test":"string","value":"string","range":"string","flag":"High|Low","meaning":"string"}],
  "patterns": ["string"],
  "next_steps": ["string"],
  "tell_your_vet": ["string"],
  "tests_to_ask": ["string"],
  "red_flags": ["string"]
}
Educational only — not a diagnosis. Prefer caution. Use lab's printed ranges when visible in images.
Intake:
${JSON.stringify(d, null, 2)}`;

    try {
      const content = [{ type: "text", text: prompt }];
      for (const item of files) {
        if (item.file.type.startsWith("image/")) {
          const url = await fileToBase64(item.file);
          content.push({ type: "image_url", image_url: { url } });
        }
      }

      const response = await aiFetch({
        messages: [{ role: "user", content }],
        max_tokens: 2000,
        temperature: 0.3,
      });
      if (await checkPaywall(response)) {
        setLoading(false);
        setStatus("");
        return;
      }
      if (response.status === 401) {
        navigate("/sign-up");
        return;
      }

      let analysis = null;
      if (response.ok) {
        const data = await response.json().catch(() => ({}));
        analysis = parseAiJson(data.choices?.[0]?.message?.content);
      }
      if (!analysis) analysis = previewFromTyped(d);
      if (d.urgent_signs.length) {
        analysis.urgency = "emergency";
        analysis.urgency_reason = analysis.urgency_reason || "You reported urgent signs.";
      }
      setResult(analysis);
      setStatus("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      setStatus(
        "We could not complete the analysis. Check your connection and try again. If your animal shows urgent signs, contact a veterinarian now."
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = () => {
    const er = validate();
    if (er.length && !result) {
      setErrors(er);
      return;
    }
    const d = collect();
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    const M = 40;
    let y = 90;
    const rid = `AIVD-${Math.floor(10000000 + Math.random() * 89999999)}`;
    const line = (t, size = 11, bold = false) => {
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(String(t || ""), W - 2 * M);
      lines.forEach((l) => {
        if (y > 760) {
          doc.addPage();
          y = 50;
        }
        doc.text(l, M, y);
        y += size + 4;
      });
      y += 6;
    };

    doc.setFillColor(28, 25, 23);
    doc.rect(0, 0, W, 64, "F");
    doc.setTextColor(255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("AI Vet Doctor — Lab Report Summary", M, 30);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Report ID ${rid}  |  ${new Date().toLocaleDateString()}`, M, 48);
    doc.setTextColor(40);
    y = 90;
    line("Animal", 13, true);
    line([d.species, d.breed, d.age, d.weight, d.sex_neuter, `Report: ${d.report_type}`, `Fasted: ${d.fasted}`].filter(Boolean).join("  |  "));
    if (d.history) {
      line("Signs and history", 13, true);
      line(d.history);
    }
    if (d.values.length) {
      line("Typed values", 13, true);
      d.values.forEach((v) => line(`${v.test}: ${v.value} (typical ${v.range}) — ${v.flag}`));
    }
    if (result) {
      line("AI analysis", 13, true);
      line(ULBL[result.urgency] || result.urgency, 11, true);
      if (result.urgency_reason) line(result.urgency_reason);
      if (result.summary) line(result.summary);
      (result.abnormal_values || []).forEach((v) =>
        line(`${v.test}: ${v.value} [${v.flag}] — ${v.meaning}`)
      );
      SECS.forEach(([title, key]) => {
        if (result[key]?.length) {
          line(title, 12, true);
          result[key].forEach((x) => line(`- ${x}`));
        }
      });
    } else {
      line("Not analyzed yet. Run Analyze Lab Report to include AI findings.");
    }
    line(DISC, 9);
    doc.save(`${rid}-lab-report-summary.pdf`);
  };

  const urgency = result && ["emergency", "soon", "monitor"].includes(result.urgency) ? result.urgency : "soon";

  return (
    <>
      <ToolSeo
        title="AI Lab Report Analyzer | Pet Blood Test, CBC & Chemistry Explained"
        description="Upload your dog's or cat's blood test, CBC, chemistry panel or urinalysis — or type values — to see what is high or low, what it can mean, and what to ask your vet."
        keywords="AI lab report analyzer, pet blood test results, dog blood work, cat CBC, veterinary chemistry panel, high ALT dogs, creatinine cats"
        path="/tools/lab-report-analyzer"
      />
      <ToolLayout
        icon="fa-flask"
        title="AI Lab Report Analyzer"
        subtitle="Blood test, CBC, chemistry and urinalysis results explained for dogs, cats and other pets"
        richContent={
          <ToolContent
            toolName="AI Lab Report Analyzer"
            howItWorks={HOW_IT_WORKS}
            useCases={USE_CASES}
            faq={FAQ}
            related={RELATED}
          />
        }
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">About the AI Lab Report Analyzer</h2>
            <p className="text-gray-700 mb-3">
              Upload a veterinary lab report or type common CBC and chemistry values for dogs and
              cats. The AI flags values outside typical ranges, explains what they can mean in
              plain language, and lists questions and follow-up tests to discuss with your
              veterinarian. Your lab&apos;s printed ranges always take priority.
            </p>
            <p className="text-gray-700">
              This is educational decision support only — not a diagnosis or treatment plan.
            </p>
          </>
        }
      >
        <div className="lab-analyzer lg:col-span-2">
          <div className="lab-analyzer__panel">
            <p className="lab-analyzer__brand">
              Blood test, CBC, chemistry panel and urinalysis results explained for dogs, cats and
              other pets
            </p>
            <div className="lab-analyzer__disc" role="note">
              <b>Veterinary disclaimer:</b> This tool gives general information only. It is not a
              veterinary diagnosis or treatment plan and does not replace an examination by a
              licensed veterinarian.
            </div>
            <div className="lab-analyzer__sos">
              <b>Emergency?</b> Collapse, trouble breathing, seizures, pale or blue gums, repeated
              vomiting, or being unable to urinate: contact a veterinarian or emergency clinic now
              instead of using this tool.
            </div>

            {!result ? (
              <form className="lab-analyzer__form" onSubmit={handleAnalyze} noValidate>
                <h2><span className="n">1</span>Add your lab report</h2>
                <p className="la-hint">Upload up to 3 files (photo, screenshot or PDF, 10 MB each), type in values below, or do both.</p>
                <label
                  className={`la-drop${drag ? " is-drag" : ""}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDrag(true);
                  }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDrag(false);
                    addFiles(e.dataTransfer.files);
                  }}
                >
                  <strong>Click or drag your lab report here</strong>
                  <span>JPG, PNG, WEBP or PDF · make sure the values and reference ranges are readable</span>
                  <input
                    className="la-sr"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    multiple
                    onChange={(e) => {
                      addFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
                <div className="la-files" aria-live="polite">
                  {files.map((c, i) => (
                    <div className="la-file" key={`${c.file.name}-${i}`}>
                      {c.url ? <img src={c.url} alt={`Lab report page ${i + 1}`} /> : <i>PDF</i>}
                      <span>
                        {c.file.name} · {(c.file.size / 1048576).toFixed(1)} MB
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove file ${i + 1}`}
                        onClick={() => setFiles(files.filter((_, idx) => idx !== i))}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <h2><span className="n">2</span>About the animal</h2>
                <div className="la-grid">
                  <div className="la-field">
                    <label htmlFor="la-species">Animal type <span className="la-req">*</span></label>
                    <select
                      id="la-species"
                      value={species}
                      onChange={(e) => {
                        setSpecies(e.target.value);
                        setTyped({});
                      }}
                    >
                      <option>Dog</option>
                      <option>Cat</option>
                      <option>Rabbit</option>
                      <option>Horse</option>
                      <option>Cow / buffalo</option>
                      <option>Goat / sheep</option>
                      <option>Bird</option>
                      <option>Other animal</option>
                    </select>
                  </div>
                  <div className="la-field">
                    <label htmlFor="la-rtype">Report type</label>
                    <select id="la-rtype" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                      <option>Not sure</option>
                      <option>CBC (blood count)</option>
                      <option>Chemistry panel</option>
                      <option>CBC + chemistry</option>
                      <option>Urinalysis</option>
                      <option>Thyroid / hormone test</option>
                      <option>Fecal / parasite test</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
                <div className="la-g3">
                  <div className="la-field">
                    <label htmlFor="la-breed">Breed</label>
                    <input id="la-breed" value={breed} onChange={(e) => setBreed(e.target.value)} placeholder="e.g. Labrador" />
                  </div>
                  <div className="la-field">
                    <label htmlFor="la-age">Age</label>
                    <input id="la-age" value={age} onChange={(e) => setAge(e.target.value)} placeholder="e.g. 8 years" />
                  </div>
                  <div className="la-field">
                    <label htmlFor="la-weight">Weight</label>
                    <input id="la-weight" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g. 24 kg" />
                  </div>
                </div>
                <div className="la-grid">
                  <div className="la-field">
                    <label htmlFor="la-sex">Sex / neuter status</label>
                    <select id="la-sex" value={sex} onChange={(e) => setSex(e.target.value)}>
                      <option>Not specified</option>
                      <option>Male</option>
                      <option>Male (neutered)</option>
                      <option>Female</option>
                      <option>Female (spayed)</option>
                    </select>
                  </div>
                  <div className="la-field">
                    <label htmlFor="la-fast">Fasted before the test?</label>
                    <select id="la-fast" value={fasted} onChange={(e) => setFasted(e.target.value)}>
                      <option>Not sure</option>
                      <option>Yes, 8+ hours</option>
                      <option>No</option>
                    </select>
                  </div>
                </div>

                <h2>
                  <span className="n">3</span>Type in values{" "}
                  <span className="la-hint" style={{ display: "inline" }}>(optional, dogs and cats)</span>
                </h2>
                <p className="la-hint">
                  {showTyped
                    ? "Conventional (US) units. Typical ranges are a guide only; use the range on your own report."
                    : "Typed values are available for dogs and cats. For other animals, upload the report."}
                </p>
                {showTyped && (
                  <div className="la-g4">
                    {PANEL.map((p, i) => {
                      const r = rangeFor(p, species);
                      return (
                        <div className="la-field" key={p[0]}>
                          <label htmlFor={`la-v${i}`}>
                            {p[0]} ({p[1]})
                          </label>
                          <input
                            id={`la-v${i}`}
                            type="number"
                            step="any"
                            inputMode="decimal"
                            value={typed[i] ?? ""}
                            onChange={(e) => setTyped({ ...typed, [i]: e.target.value })}
                          />
                          <small>
                            Typical {r[0]} to {r[1]}
                          </small>
                        </div>
                      );
                    })}
                  </div>
                )}

                <h2><span className="n">4</span>Signs and history</h2>
                <div className="la-field">
                  <label htmlFor="la-history">Why was the test done? What signs have you seen?</label>
                  <textarea
                    id="la-history"
                    maxLength={1500}
                    value={history}
                    onChange={(e) => setHistory(e.target.value)}
                    placeholder="e.g. drinking and urinating more for 3 weeks, weight loss, vomiting, pre-surgery check, annual senior screen"
                  />
                </div>
                <div className="la-field">
                  <label htmlFor="la-meds">Current medicines, diet or earlier diagnoses (optional)</label>
                  <input
                    id="la-meds"
                    value={meds}
                    onChange={(e) => setMeds(e.target.value)}
                    placeholder="e.g. kidney diet, thyroid tablets, steroids last month"
                  />
                </div>
                <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend>Is the animal showing any of these now?</legend>
                  <div className="la-flags">
                    {URGENT_FLAGS.map((flag) => (
                      <label className="la-check" key={flag}>
                        <input
                          type="checkbox"
                          checked={urgent.includes(flag)}
                          onChange={() =>
                            setUrgent(
                              urgent.includes(flag)
                                ? urgent.filter((f) => f !== flag)
                                : [...urgent, flag]
                            )
                          }
                        />
                        {flag}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {urgent.length > 0 && (
                  <div className="la-redalert" role="alert">
                    These can be signs of an emergency. Please contact a veterinarian or emergency
                    clinic now. Do not wait for the AI result.
                  </div>
                )}

                <label className="la-consent">
                  <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
                  <span>
                    I understand this AI lab analysis is informational, may be incomplete or
                    incorrect, and does not replace interpretation by a licensed veterinarian who
                    has examined my animal. <span className="la-req">*</span>
                  </span>
                </label>

                {errors.length > 0 && (
                  <div className="la-errors" role="alert">
                    <b>Please fix the following:</b>
                    <ul>
                      {errors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="la-actions">
                  <button className="la-go" type="submit" disabled={loading}>
                    {loading ? "Analyzing…" : "✦ Analyze Lab Report"}
                  </button>
                  <button className="la-pdf" type="button" onClick={downloadPdf}>
                    ⬇ Download PDF
                  </button>
                </div>
                <p className="la-note">
                  Download PDF saves a lab report summary. Uploaded images are sent to the AI only
                  when you press Analyze Lab Report.
                </p>
                {status && (
                  <div className="la-status" role="status" aria-live="polite">
                    {status}
                  </div>
                )}
              </form>
            ) : (
              <section className="la-result" aria-live="polite">
                <h2>Your lab report analysis</h2>
                {result.preview && (
                  <div className="la-status" style={{ display: "block" }}>
                    Preview only: the AI response could not be parsed fully, so this uses typed
                    values where available.
                  </div>
                )}
                <div className={`la-urg la-urg--${urgency}`}>
                  <b>{ULBL[urgency]}</b>
                  {result.urgency_reason && <div>{result.urgency_reason}</div>}
                </div>
                {result.summary && <p>{result.summary}</p>}

                {result.abnormal_values?.length > 0 && (
                  <div className="la-rs">
                    <h3>Values outside the typical range</h3>
                    <div className="la-tw">
                      <table>
                        <thead>
                          <tr>
                            <th>Test</th>
                            <th>Result</th>
                            <th>Reference</th>
                            <th>Flag</th>
                            <th>What it can mean</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.abnormal_values.map((v) => (
                            <tr key={`${v.test}-${v.value}`}>
                              <td>{v.test}</td>
                              <td>{v.value}</td>
                              <td>{v.range}</td>
                              <td className={/high/i.test(v.flag) ? "la-hi" : /low/i.test(v.flag) ? "la-lo" : ""}>
                                {v.flag}
                              </td>
                              <td>{v.meaning}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {SECS.map(([title, key]) =>
                  result[key]?.length ? (
                    <div className="la-rs" key={key}>
                      <h3>{title}</h3>
                      <ul>
                        {result[key].map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null
                )}

                <div className="la-rdisc">{DISC}</div>
                <div className="la-ract">
                  <button type="button" className="is-primary" onClick={downloadPdf}>
                    ⬇ Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResult(null);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    Start a new analysis
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
};

export default LabReportAnalyzer;
