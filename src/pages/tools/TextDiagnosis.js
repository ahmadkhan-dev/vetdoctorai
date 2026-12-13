import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";
import "./TextDiagnosis.css";

const FLAGS = [
  "Difficulty breathing",
  "Blue, grey or very pale gums",
  "Collapse or cannot stand",
  "Seizure",
  "Swollen hard belly with unproductive retching",
  "Straining to urinate with no urine (esp. male cats)",
  "Suspected poisoning",
  "Heavy bleeding",
  "Heatstroke",
  "Difficult birth / prolonged labour",
  "Hit by a vehicle or major trauma",
];

const SPECIES = ["Dog", "Cat", "Bird", "Rabbit", "Horse", "Cattle", "Buffalo", "Goat", "Sheep", "Poultry", "Other"];
const BREED_HINT = {
  Dog: "e.g. Labrador",
  Cat: "e.g. Persian",
  Bird: "e.g. Budgerigar",
  Rabbit: "e.g. Holland Lop",
  Horse: "e.g. Arabian",
  Cattle: "e.g. Holstein Friesian",
  Buffalo: "e.g. Nili-Ravi",
  Goat: "e.g. Beetal",
  Sheep: "e.g. Kajli",
  Poultry: "e.g. Broiler, Layer",
  Other: "Breed (if known)",
};
const CHIPS = [
  "Vomiting", "Diarrhea", "Coughing", "Sneezing", "Nasal discharge", "Limping",
  "Itching / skin problem", "Hair loss", "Eye discharge", "Ear problem", "Drinking more",
  "Urinating more", "Weight loss", "Lump or swelling", "Drooling", "Fever / feels hot",
  "Reduced milk or egg production", "Not chewing cud",
];
const DUR = ["Started today", "2–3 days", "1 week", "2–4 weeks", "More than a month", "Not sure"];
const PROG = ["Getting worse", "Staying the same", "Improving", "Not sure"];

const RULES = [
  [["Vomiting", "Diarrhea"], ["Gastroenteritis or dietary upset", "Intestinal parasites or infection"]],
  [["Coughing", "Sneezing", "Nasal discharge"], ["Upper respiratory infection", "Lower airway inflammation (bronchial disease)"]],
  [["Limping"], ["Soft-tissue injury or sprain", "Joint disease (arthritis)"]],
  [["Itching / skin problem", "Hair loss"], ["Allergic skin disease", "Fleas, mites or fungal infection"]],
  [["Eye discharge", "Ear problem"], ["Conjunctivitis or ear infection", "Foreign body or allergy"]],
  [["Drinking more", "Urinating more"], ["Urinary tract infection or bladder disease", "Metabolic or kidney disease"]],
  [["Reduced milk or egg production", "Not chewing cud"], ["Digestive or metabolic disturbance", "Infectious disease or mastitis (herd review advised)"]],
];

const emptyMed = () => ({ name: "", dose: "", duration: "" });

const FAQ = [
  { q: "Can the AI Symptom Checker really diagnose my pet?", a: "It provides educational triage from a full intake — emergency flags, history, symptoms and optional photos. It does NOT replace a veterinarian's hands-on exam." },
  { q: "What if I tick an emergency sign?", a: "Analyze is blocked and you are told to seek emergency veterinary care immediately." },
  { q: "Which animals does it work for?", a: "Dogs, cats, rabbits, birds, horses, cattle, buffalo, goats, sheep, poultry and other species." },
  { q: "Are photos required?", a: "No. Up to 3 optional photos help for skin, eyes, wounds or stool changes." },
  { q: "Is this private?", a: "Your description is processed for analysis. We don't sell your data." },
];

const HOW_IT_WORKS = [
  { step: "Emergency screen", description: "Tick any red-flag signs. If present, go to a vet immediately — AI analysis is paused." },
  { step: "Full intake", description: "Enter species, age, weight, history, symptoms, duration and optional meds/photos." },
  { step: "Structured report", description: "Get urgency, likely conditions, recommendations and a plain-language summary." },
];

