import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import ToolSeo from "./_ToolSeo";
import ToolLayout from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, aiFetch, fileToBase64, requireCreditsForUpload } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";
import "./XrayAnalyzer.css";

const MAX_XRAYS = 4;
const MAX_LABS = 2;
const MAX_MB = 10;

const SPECIES = [
  "Dog", "Cat", "Rabbit", "Guinea Pig", "Hamster", "Ferret", "Rat / Mouse",
  "Horse", "Donkey", "Mule", "Cattle", "Buffalo", "Goat", "Sheep", "Camel",
  "Llama", "Alpaca", "Pig", "Poultry", "Bird (pet)", "Raptor / Bird of prey",
  "Reptile", "Snake", "Lizard", "Turtle / Tortoise", "Fish", "Amphibian",
  "Tiger", "Lion", "Leopard", "Cheetah", "Elephant", "Bear", "Deer",
  "Antelope", "Primate", "Marine mammal", "Wildlife / Exotic", "Other",
];

const REGIONS = [
  "Thorax (chest)",
  "Abdomen",
  "Musculoskeletal / limbs",
  "Skull / dental",
  "Spine",
  "Pelvis / hips",
  "Whole body (small animal)",
  "Contrast study (barium, etc.)",
  "Other / multiple regions",
];

const VIEWS = [
  "Single view",
  "Lateral + ventrodorsal (VD)",
  "Lateral + dorsoventral (DV)",
  "Multiple orthogonal views",
  "Not sure",
];

const PRIOR = [
  "None",
  "Previous X-rays available",
  "Ultrasound done",
  "CT / MRI done",
  "Not sure",
];

const EMERGENCY = [
  "Suspected bloat (distended belly, unproductive retching)",
  "Difficulty breathing",
  "Collapse or cannot stand",
  "Suspected internal bleeding or trauma",
  "Suspected spinal or pelvic fracture with weakness",
  "Straining to urinate with no urine",
  "Suspected foreign body obstruction",
  "Seizure",
  "Blue, grey or very pale gums",
];

const SIGNS = [
  "Vomiting", "Diarrhea", "Coughing", "Sneezing", "Difficulty breathing",
  "Limping / lameness", "Swollen or painful limb", "Not eating", "Weight loss",
  "Lethargy", "Drinking more", "Urinating more", "Straining to urinate",
  "Blood in urine or stool", "Abdominal pain", "Distended belly",
  "Trauma / hit by car", "Wound or swelling", "Neurological signs",
  "Not chewing cud", "Reduced milk or egg production",
];

const DURATIONS = [
  "Started today", "2–3 days", "1 week", "2–4 weeks", "More than a month", "Not sure",
];

const TRENDS = ["Getting worse", "Staying the same", "Improving", "Not sure"];

const ULBL = {
  emergency: "Emergency: contact a veterinarian or emergency clinic now",
  soon: "See a veterinarian or radiologist within 24 to 48 hours",
  monitor: "Monitor and book a routine veterinary review",
};

const RSECS = [
  ["Radiographic findings", "findings"],
  ["Image quality notes", "image_quality"],
  ["Next steps", "next_steps"],
  ["Tell your veterinarian", "tell_your_vet"],
  ["Tests / views to ask about", "tests_to_ask"],
  ["Seek urgent care if", "red_flags"],
];

const DISC =
  "Veterinary disclaimer: AI X-Ray Analyzer provides general educational screening only. It is not a veterinary diagnosis, radiology report or professional advice, and it does not create a veterinarian-client-patient relationship. Radiographs require orthogonal views, clinical correlation and often additional imaging. Do not start, stop or change treatment based on this result. If your animal is in distress, contact a licensed veterinarian or emergency clinic immediately.";