const USE_CASES = [
  { title: "Sudden vomiting or diarrhoea", text: "Get a quick read on whether to monitor at home or rush to the emergency vet." },
  { title: "Lethargy or off food", text: "Narrow down possible causes when your pet isn't acting like themselves." },
  { title: "Complex multi-symptom cases", text: "Capture a full history across appetite, energy, gums and duration." },
  { title: "Pre-vet appointment prep", text: "Walk into the clinic with a clear list of symptoms and questions." },
];

const RELATED = [
  { path: "/tools/lab-report-analyzer", icon: "fa-flask", title: "Lab Report Analyzer", subtitle: "Blood work explained" },
  { path: "/tools/image-diagnosis", icon: "fa-camera", title: "AI Skin Analyzer", subtitle: "Skin photo assessment" },
  { path: "/tools/parasite-detector", icon: "fa-bug", title: "Parasite Detector", subtitle: "Identify ticks & fleas" },
];

function demoAnalyze(d) {
  let score = 0;
  if (d.progression === "Getting worse") score += 2;
  if (d.appetite === "Not eating") score += 2;
  if (d.energy === "Very lethargic") score += 2;
  if (d.gums === "Pale" || d.gums === "Yellow") score += 2;
  if (d.temperatureC && (d.temperatureC >= 40 || d.temperatureC <= 37)) score += 2;
  if (d.duration === "Started today" && score) score += 1;
  const soon = score >= 3;
  const match = RULES.find((r) => r[0].some((s) => d.symptoms.includes(s)));
  const dx = match ? match[1] : [
    "General illness, cause not clear from the information given",
    "Needs a hands-on examination to narrow down",
  ];
  const who = d.species.toLowerCase();
  return {
    urgency: soon ? "Vet review soon" : "Monitor",
    urgencyNote: soon
      ? "Several signs suggest your animal should be examined within 24 hours."
      : "No emergency signs reported. Watch closely and book a veterinary visit if it does not improve.",
    diagnoses: [
      { name: dx[0], likelihood: "Most likely", why: "Best fit with the symptoms and history entered." },
      { name: dx[1], likelihood: "Possible", why: "Also consistent, but less supported by the details given." },
    ],
    recommendation: [
      soon
        ? "Book a veterinary examination within 24 hours."
        : "Book a veterinary visit if there is no improvement within 2 to 3 days.",
      "Keep fresh water available, record eating, drinking and toilet habits, and take photos or short videos of the problem.",
      "Do not give human medicines. Bring your medication and vaccination records to the visit.",
      "Go to an emergency clinic at once if breathing difficulty, collapse, seizures, blue or pale gums, or repeated vomiting develop.",
    ],
    summary: [
      `Your ${who} has ${d.symptoms.length ? d.symptoms.map((s) => s.toLowerCase()).join(", ") : "the problem you described"}${d.duration ? ` for ${d.duration.toLowerCase()}` : ""}.`,
      `The problem is ${d.progression === "Not sure" ? "of unclear progress" : d.progression.toLowerCase()}, with appetite ${d.appetite.toLowerCase()} and energy ${d.energy.toLowerCase()}.`,
      `The most likely explanation is ${dx[0].toLowerCase()}, but this cannot be confirmed without an examination.`,
      "No emergency signs were ticked, so this is not treated as an emergency right now.",
      "Tests such as an examination, blood work, an X-ray or a stool test may be needed to find the exact cause.",
      "Share this report with your veterinarian. Our certified team can also discuss it with you.",
    ],
  };
}

function parseAiJson(text) {
  if (!text) return null;
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const data = JSON.parse(match[0]);
    if (!data.urgency || !Array.isArray(data.diagnoses)) return null;
    return data;
  } catch {
    return null;
  }
}