const FAQ = [
  {
    q: "How does the AI X-ray analyzer for animals work?",
    a: "You choose the animal species and body region, upload one or more radiographs and enter clinical signs. The AI compares the images and history with common radiographic patterns and returns an urgency level, possible findings and next steps. It is a screening aid and does not replace a veterinary radiologist.",
  },
  {
    q: "Can AI diagnose fractures, foreign bodies and bloat on an X-ray?",
    a: "AI can screen for signs of fractures, dislocations, radiopaque foreign bodies, gastric dilatation-volvulus (bloat), intestinal obstruction, bladder stones, heart enlargement and lung patterns. Only a veterinarian can confirm a diagnosis and decide treatment.",
  },
  {
    q: "Which animals can I analyze with this X-ray tool?",
    a: "Dogs, cats, horses, donkeys, mules, cattle, buffalo, sheep, goats, pigs, camels, llamas, alpacas, rabbits, guinea pigs, ferrets, birds, poultry, reptiles, tigers, lions, leopards, elephants, bears, deer, antelope, wildlife and other animals with a radiograph.",
  },
  {
    q: "Which body regions can the AI screen?",
    a: "Thorax, abdomen, musculoskeletal, skull and dental, spine, pelvis and whole-body studies for small animals. Contrast studies can be noted in the history.",
  },
  {
    q: "Does an AI X-ray analysis replace a veterinary radiologist?",
    a: "No. Veterinary radiology requires proper image acquisition, orthogonal views and clinical correlation. A licensed veterinarian or veterinary radiologist must interpret the study and confirm any diagnosis.",
  },
  {
    q: "How should I upload a good veterinary X-ray?",
    a: "Upload high-resolution JPEG or PNG exports when possible. Include at least two orthogonal views (lateral plus ventrodorsal or dorsoventral). Avoid photographing a screen if you can export the image directly.",
  },
  {
    q: "When is a veterinary X-ray an emergency?",
    a: "Seek emergency care for suspected bloat (GDV), a hard swollen belly with unproductive retching, difficulty breathing, trauma with suspected fracture or internal bleeding, suspected foreign-body obstruction, or collapse. Do not wait for AI analysis.",
  },
  {
    q: "Can I upload lab reports with the X-ray?",
    a: "Yes. You can attach up to two lab reports (PDF or image) such as blood work or urinalysis. The AI considers them with the radiograph and clinical signs.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "Select animal species and body region",
    description: "Choose the animal and the region shown: thorax, abdomen, musculoskeletal, skull, spine or other.",
  },
  {
    step: "Upload radiographs",
    description: "Upload up to 4 X-ray images. Include orthogonal views (lateral and VD/DV) when possible.",
  },
  {
    step: "Enter clinical signs",
    description: "Tick emergency flags and clinical signs: coughing, vomiting, lameness, trauma, bloat, urinary problems and duration.",
  },
  {
    step: "Review AI screening result",
    description: "Receive an urgency level, possible radiographic findings and next steps. Always confirm with a veterinary radiologist.",
  },
];

const USE_CASES = [
  {
    title: "Suspected limb fracture",
    text: "After a fall or impact, get a fast read while you decide whether to drive to the emergency vet.",
  },
  {
    title: "Coughing or breathing issues",
    text: "Chest X-rays can reveal pneumonia, fluid or heart enlargement — the AI highlights patterns to discuss with your vet.",
  },
  {
    title: "Bloat / GDV worry",
    text: "Abdominal X-rays under acute distress: the AI helps you understand urgency before the radiologist reads it.",
  },
  {
    title: "Pre-surgery review",
    text: "Get a second-opinion-style read of pre-op imaging before signing consent forms.",
  },
  {
    title: "Post-treatment progress",
    text: "Compare healing X-rays over time to see if a fracture appears to be uniting.",
  },
  {
    title: "Exotic, avian & wildlife",
    text: "Avian bone density, reptile metabolic bone disease, rabbit dental disease and large-carnivore trauma are supported.",
  },
];

const RELATED = [
  { path: "/tools/parasite-detector", icon: "fa-bug", title: "Parasite Detector", subtitle: "Identify ticks & fleas" },
  { path: "/tools/prescription-analyzer", icon: "fa-file-medical", title: "Prescription Reader", subtitle: "Decode vet prescriptions" },
  { path: "/tools/ultrasound-analyzer", icon: "fa-wave-square", title: "Ultrasound Analyzer", subtitle: "Soft-tissue imaging AI" },
];

function toggleIn(list, item) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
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

function previewFromForm(d) {
  const e = d.emergency_flags.length > 0;
  const soon =
    /Difficulty breathing|Trauma|Distended belly|Straining to urinate|Neurological/i.test(
      d.clinical_signs.join(" ")
    ) || /Getting worse/.test(d.trend);
  return {
    preview: true,
    urgency: e ? "emergency" : soon ? "soon" : "monitor",
    urgency_reason: e
      ? "You reported emergency signs on the form."
      : "Based only on the answers in your form (images not fully analyzed).",
    summary:
      "Basic triage summary from your intake. Upload clear orthogonal radiographs and re-run analysis when possible for a fuller screening.",
    findings: [
      `Region: ${d.region}`,
      `Views: ${d.views}`,
      `Signs: ${d.clinical_signs.join(", ") || "none selected"}`,
      d.problem_description ? `Owner description: ${d.problem_description}` : null,
    ].filter(Boolean),
    image_quality: [
      d.xray_count
        ? `${d.xray_count} image(s) attached — quality not fully assessed in preview mode.`
        : "No X-ray images attached in this preview.",
    ],
    conditions: [
      {
        name: d.region,
        likelihood: "Context only",
        why: "This reflects the body region you selected, not an AI-ranked radiographic diagnosis.",
      },
    ],
    next_steps: [
      "Have a licensed veterinarian or veterinary radiologist review the original study.",
      "Provide orthogonal views if only a single projection was taken.",
    ],
    tell_your_vet: [
      `Species: ${d.species}`,
      `Duration: ${d.duration}`,
      `Trend: ${d.trend}`,
      d.history || "No additional history entered",
    ],
    tests_to_ask: [
      "Orthogonal radiographs if missing",
      "Blood work or ultrasound if clinically indicated",
    ],
    red_flags: EMERGENCY.slice(0, 5),
  };
}

const ChipMulti = ({ items, values, onChange }) => (
  <div className="xr-chips">
    {items.map((item) => {
      const on = values.includes(item);
      return (
        <label key={item} className={`xr-chip${on ? " is-on" : ""}`}>
          <input
            type="checkbox"
            checked={on}
            onChange={() => onChange(toggleIn(values, item))}
          />
          {item}
        </label>
      );
    })}
  </div>
);

const ChipSingle = ({ items, value, onChange, name }) => (
  <div className="xr-chips">
    {items.map((item) => {
      const on = value === item;
      return (
        <label key={item} className={`xr-chip xr-chip--single${on ? " is-on" : ""}`}>
          <input
            type="radio"
            name={name}
            checked={on}
            onChange={() => onChange(item)}
          />
          {item}
        </label>
      );
    })}
  </div>
);

const emptyMed = () => ({ medicine: "", dose: "", duration: "" });

const XrayAnalyzer = () => {
  const navigate = useNavigate();

  const [emergency, setEmergency] = useState([]);
  const [xrays, setXrays] = useState([]);
  const [labs, setLabs] = useState([]);
  const [meds, setMeds] = useState([emptyMed()]);
  const [petName, setPetName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [species, setSpecies] = useState("Dog");
  const [breed, setBreed] = useState("");
  const [sex, setSex] = useState("Male");
  const [neuter, setNeuter] = useState("Unknown");
  const [ageYears, setAgeYears] = useState("");
  const [ageMonths, setAgeMonths] = useState("");
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [region, setRegion] = useState(REGIONS[0]);
  const [views, setViews] = useState(VIEWS[0]);
  const [prior, setPrior] = useState(PRIOR[0]);
  const [history, setHistory] = useState("");
  const [signs, setSigns] = useState([]);
  const [problem, setProblem] = useState("");
  const [duration, setDuration] = useState("");
  const [trend, setTrend] = useState("Staying the same");
  const [appetite, setAppetite] = useState("Normal");
  const [energy, setEnergy] = useState("Normal");
  const [urine, setUrine] = useState("Normal");
  const [gums, setGums] = useState("Not checked");
  const [temp, setTemp] = useState("");
  const [ack, setAck] = useState(false);
  const [dragX, setDragX] = useState(false);
  const [dragL, setDragL] = useState(false);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState([]);
  const [result, setResult] = useState(null);

  const collect = () => ({
    emergency_flags: emergency,
    xray_count: xrays.length,
    lab_count: labs.length,
    medications: meds.filter((m) => m.medicine.trim()),
    pet_name: petName.trim(),
    owner_name: ownerName.trim(),
    species,
    breed: breed.trim(),
    sex,
    neutered: neuter,
    age: {
      years: ageYears || null,
      months: ageMonths || null,
    },
    weight: weight ? { value: weight, unit: weightUnit } : null,
    region,
    views,
    prior_imaging: prior,
    history: history.trim(),
    clinical_signs: signs,
    problem_description: problem.trim(),
    duration: duration || "Not specified",
    trend,
    appetite,
    energy,
    urine_stool: urine,
    gum_color: gums,
    temperature_c: temp || null,
  });

  const validate = () => {
    const er = [];
    if (!ack) er.push("Please confirm you understand this is an AI screening aid, not a veterinary diagnosis.");
    if (!xrays.length && !problem.trim() && !signs.length && !emergency.length) {
      er.push("Upload at least one X-ray image, or describe the problem / select clinical signs.");
    }
    return er;
  };

  const addXrays = async (fileList) => {
    if (!(await requireCreditsForUpload(navigate))) return;
    const incoming = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    const next = [...xrays];
    for (const file of incoming) {
      if (next.length >= MAX_XRAYS) break;
      if (file.size > MAX_MB * 1048576) continue;
      next.push({ file, url: URL.createObjectURL(file) });
    }
    setXrays(next);
  };

  const addLabs = async (fileList) => {
    if (!(await requireCreditsForUpload(navigate))) return;
    const incoming = Array.from(fileList || []).filter(
      (f) => f.type.startsWith("image/") || f.type === "application/pdf"
    );
    const next = [...labs];
    for (const file of incoming) {
      if (next.length >= MAX_LABS) break;
      if (file.size > MAX_MB * 1048576) continue;
      next.push({
        file,
        url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
      });
    }
    setLabs(next);
  };

  const resetForm = () => {
    xrays.forEach((x) => x.url && URL.revokeObjectURL(x.url));
    labs.forEach((x) => x.url && URL.revokeObjectURL(x.url));
    setEmergency([]);
    setXrays([]);
    setLabs([]);
    setMeds([emptyMed()]);
    setPetName("");
    setOwnerName("");
    setSpecies("Dog");
    setBreed("");
    setSex("Male");
    setNeuter("Unknown");
    setAgeYears("");
    setAgeMonths("");
    setWeight("");
    setWeightUnit("kg");
    setRegion(REGIONS[0]);
    setViews(VIEWS[0]);
    setPrior(PRIOR[0]);
    setHistory("");
    setSigns([]);
    setProblem("");
    setDuration("");
    setTrend("Staying the same");
    setAppetite("Normal");
    setEnergy("Normal");
    setUrine("Normal");
    setGums("Not checked");
    setTemp("");
    setAck(false);
    setErrors([]);
    setStatus("");
    setResult(null);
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
    setStatus("Analyzing radiographs and clinical history. This can take up to a minute.");
    const d = collect();

    const prompt = `You are a veterinary radiology AI screening assistant. Analyze the radiograph(s) and intake. Return ONLY valid JSON (no markdown):
{
  "urgency": "emergency" | "soon" | "monitor",
  "urgency_reason": "string",
  "summary": "string",
  "image_quality": ["string"],
  "findings": ["string"],
  "conditions": [{"name":"string","likelihood":"string","why":"string"}],
  "next_steps": ["string"],
  "tell_your_vet": ["string"],
  "tests_to_ask": ["string"],
  "red_flags": ["string"]
}
Educational screening only — not a diagnosis. Prefer caution. Note limitations of single views, poor exposure, or non-DICOM photos. Do not prescribe drugs.
Intake:
${JSON.stringify(d, null, 2)}`;

    try {
      const content = [{ type: "text", text: prompt }];
      for (const item of xrays) {
        content.push({ type: "image_url", image_url: { url: await fileToBase64(item.file) } });
      }
      for (const item of labs) {
        if (item.file.type.startsWith("image/")) {
          content.push({ type: "image_url", image_url: { url: await fileToBase64(item.file) } });
        }
      }

      const response = await aiFetch({
        messages: [{ role: "user", content }],
        max_tokens: 2200,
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
      if (!analysis) analysis = previewFromForm(d);
      if (d.emergency_flags.length) {
        analysis.urgency = "emergency";
        analysis.urgency_reason =
          analysis.urgency_reason || "You reported emergency signs on the form.";
      }
      setResult(analysis);
      setStatus("");
    } catch (err) {
      console.error(err);
      setStatus(
        "We could not complete the analysis. Check your connection and try again. If your animal shows emergency signs, contact a veterinarian now."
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
    const rid = `AIVD-XR-${Math.floor(10000000 + Math.random() * 89999999)}`;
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
    doc.text("AI Vet Doctor — X-Ray Screening Report", M, 30);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Report ID ${rid}  |  ${new Date().toLocaleDateString()}`, M, 48);
    doc.setTextColor(40);
    y = 90;

    if (d.emergency_flags.length) {
      line("Emergency signs reported", 13, true);
      line(d.emergency_flags.join("; "));
    }
    line("Patient & study", 13, true);
    line(
      [
        d.pet_name || "Unnamed patient",
        d.species,
        d.breed,
        d.sex,
        `Neutered: ${d.neutered}`,
        d.weight ? `${d.weight.value} ${d.weight.unit}` : null,
      ]
        .filter(Boolean)
        .join("  |  ")
    );
    line(`Region: ${d.region}  |  Views: ${d.views}  |  Prior: ${d.prior_imaging}`);
    if (d.history) line(`History: ${d.history}`);
    line("Clinical signs", 13, true);
    line(d.clinical_signs.join(", ") || "None selected");
    if (d.problem_description) line(d.problem_description);
    line(
      `Duration: ${d.duration}  |  Trend: ${d.trend}  |  Appetite: ${d.appetite}  |  Energy: ${d.energy}`
    );
    line(`X-rays: ${d.xray_count}  |  Lab files: ${d.lab_count}`);

    if (result) {
      const u = ["emergency", "soon", "monitor"].includes(result.urgency)
        ? result.urgency
        : "soon";
      line("AI radiographic screening", 13, true);
      line(ULBL[u], 11, true);
      if (result.urgency_reason) line(result.urgency_reason);
      if (result.preview) line("Preview only: images were not fully analyzed.");
      if (result.summary) line(result.summary);
      if (result.conditions?.length) {
        line("Possible findings / conditions", 12, true);
        result.conditions.forEach((c) =>
          line(`${c.name}${c.likelihood ? ` (${c.likelihood})` : ""}: ${c.why || ""}`)
        );
      }
      RSECS.forEach(([title, key]) => {
        if (result[key]?.length) {
          line(title, 12, true);
          result[key].forEach((x) => line(`- ${x}`));
        }
      });
    } else {
      line("Not analyzed yet. Press Analyze X-Ray to include the AI assessment.");
    }
    line(DISC, 9);
    doc.save(`${rid}-xray-screening-report.pdf`);
  };

  const urgency =
    result && ["emergency", "soon", "monitor"].includes(result.urgency)
      ? result.urgency
      : "soon";

  return (
    <>
      <ToolSeo
        title="AI X-Ray Analyzer for Any Animal | Dogs, Cats, Horses, Cattle, Wildlife"
        description="AI-powered veterinary X-ray analyzer for dogs, cats, horses, cattle, sheep, goats, exotics and wildlife. Upload radiographs to screen for fractures, foreign bodies, bloat, obstruction, heart and lung patterns, arthritis and bone lesions."
        keywords="AI X-ray analyzer, veterinary radiography AI, dog X-ray analysis, cat X-ray interpretation, horse radiograph AI, cattle X-ray, fracture detection AI, foreign body X-ray, bloat GDV X-ray"
        path="/tools/xray-analyzer"
      />
      <ToolLayout
        icon="fa-x-ray"
        title="AI X-Ray Analyzer"
        subtitle="Upload radiographs and clinical signs — get urgency triage and a vet-ready screening report"
        richContent={
          <ToolContent
            toolName="X-Ray Analyzer"
            howItWorks={HOW_IT_WORKS}
            useCases={USE_CASES}
            faq={FAQ}
            related={RELATED}
          />
        }
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">
              Why we ask about species, body region, views and clinical signs
            </h2>
            <p className="text-gray-700 mb-3">
              Radiographic interpretation depends heavily on context. Species changes normal
              anatomy, bone density and common diseases. Body region dictates which structures
              matter most: thorax for heart and lung patterns, abdomen for foreign bodies, bloat
              and obstruction, musculoskeletal for fractures and joint disease, spine for disc
              disease and instability.
            </p>
            <p className="text-gray-700 mb-8">
              Orthogonal views (lateral plus ventrodorsal or dorsoventral) improve confidence,
              because a single view can hide or mimic a lesion. Clinical signs and duration help
              weight findings — a coughing dog with a lung pattern is read differently from a
              vomiting dog with a gastric axis change.
            </p>

            <h2 className="text-2xl font-bold mb-4">
              What the AI X-ray analyzer can screen for, by body region
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Thorax (chest)</h3>
                <ul className="list-disc pl-5 text-gray-700 text-sm space-y-1">
                  <li>Heart enlargement and cardiac silhouette changes</li>
                  <li>Lung patterns: fluid, pneumonia, mass, fibrosis</li>
                  <li>Pneumothorax and pleural effusion</li>
                  <li>Tracheal collapse and airway narrowing</li>
                  <li>Rib fractures and diaphragmatic hernia</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Abdomen</h3>
                <ul className="list-disc pl-5 text-gray-700 text-sm space-y-1">
                  <li>Gastric dilatation-volvulus (bloat / GDV)</li>
                  <li>Intestinal obstruction and foreign bodies</li>
                  <li>Megacolon, bladder and kidney stones</li>
                  <li>Organomegaly, pregnancy, pyometra</li>
                  <li>Free abdominal gas / pneumoperitoneum</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Musculoskeletal</h3>
                <ul className="list-disc pl-5 text-gray-700 text-sm space-y-1">
                  <li>Fractures and dislocations</li>
                  <li>Bone lesions and aggressive bone disease</li>
                  <li>Arthritis, osteophytes, hip dysplasia</li>
                  <li>Soft-tissue swelling and joint effusion</li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2">Skull, dental, spine &amp; pelvis</h3>
                <ul className="list-disc pl-5 text-gray-700 text-sm space-y-1">
                  <li>Skull fractures and dental disease</li>
                  <li>Spinal disc disease, spondylosis, vertebral fractures</li>
                  <li>Pelvic fractures, hip luxation, long-bone fractures</li>
                </ul>
              </div>
            </div>

            <h2 className="text-2xl font-bold mb-4">
              Signs that need urgent veterinary review
            </h2>
            <ul className="list-disc pl-5 text-gray-700 mb-4 space-y-1">
              <li>Suspected bloat (GDV) with a hard, distended belly</li>
              <li>Free gas in the abdomen suggesting perforation</li>
              <li>Radiodense foreign body with obstruction signs</li>
              <li>Pneumothorax or pleural effusion with breathing difficulty</li>
              <li>Displaced fractures, especially spine or pelvis</li>
              <li>Sudden collapse or trauma with suspected internal bleeding</li>
            </ul>
            <p className="text-gray-700">
              Educational triage only — not a substitute for a licensed veterinary radiologist.
            </p>
          </>
        }
      >
        <div className="feature-card xr-tool bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3">
            <i className="fas fa-x-ray mr-2 text-indigo-600"></i> X-Ray Screening Intake
          </h3>
          <p className="xr-tool__brand">
            Radiograph screening for dogs, cats, horses, cattle, exotics and wildlife
          </p>
          <div className="xr-tool__disc" role="note">
            <b>Veterinary disclaimer:</b> This tool gives general screening information only. It
            is not a radiology report or veterinary diagnosis and does not replace review by a
            licensed veterinarian or veterinary radiologist.
          </div>
          <div className="xr-tool__sos">
            <b>Emergency?</b> Suspected bloat, difficulty breathing, collapse, major trauma,
            urinary blockage or pale/blue gums: contact a veterinarian or emergency clinic now.
            Do not wait for the AI result.
          </div>

          <form onSubmit={handleAnalyze} noValidate>
                <h2 className="xr-step">
                  <span className="n">1</span>Emergency check
                </h2>
                <p className="xr-hint">Tick anything happening right now.</p>
                <ChipMulti items={EMERGENCY} values={emergency} onChange={setEmergency} />
                {emergency.length > 0 ? (
                  <div className="xr-redalert" role="alert">
                    These can be signs of an emergency. Contact a veterinarian or emergency clinic
                    now. Don&apos;t wait for the AI result.
                  </div>
                ) : null}

                <h2 className="xr-step">
                  <span className="n">2</span>X-ray images &amp; lab reports
                </h2>
                <p className="xr-hint">
                  Up to {MAX_XRAYS} X-ray images · JPG/PNG/WEBP · max {MAX_MB} MB each. DICOM
                  exports or high-resolution JPEGs work best.
                </p>
                <label
                  className={`xr-drop${dragX ? " is-drag" : ""}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragX(true);
                  }}
                  onDragLeave={() => setDragX(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragX(false);
                    addXrays(e.dataTransfer.files);
                  }}
                >
                  <i className="fas fa-cloud-upload-alt" style={{ color: "#e87119" }} />
                  <strong>Click or drag X-ray images here</strong>
                  <span>Include orthogonal views when possible</span>
                  <small>
                    {xrays.length} of {MAX_XRAYS} images selected
                  </small>
                  <input
                    className="xr-sr"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    multiple
                    onChange={(e) => {
                      addXrays(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
                <div className="xr-previews">
                  {xrays.map((x, i) => (
                    <div className="xr-preview" key={`${x.file.name}-${i}`}>
                      <img src={x.url} alt={`X-ray upload ${i + 1}`} />
                      <div className="xr-pname">
                        {x.file.name} · {(x.file.size / 1048576).toFixed(1)} MB
                      </div>
                      <button
                        type="button"
                        className="xr-remove"
                        aria-label={`Remove X-ray ${i + 1}`}
                        onClick={() => {
                          if (x.url) URL.revokeObjectURL(x.url);
                          setXrays(xrays.filter((_, idx) => idx !== i));
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <div className="xr-field" style={{ marginTop: "1rem" }}>
                  <label>Lab reports (PDF or image, up to {MAX_LABS}, optional)</label>
                  <label
                    className={`xr-drop${dragL ? " is-drag" : ""}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragL(true);
                    }}
                    onDragLeave={() => setDragL(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragL(false);
                      addLabs(e.dataTransfer.files);
                    }}
                  >
                    <i className="fas fa-file-medical" style={{ color: "#e87119" }} />
                    <strong>Click or drag lab reports here</strong>
                    <small>
                      {labs.length} of {MAX_LABS} files selected
                    </small>
                    <input
                      className="xr-sr"
                      type="file"
                      accept=".pdf,image/*,application/pdf"
                      multiple
                      onChange={(e) => {
                        addLabs(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  <div className="xr-lab-list">
                    {labs.map((lab, i) => (
                      <div className="xr-lab-item" key={`${lab.file.name}-${i}`}>
                        <span>
                          {lab.file.name} · {(lab.file.size / 1048576).toFixed(1)} MB
                        </span>
                        <button
                          type="button"
                          className="xr-reset"
                          onClick={() => {
                            if (lab.url) URL.revokeObjectURL(lab.url);
                            setLabs(labs.filter((_, idx) => idx !== i));
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xr-field">
                  <label>Current medications (optional)</label>
                  {meds.map((m, i) => (
                    <div className="xr-grid xr-grid--3" key={`med-${i}`} style={{ marginBottom: 8 }}>
                      <input
                        placeholder="Medicine"
                        value={m.medicine}
                        onChange={(e) => {
                          const next = [...meds];
                          next[i] = { ...next[i], medicine: e.target.value };
                          setMeds(next);
                        }}
                      />
                      <input
                        placeholder="Dose"
                        value={m.dose}
                        onChange={(e) => {
                          const next = [...meds];
                          next[i] = { ...next[i], dose: e.target.value };
                          setMeds(next);
                        }}
                      />
                      <input
                        placeholder="Duration"
                        value={m.duration}
                        onChange={(e) => {
                          const next = [...meds];
                          next[i] = { ...next[i], duration: e.target.value };
                          setMeds(next);
                        }}
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    className="xr-add-med"
                    onClick={() => setMeds([...meds, emptyMed()])}
                  >
                    + Add medication
                  </button>
                </div>

                <h2 className="xr-step">
                  <span className="n">3</span>Patient and study
                </h2>
                <div className="xr-grid">
                  <div className="xr-field">
                    <label htmlFor="xr-pet">Patient name (optional)</label>
                    <input
                      id="xr-pet"
                      value={petName}
                      onChange={(e) => setPetName(e.target.value)}
                      placeholder="e.g. Bruno"
                    />
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-owner">Owner name (optional)</label>
                    <input
                      id="xr-owner"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="e.g. John Smith"
                    />
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-species">Species (any animal)</label>
                    <select
                      id="xr-species"
                      value={species}
                      onChange={(e) => setSpecies(e.target.value)}
                    >
                      {SPECIES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-breed">Breed / variety</label>
                    <input
                      id="xr-breed"
                      value={breed}
                      onChange={(e) => setBreed(e.target.value)}
                      placeholder="e.g. Labrador"
                    />
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-sex">Sex</label>
                    <select id="xr-sex" value={sex} onChange={(e) => setSex(e.target.value)}>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Unknown</option>
                    </select>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-neuter">Neutered / spayed?</label>
                    <select
                      id="xr-neuter"
                      value={neuter}
                      onChange={(e) => setNeuter(e.target.value)}
                    >
                      <option>Yes</option>
                      <option>No</option>
                      <option>Unknown</option>
                    </select>
                  </div>
                  <div className="xr-field">
                    <label>Age</label>
                    <div className="xr-grid xr-grid--age">
                      <input
                        type="number"
                        min="0"
                        max="80"
                        placeholder="Years"
                        value={ageYears}
                        onChange={(e) => setAgeYears(e.target.value)}
                      />
                      <input
                        type="number"
                        min="0"
                        max="11"
                        placeholder="Months"
                        value={ageMonths}
                        onChange={(e) => setAgeMonths(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-wt">Body weight</label>
                    <div className="xr-inline">
                      <input
                        id="xr-wt"
                        type="number"
                        min="0"
                        step="0.1"
                        placeholder="e.g. 25"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                      />
                      <select
                        value={weightUnit}
                        onChange={(e) => setWeightUnit(e.target.value)}
                        aria-label="Weight unit"
                      >
                        <option>kg</option>
                        <option>lb</option>
                      </select>
                    </div>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-region">Body region on the X-ray</label>
                    <select
                      id="xr-region"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                    >
                      {REGIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-views">Views provided</label>
                    <select id="xr-views" value={views} onChange={(e) => setViews(e.target.value)}>
                      {VIEWS.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-prior">Previous X-rays or imaging</label>
                    <select id="xr-prior" value={prior} onChange={(e) => setPrior(e.target.value)}>
                      {PRIOR.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="xr-field">
                  <label htmlFor="xr-hist">
                    Known conditions, trauma, previous surgery, other sick animals (optional)
                  </label>
                  <input
                    id="xr-hist"
                    value={history}
                    onChange={(e) => setHistory(e.target.value)}
                    placeholder="e.g. hit by car yesterday; prior cruciate surgery"
                  />
                </div>

                <h2 className="xr-step">
                  <span className="n">4</span>Clinical signs
                </h2>
                <div className="xr-field">
                  <label>Select all that apply</label>
                  <ChipMulti items={SIGNS} values={signs} onChange={setSigns} />
                </div>
                <div className="xr-field">
                  <label htmlFor="xr-sym">
                    Describe the problem and what you see on the X-ray
                  </label>
                  <textarea
                    id="xr-sym"
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    placeholder="e.g. 3-day history of vomiting; lateral view shows a round radiopaque object in the small intestine..."
                  />
                </div>
                <div className="xr-field">
                  <label>How long has this been going on?</label>
                  <ChipSingle
                    name="xr-duration"
                    items={DURATIONS}
                    value={duration}
                    onChange={setDuration}
                  />
                </div>
                <div className="xr-field">
                  <label>Is it getting worse?</label>
                  <ChipSingle name="xr-trend" items={TRENDS} value={trend} onChange={setTrend} />
                </div>
                <div className="xr-grid">
                  <div className="xr-field">
                    <label htmlFor="xr-app">Appetite</label>
                    <select
                      id="xr-app"
                      value={appetite}
                      onChange={(e) => setAppetite(e.target.value)}
                    >
                      <option>Normal</option>
                      <option>Reduced</option>
                      <option>Not eating</option>
                      <option>Increased</option>
                    </select>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-en">Energy level</label>
                    <select id="xr-en" value={energy} onChange={(e) => setEnergy(e.target.value)}>
                      <option>Normal</option>
                      <option>Less active</option>
                      <option>Very lethargic</option>
                      <option>Restless</option>
                    </select>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-ur">Urine / stool</label>
                    <select id="xr-ur" value={urine} onChange={(e) => setUrine(e.target.value)}>
                      <option>Normal</option>
                      <option>Diarrhea</option>
                      <option>Constipation</option>
                      <option>Straining or blood</option>
                      <option>No urine produced</option>
                    </select>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-gum">Gum color (if checked)</label>
                    <select id="xr-gum" value={gums} onChange={(e) => setGums(e.target.value)}>
                      <option>Not checked</option>
                      <option>Pink (normal)</option>
                      <option>Pale</option>
                      <option>Blue / grey</option>
                      <option>Yellow</option>
                    </select>
                  </div>
                  <div className="xr-field">
                    <label htmlFor="xr-temp">Temperature °C (optional)</label>
                    <input
                      id="xr-temp"
                      type="number"
                      step="0.1"
                      placeholder="e.g. 38.6"
                      value={temp}
                      onChange={(e) => setTemp(e.target.value)}
                    />
                  </div>
                </div>

                <label className="xr-consent">
                  <input
                    type="checkbox"
                    checked={ack}
                    onChange={(e) => setAck(e.target.checked)}
                  />
                  <span>
                    I understand this is an AI screening and triage aid, not a veterinary
                    diagnosis, and that a licensed veterinarian or veterinary radiologist must
                    review the X-ray before any treatment decision.{" "}
                    <span className="xr-req">*</span>
                  </span>
                </label>

                {errors.length > 0 ? (
                  <div className="xr-errors" role="alert">
                    <b>Please fix the following:</b>
                    <ul>
                      {errors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="xr-actions">
                  <button className="xr-go" type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin" /> Analyzing…
                      </>
                    ) : (
                      <>
                        <i className="fas fa-search" /> Analyze X-Ray
                      </>
                    )}
                  </button>
                  <button type="button" className="xr-reset" onClick={resetForm}>
                    Reset form / New analysis
                  </button>
                </div>
                {status ? (
                  <div className="xr-status" role="status">
                    {status}
                  </div>
                ) : null}
          </form>
        </div>

        <div
          className={`ai-response-card xr-report min-h-[400px] flex flex-col ${
            !result ? "is-empty justify-center items-center text-center" : ""
          }`}
          aria-live="polite"
        >
          {!result ? (
            <div className="xr-report-empty ai-response-placeholder">
              <div className="placeholder-icon-wrap" aria-hidden="true">
                <i className="fas fa-x-ray" />
              </div>
              <h4>Radiology Report Will Appear Here</h4>
              <p>
                Upload a clear digital X-ray to get findings, severity and recommendations.
              </p>
            </div>
          ) : (
            <section className="ai-response w-full">
              <h3 className="xr-report-title">Analysis Results</h3>
              {result.preview ? (
                <div className="xr-softnote is-on">
                  Preview only: the analysis service did not return structured data, so this
                  summary comes from your form answers.
                </div>
              ) : null}
              <div className={`xr-urg xr-urg--${urgency}`}>
                <b>{ULBL[urgency]}</b>
                {result.urgency_reason ? <div>{result.urgency_reason}</div> : null}
              </div>
              {result.summary ? <p>{result.summary}</p> : null}

              {result.conditions?.length ? (
                <div className="xr-rsec">
                  <h3>Possible findings to discuss with your vet</h3>
                  {result.conditions.map((c, i) => (
                    <div className="xr-cond" key={`${c.name}-${i}`}>
                      {c.likelihood ? <span className="xr-badge">{c.likelihood}</span> : null}
                      <b>{c.name}</b>
                      {c.why ? <p>{c.why}</p> : null}
                    </div>
                  ))}
                </div>
              ) : null}

              {RSECS.map(([title, key]) =>
                result[key]?.length ? (
                  <div className="xr-rsec" key={key}>
                    <h3>{title}</h3>
                    <ul>
                      {result[key].map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : null
              )}

              <div className="xr-rdisc">{DISC}</div>
              <div className="xr-ract">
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
      </ToolLayout>
    </>
  );
};

export default XrayAnalyzer;