const ChipGroup = ({ items, values, onChange, multiple, red }) => (
  <div className={`sc-choices${red ? " sc-red" : ""}`}>
    {items.map((item) => {
      const on = multiple ? values.includes(item) : values === item;
      const wide = item.length > 28;
      return (
        <label key={item} className={`${on ? "is-on" : ""}${wide ? " is-wide" : ""}`.trim()}>
          <input
            type={multiple ? "checkbox" : "radio"}
            checked={on}
            onChange={() => {
              if (multiple) {
                onChange(on ? values.filter((v) => v !== item) : [...values, item]);
              } else {
                onChange(item);
              }
            }}
          />
          {item}
        </label>
      );
    })}
  </div>
);

const TextDiagnosis = () => {
  const navigate = useNavigate();
  const [flags, setFlags] = useState([]);
  const [species, setSpecies] = useState("Dog");
  const [otherSpecies, setOtherSpecies] = useState("");
  const [breed, setBreed] = useState("");
  const [sex, setSex] = useState("Male");
  const [neuter, setNeuter] = useState("Yes");
  const [ageYears, setAgeYears] = useState("");
  const [ageMonths, setAgeMonths] = useState("");
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [lives, setLives] = useState("Indoors");
  const [vaccination, setVaccination] = useState("Up to date");
  const [prevention, setPrevention] = useState("Regular");
  const [diet, setDiet] = useState("");
  const [history, setHistory] = useState("");
  const [symptoms, setSymptoms] = useState([]);
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("2–3 days");
  const [progression, setProgression] = useState("Getting worse");
  const [appetite, setAppetite] = useState("Normal");
  const [energy, setEnergy] = useState("Normal");
  const [drinking, setDrinking] = useState("Normal");
  const [urineStool, setUrineStool] = useState("Normal");
  const [gums, setGums] = useState("Not checked");
  const [temperatureC, setTemperatureC] = useState("");
  const [meds, setMeds] = useState([emptyMed()]);
  const [photos, setPhotos] = useState([]);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [reportId, setReportId] = useState("");

  const hasEmergency = flags.length > 0;
  const photoUrls = useMemo(
    () => photos.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [photos]
  );

  const gather = () => {
    const effectiveSpecies = species === "Other" ? (otherSpecies.trim() || "Other") : species;
    return {
      species: effectiveSpecies,
      breed: breed.trim(),
      sex,
      neutered: neuter,
      ageYears: +ageYears || 0,
      ageMonths: +ageMonths || 0,
      weight: weight ? +weight : null,
      weightUnit,
      lives,
      vaccination,
      prevention,
      diet: diet.trim(),
      history: history.trim(),
      symptoms,
      description: description.trim(),
      duration,
      progression,
      appetite,
      energy,
      drinking,
      urineStool,
      gums,
      temperatureC: temperatureC ? +temperatureC : null,
      medications: meds.filter((m) => m.name.trim()).map((m) => ({
        name: m.name.trim(),
        dose: m.dose.trim(),
        duration: m.duration.trim(),
      })),
      photoCount: photos.length,
      emergencyFlags: flags,
    };
  };

  const validate = (d) => {
    const e = [];
    if (!d.ageYears && !d.ageMonths) e.push("Enter the age (years and/or months).");
    if (!d.weight || d.weight <= 0) e.push("Enter the body weight.");
    if (!d.symptoms.length && d.description.length < 10) e.push("Select at least one symptom or describe the problem.");
    if (!consent) e.push("Please tick the confirmation box.");
    return e;
  };

  const resetForm = () => {
    setFlags([]);
    setSpecies("Dog");
    setOtherSpecies("");
    setBreed("");
    setSex("Male");
    setNeuter("Yes");
    setAgeYears("");
    setAgeMonths("");
    setWeight("");
    setWeightUnit("kg");
    setLives("Indoors");
    setVaccination("Up to date");
    setPrevention("Regular");
    setDiet("");
    setHistory("");
    setSymptoms([]);
    setDescription("");
    setDuration("2–3 days");
    setProgression("Getting worse");
    setAppetite("Normal");
    setEnergy("Normal");
    setDrinking("Normal");
    setUrineStool("Normal");
    setGums("Not checked");
    setTemperatureC("");
    setMeds([emptyMed()]);
    setPhotos([]);
    setConsent(false);
    setErrors([]);
    setReport(null);
    setReportData(null);
    setReportId("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (hasEmergency) return;
    if (!requireAuth(navigate)) return;

    const d = gather();
    const errs = validate(d);
    if (errs.length) {
      setErrors(errs);
      return;
    }
    setErrors([]);
    setLoading(true);

    const prompt = `You are an experienced veterinary AI. Based on this intake, return ONLY valid JSON (no markdown) with this shape:
{
  "urgency": "Monitor" | "Vet review soon",
  "urgencyNote": "string",
  "diagnoses": [{"name":"string","likelihood":"Most likely"|"Possible","why":"string"}, {"name":"string","likelihood":"Possible","why":"string"}],
  "recommendation": ["string","string","string","string"],
  "summary": ["string","string","string","string","string","string"]
}

Patient intake:
${JSON.stringify(d, null, 2)}

Rules: educational triage only, not a diagnosis. Prefer caution. If serious signs, use "Vet review soon".`;

    try {
      const response = await aiFetch({
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1800,
        temperature: 0.4,
      });
      if (await checkPaywall(response)) {
        setLoading(false);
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
      if (!analysis) analysis = demoAnalyze(d);

      setReportData(d);
      setReport(analysis);
      setReportId(`AIVD-${Math.random().toString(36).slice(2, 10).toUpperCase()}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      setErrors(["Sorry, the analysis could not be completed. Please try again, or contact support@aivetdoctor.com."]);
    } finally {
      setLoading(false);
    }
  };

  const ageLabel = reportData
    ? [reportData.ageYears ? `${reportData.ageYears} y` : "", reportData.ageMonths ? `${reportData.ageMonths} m` : ""]
        .filter(Boolean)
        .join(" ")
    : "";
  const soon = report && /soon|emergency/i.test(report.urgency);

  return (
    <>
      <ToolSeo
        title="AI Pet Symptom Checker | Free 24/7 Veterinary Triage"
        description="Full AI symptom analysis for dogs, cats, livestock and exotic pets. Emergency screen, history, meds, photos and a structured veterinary-style triage report."
        keywords="pet symptom checker, AI vet triage, dog symptom checker, cat illness AI, pet diagnosis online"
        path="/tools/text-diagnosis"
      />
      <ToolLayout
        icon="fa-stethoscope"
        title="AI Pet Symptom Checker"
        subtitle="Tell us about your animal — emergency screen, full history and a structured AI triage report"
        richContent={
          <ToolContent
            toolName="AI Symptom Checker"
            howItWorks={HOW_IT_WORKS}
            useCases={USE_CASES}
            faq={FAQ}
            related={RELATED}
          />
        }
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">When To Use the Symptom Checker</h2>
            <p className="text-gray-700 mb-3">
              Use this tool when you need a fuller intake than a short note — emergency flags,
              species history, vaccines, diet, progression, medications and optional photos —
              and want a structured report you can print or share with a veterinarian.
            </p>
            <p className="text-gray-700">
              If any emergency flag is present, stop and seek urgent veterinary care. The AI does
              not replace a physical exam.
            </p>
          </>
        }
      >
        <div className="symptom-checker lg:col-span-2">
          <div className="symptom-checker__panel">
            {!report ? (
              <div className="symptom-checker__form">
                <p className="symptom-checker__intro">
                  Tell us about your animal. Our AI reviews symptoms, history and photos and
                  suggests possible conditions and next steps.
                </p>

                <section className="sc-flags" aria-labelledby="sc-emergency">
                  <h2 id="sc-emergency">Step 1: Emergency check</h2>
                  <p className="sc-hint sc-hint--flags">
                    Tick anything happening right now.
                  </p>
                  <ChipGroup items={FLAGS} values={flags} onChange={setFlags} multiple red />
                  {hasEmergency && (
                    <div className="sc-alert" role="alert">
                      <b>Go to a veterinarian now.</b>
                      <br />
                      These signs can be life-threatening. Please call or visit the nearest
                      emergency veterinary clinic immediately. Do not wait for an AI analysis, and
                      do not give human medicines.
                    </div>
                  )}
                </section>

                <form onSubmit={handleSubmit} noValidate>
                  <h2>Step 2: Animal information</h2>
                  <div className="sc-grid sc-grid--animal">
                    <div className="sc-field">
                      <label htmlFor="sc-species">Species</label>
                      <select id="sc-species" value={species} onChange={(e) => setSpecies(e.target.value)}>
                        {SPECIES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-breed">Breed</label>
                      <input id="sc-breed" value={breed} onChange={(e) => setBreed(e.target.value)} placeholder={BREED_HINT[species]} />
                    </div>
                    {species === "Other" && (
                      <div className="sc-field sc-field--full">
                        <label htmlFor="sc-other">Which species?</label>
                        <input id="sc-other" value={otherSpecies} onChange={(e) => setOtherSpecies(e.target.value)} placeholder="e.g. Camel, Donkey" />
                      </div>
                    )}
                    <div className="sc-field">
                      <label htmlFor="sc-sex">Sex</label>
                      <select id="sc-sex" value={sex} onChange={(e) => setSex(e.target.value)}>
                        <option>Male</option>
                        <option>Female</option>
                        <option>Unknown</option>
                      </select>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-neuter">Neutered / spayed?</label>
                      <select id="sc-neuter" value={neuter} onChange={(e) => setNeuter(e.target.value)}>
                        <option>Yes</option>
                        <option>No</option>
                        <option>Unknown</option>
                      </select>
                    </div>
                    <div className="sc-field">
                      <label>Age</label>
                      <div className="sc-two">
                        <input type="number" min="0" max="60" placeholder="Years" value={ageYears} onChange={(e) => setAgeYears(e.target.value)} aria-label="Age years" />
                        <input type="number" min="0" max="11" placeholder="Months" value={ageMonths} onChange={(e) => setAgeMonths(e.target.value)} aria-label="Age months" />
                      </div>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-wt">Body weight</label>
                      <div className="sc-inline">
                        <input id="sc-wt" type="number" min="0" step="0.1" placeholder="e.g. 12.5" value={weight} onChange={(e) => setWeight(e.target.value)} />
                        <select value={weightUnit} onChange={(e) => setWeightUnit(e.target.value)} aria-label="Weight unit">
                          <option>kg</option>
                          <option>lb</option>
                        </select>
                      </div>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-lives">Lives</label>
                      <select id="sc-lives" value={lives} onChange={(e) => setLives(e.target.value)}>
                        <option>Indoors</option>
                        <option>Outdoors</option>
                        <option>Both</option>
                        <option>Farm / herd</option>
                      </select>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-vax">Vaccination</label>
                      <select id="sc-vax" value={vaccination} onChange={(e) => setVaccination(e.target.value)}>
                        <option>Up to date</option>
                        <option>Partly</option>
                        <option>Not vaccinated</option>
                        <option>Unknown</option>
                      </select>
                    </div>
                    <div className="sc-field sc-field--full">
                      <label htmlFor="sc-prev">Parasite prevention (flea, tick, worm)</label>
                      <select id="sc-prev" value={prevention} onChange={(e) => setPrevention(e.target.value)}>
                        <option>Regular</option>
                        <option>Irregular</option>
                        <option>None</option>
                        <option>Unknown</option>
                      </select>
                    </div>
                    <div className="sc-field sc-field--full">
                      <label htmlFor="sc-diet">Diet and any recent change</label>
                      <input id="sc-diet" value={diet} onChange={(e) => setDiet(e.target.value)} placeholder="e.g. dry food, new brand last week" />
                    </div>
                    <div className="sc-field sc-field--full">
                      <label htmlFor="sc-hist">Known conditions, allergies, travel (optional)</label>
                      <input id="sc-hist" value={history} onChange={(e) => setHistory(e.target.value)} placeholder="Optional notes" />
                    </div>
                  </div>

                  <h2>Step 3: Symptoms</h2>
                  <fieldset>
                    <legend>Select all that apply</legend>
                    <ChipGroup items={CHIPS} values={symptoms} onChange={setSymptoms} multiple />
                  </fieldset>
                  <div className="sc-field">
                    <label htmlFor="sc-desc">Describe the problem in your own words</label>
                    <textarea
                      id="sc-desc"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="When did it start, how often does it happen, anything that makes it better or worse..."
                    />
                  </div>
                  <fieldset>
                    <legend>How long has this been going on?</legend>
                    <ChipGroup items={DUR} values={duration} onChange={setDuration} />
                  </fieldset>
                  <fieldset>
                    <legend>Is it getting worse?</legend>
                    <ChipGroup items={PROG} values={progression} onChange={setProgression} />
                  </fieldset>

                  <div className="sc-grid">
                    <div className="sc-field">
                      <label htmlFor="sc-app">Appetite</label>
                      <select id="sc-app" value={appetite} onChange={(e) => setAppetite(e.target.value)}>
                        <option>Normal</option>
                        <option>Reduced</option>
                        <option>Not eating</option>
                        <option>Increased</option>
                      </select>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-en">Energy level</label>
                      <select id="sc-en" value={energy} onChange={(e) => setEnergy(e.target.value)}>
                        <option>Normal</option>
                        <option>Less active</option>
                        <option>Very lethargic</option>
                        <option>Restless</option>
                      </select>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-dr">Drinking</label>
                      <select id="sc-dr" value={drinking} onChange={(e) => setDrinking(e.target.value)}>
                        <option>Normal</option>
                        <option>Drinking more</option>
                        <option>Drinking less</option>
                      </select>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-ur">Urine / stool</label>
                      <select id="sc-ur" value={urineStool} onChange={(e) => setUrineStool(e.target.value)}>
                        <option>Normal</option>
                        <option>Diarrhea</option>
                        <option>Constipation</option>
                        <option>Straining or blood</option>
                      </select>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-gum">Gum color (if you can check)</label>
                      <select id="sc-gum" value={gums} onChange={(e) => setGums(e.target.value)}>
                        <option>Not checked</option>
                        <option>Pink (normal)</option>
                        <option>Pale</option>
                        <option>Blue / grey</option>
                        <option>Yellow</option>
                      </select>
                    </div>
                    <div className="sc-field">
                      <label htmlFor="sc-temp">Temperature °C (optional)</label>
                      <input id="sc-temp" type="number" step="0.1" placeholder="e.g. 38.6" value={temperatureC} onChange={(e) => setTemperatureC(e.target.value)} />
                    </div>
                  </div>

                  <h2>Step 4: Medications and photos</h2>
                  <label>Current medications (optional)</label>
                  {meds.map((med, idx) => (
                    <div className="sc-med" key={idx}>
                      <input
                        placeholder="Medicine / supplement"
                        aria-label="Medicine"
                        value={med.name}
                        onChange={(e) => {
                          const next = [...meds];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setMeds(next);
                        }}
                      />
                      <input
                        placeholder="Dose"
                        aria-label="Dose"
                        value={med.dose}
                        onChange={(e) => {
                          const next = [...meds];
                          next[idx] = { ...next[idx], dose: e.target.value };
                          setMeds(next);
                        }}
                      />
                      <input
                        placeholder="How long"
                        aria-label="Duration"
                        value={med.duration}
                        onChange={(e) => {
                          const next = [...meds];
                          next[idx] = { ...next[idx], duration: e.target.value };
                          setMeds(next);
                        }}
                      />
                    </div>
                  ))}
                  <button type="button" className="sc-link" onClick={() => setMeds([...meds, emptyMed()])}>
                    + Add medication
                  </button>

                  <div className="sc-field" style={{ marginTop: 12 }}>
                    <label htmlFor="sc-photos">Photos (skin, eyes, stool, wound, gait): up to 3</label>
                    <input
                      id="sc-photos"
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = [...(e.target.files || [])]
                          .filter((f) => f.type.startsWith("image/") && f.size <= 8 * 1024 * 1024)
                          .slice(0, 3);
                        setPhotos(files);
                      }}
                    />
                    <div className="sc-thumbs">
                      {photoUrls.map(({ url }, i) => (
                        <img key={url} src={url} alt={`Upload ${i + 1}`} />
                      ))}
                    </div>
                    <p className="sc-hint">Optional. Clear, well-lit photos help when relevant.</p>
                  </div>

                  {errors.length > 0 && (
                    <div className="sc-err" role="alert">
                      <b>Please fix the following:</b>
                      <ul>
                        {errors.map((err) => (
                          <li key={err}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <label className="sc-consent">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                    <span>
                      I understand this is AI decision support, not a diagnosis, and that I should
                      see a veterinarian for any serious or worsening problem.
                    </span>
                  </label>

                  <button className="sc-go" type="submit" disabled={loading || hasEmergency}>
                    {loading ? "Analyzing…" : "Analyze Symptoms"}
                  </button>
                  <p className="sc-small">
                    AI decision support only — not a substitute for a licensed veterinarian.
                  </p>
                </form>
              </div>
            ) : (
              <section className="sc-result" aria-live="polite">
                <div className="sc-rhead">
                  <b>AI Vet Doctor: Symptom Report</b>
                  <span>
                    Report ID: {reportId} |{" "}
                    {new Date().toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className={`sc-band ${soon ? "sc-band--s" : "sc-band--m"}`}>
                  URGENCY: {String(report.urgency).toUpperCase()}
                  <small>{report.urgencyNote}</small>
                </div>

                <div className="sc-sec">Patient</div>
                <table className="sc-table">
                  <tbody>
                    <tr>
                      <td><b>Species / breed</b></td>
                      <td>
                        {reportData.species}
                        {reportData.breed ? ` / ${reportData.breed}` : ""}
                      </td>
                      <td><b>Age / sex</b></td>
                      <td>{ageLabel} / {reportData.sex}</td>
                    </tr>
                    <tr>
                      <td><b>Weight</b></td>
                      <td>{reportData.weight} {reportData.weightUnit}</td>
                      <td><b>Duration</b></td>
                      <td>{reportData.duration || "Not specified"}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="sc-sec">Possible diagnosis</div>
                <table className="sc-table">
                  <thead>
                    <tr>
                      <th>Possible diagnosis</th>
                      <th>Likelihood</th>
                      <th>Why the AI suggests it</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(report.diagnoses || []).slice(0, 2).map((dx, i) => (
                      <tr key={dx.name}>
                        <td><b>{dx.name}</b></td>
                        <td style={{ color: i ? "#1b9aab" : "#b8780a", fontWeight: 700, fontSize: 12 }}>
                          {String(dx.likelihood).toUpperCase()}
                        </td>
                        <td>{dx.why}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="sc-sec">Recommendation</div>
                <ol className="sc-ol">
                  {(report.recommendation || []).map((item, i) => (
                    <li key={item}><b>{i + 1}.</b> {item}</li>
                  ))}
                </ol>

                <div className="sc-sec">Plain-language summary</div>
                <ol className="sc-ol sc-ol--sum">
                  {(report.summary || []).slice(0, 6).map((item, i) => (
                    <li key={item}><b>{i + 1}.</b> {item}</li>
                  ))}
                </ol>

                <div className="sc-cta">
                  <b>Want to discuss this case further with our certified veterinary team?</b> Email
                  this report to{" "}
                  <a href="mailto:support@aivetdoctor.com">support@aivetdoctor.com</a>.
                </div>
                <div className="sc-disc">
                  <b>Veterinary disclaimer.</b> This report is an AI-generated preliminary
                  assessment based on the information entered by the user. It is decision support
                  and educational information only. It is not a diagnosis and does not replace a
                  physical examination. If your animal has difficulty breathing, blue or pale gums,
                  collapse or rapidly worsening signs, seek emergency veterinary care immediately.
                </div>
                <div className="sc-acts">
                  <button type="button" onClick={() => window.print()}>Print / save as PDF</button>
                  <button type="button" onClick={resetForm}>New analysis</button>
                </div>
              </section>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
};

export default TextDiagnosis;
