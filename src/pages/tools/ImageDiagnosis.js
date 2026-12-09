import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import ToolSeo from "./_ToolSeo";
import ToolLayout from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, aiFetch, fileToBase64, requireCreditsForUpload } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";
import "./ImageDiagnosis.css";

const MAX_IMAGES = 4;
const MAX_MB = 10;
const MIN_HISTORY = 30;
const MIN_PIXELS = 800;

const KINDS = [
  "Select what this shows…",
  "Close-up of the skin lesion",
  "Wider view (location on the body)",
  "Hair loss / coat pattern",
  "Ear (inside or outer flap)",
  "Paws and between the toes",
  "Belly, groin or armpit",
  "Lump, bump or mass",
  "Comparison (other side / normal skin)",
  "Skin scraping, tape or cytology slide",
  "Other skin photo",
];

const CONCERNS = {
  "Allergy & itching": [
    "Skin allergy (not sure which type)",
    "Atopic dermatitis (environmental allergy: pollen, dust mites, mould)",
    "Flea allergy dermatitis (FAD)",
    "Food allergy / food intolerance skin reaction",
    "Contact dermatitis (shampoo, plants, cleaning products)",
    "Hives (urticaria) and allergic swelling",
    "Insect bite hypersensitivity / sweet itch (horses)",
    "Itchy skin, cause unknown",
  ],
  "Bacterial & yeast infection": [
    "Bacterial skin infection (pyoderma, pimples, pustules)",
    "Hot spot (acute moist dermatitis / pyotraumatic dermatitis)",
    "Yeast dermatitis (Malassezia), smelly greasy skin",
    "Skin fold dermatitis (facial, tail or vulval folds)",
    "Abscess or cat-fight wound",
    "Ear infection (otitis externa)",
    "Interdigital cyst / paw infection (pododermatitis)",
    "Mud fever, rain scald, greasy heel (horses)",
    "Rain rot / dermatophilosis",
  ],
  "Fungal & parasitic": [
    "Ringworm (dermatophytosis)",
    "Sarcoptic mange (scabies)",
    "Demodectic mange (Demodex)",
    "Notoedric mange (cats)",
    "Fleas",
    "Ticks",
    "Lice",
    "Walking dandruff (Cheyletiella)",
    "Ear mites (Otodectes)",
    "Chiggers / harvest mites",
    "Fur mites (rabbits, guinea pigs)",
    "Scaly leg mites / feather mites (birds)",
    "Flystrike / myiasis (maggots)",
    "Lumpy skin disease or warts (cattle)",
  ],
  "Hair loss & coat": [
    "Hair loss (alopecia), patchy",
    "Symmetrical hair loss (possible hormonal cause)",
    "Dandruff, dry flaky skin or seborrhea",
    "Greasy or smelly coat",
    "Excessive shedding or dull coat",
    "Over-grooming / psychogenic alopecia",
    "Feather plucking (birds)",
    "Color dilution or follicular dysplasia",
  ],
  "Hormonal & immune": [
    "Hypothyroidism skin changes",
    "Cushing's disease (hyperadrenocorticism) skin changes",
    "Autoimmune skin disease (pemphigus, lupus)",
    "Zinc-responsive dermatosis",
    "Sebaceous adenitis",
    'Dark, thickened "elephant" skin (hyperpigmentation)',
  ],
  "Lumps, sores & growths": [
    "Skin lump, bump or mass",
    "Wart (papilloma) or cyst",
    "Suspected skin tumor (mast cell tumor, melanoma, squamous cell carcinoma)",
    "Lick granuloma (acral lick dermatitis)",
    "Eosinophilic granuloma complex (cats)",
    "Non-healing sore or ulcer",
    "Wound, bite or laceration",
    "Pressure sores / bed sores",
  ],
  "Other skin problems": [
    "Feline acne (chin)",
    "Sunburn / photosensitivity",
    "Burn or chemical contact",
    "Nose, lip or footpad crusting / hyperkeratosis",
    "Nail and claw-fold problems",
    "Skin color change",
    "Other skin problem",
  ],
};

const LOOKS = [
  "Redness", "Itching / scratching", "Hair loss", "Scabs or crusts", "Flaky / dandruff",
  "Oozing or weeping", "Pimples or pustules", "Lumps or bumps", "Dark or thickened skin",
  "Bad smell", "Open sores / ulcers", "Swelling or hives", "Black specks (flea dirt)",
  "Circular lesions", "Greasy or waxy skin", "Bleeding", "Pigment change", "Licking or chewing",
];

const AREAS = [
  "Face / muzzle", "Eyelids", "Ears", "Chin", "Neck", "Back", "Tail base",
  "Belly / groin", "Armpits", "Legs", "Paws / between toes", "Skin folds", "Whole body",
];

const SPECIES = {
  Pets: [
    "Dog", "Cat", "Rabbit", "Guinea pig", "Hamster / gerbil / rat / mouse",
    "Ferret", "Bird", "Reptile (lizard, snake, tortoise)",
  ],
  "Horses & farm animals": [
    "Horse / pony / donkey", "Cow / buffalo", "Goat", "Sheep", "Pig", "Camel",
    "Poultry (chicken, duck)",
  ],
  Other: ["Other animal"],
};

const RED_FLAGS = [
  "Swollen face, lips or eyes, or hives with breathing difficulty",
  "Collapse, weakness, fever or very lethargic",
  "Severe pain or aggression when the skin is touched",
  "Bleeding that won't stop, or a deep or large open wound",
  "Maggots in a wound, or a burn",
  "Widespread blisters, ulcers or skin peeling off",
];

const ULBL = {
  emergency: "Emergency: contact a veterinarian or emergency clinic now",
  soon: "See a veterinarian within 24 to 48 hours",
  monitor: "Monitor closely and book a routine vet visit",
};

const RSECS = [
  ["Visible findings", "findings"],
  ["Photo quality", "photo_quality"],
  ["Next steps", "next_steps"],
  ["Safe things you can do now", "safe_home_care"],
  ["Tell your veterinarian", "tell_your_vet"],
  ["Tests to ask about", "tests_to_ask"],
  ["Seek urgent care if", "red_flags"],
];

const DISC =
  "Veterinary disclaimer: AI Skin Analyzer provides general educational information only. It is not a veterinary diagnosis, prescription or professional advice, and it does not create a veterinarian-client-patient relationship. Skin diseases often look alike and need in-person tests such as skin scraping, cytology, fungal culture or allergy testing. Do not start, stop or change any medication, steroid, antibiotic, parasite treatment or diet because of this result. If your animal is unwell, in pain or getting worse, contact a licensed veterinarian or emergency clinic immediately.";

const FAQ = [
  { q: "What can the AI Skin Analyzer check on my dog or cat?", a: "It looks at photos of visible skin problems such as itching, redness, rash, hair loss, scabs, dandruff, hot spots, pimples, lumps and ear or paw problems, and suggests possible causes like allergy, infection, ringworm, mange or parasites for your veterinarian to confirm." },
  { q: "Can AI diagnose a skin allergy in dogs and cats?", a: "No. Photos can show patterns that point toward allergy, but allergy diagnosis needs a vet to rule out fleas, mites, infection and food reactions. Use the result to prepare for that visit." },
  { q: "How do I tell if my pet's skin problem is serious?", a: "See a vet promptly for rapidly spreading lesions, open sores, bleeding, pus, strong odor, fever, lethargy, facial swelling, severe itching, or any lump that grows. Go to an emergency clinic for swelling with breathing trouble, maggots or burns." },
  { q: "Is ringworm contagious to people and other pets?", a: "Yes. Ringworm can pass between animals and to people. Sarcoptic mange can also cause itchy spots in people. Wash your hands after handling the animal." },
  { q: "Which animals does the skin analyzer support?", a: "Dogs, cats, rabbits, guinea pigs, rodents, ferrets, birds, reptiles, horses, cattle, goats, sheep, pigs, camels and other animals." },
  { q: "How should I photograph my pet's skin?", a: "Use daylight, part the fur, take one close-up and one wider view, hold the camera steady and avoid filters. Add a coin or ruler for scale." },
];

const HOW_IT_WORKS = [
  { step: "Upload skin photos", description: "Add close-up and wide views with itch level, location and history." },
  { step: "Review findings", description: "The AI describes lesions and lists possible skin conditions to discuss with your vet." },
  { step: "Act & share", description: "Download the skin case summary PDF and take it to your veterinarian." },
];

const USE_CASES = [
  { title: "Itchy dog or cat", text: "Narrow allergy vs fleas vs infection before the dermatology visit." },
  { title: "Hot spots & rashes", text: "Get urgency guidance when skin is red, oozing or spreading fast." },
  { title: "Hair loss or mange concern", text: "Capture pattern and location so your vet can plan scrapings or culture." },
  { title: "Lumps and sores", text: "Document size and change over time for the clinic visit." },
];

const RELATED = [
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "AI Symptom Checker", subtitle: "Full triage intake" },
  { path: "/tools/lab-report-analyzer", icon: "fa-flask", title: "Lab Report Analyzer", subtitle: "Blood work explained" },
  { path: "/tools/parasite-detector", icon: "fa-bug", title: "Parasite Detector", subtitle: "Identify ticks & fleas" },
];

function previewFromForm(d) {
  const e = d.urgent_signs.length > 0;
  const soon =
    /Severe/.test(d.itch_level) ||
    d.appearance.some((a) => /Open sores|Bleeding|Swelling/.test(a)) ||
    /lump|tumor|ulcer|wound/i.test(d.concern);
  return {
    preview: true,
    urgency: e ? "emergency" : soon ? "soon" : "monitor",
    urgency_reason: e ? "You reported urgent signs." : "Based only on the answers in your form.",
    summary: "Basic summary of your answers. Your photos have not been analyzed.",
    findings: [
      `Concern selected: ${d.concern}`,
      `Appearance: ${d.appearance.join(", ") || "not given"}`,
      `Areas: ${d.affected_areas.join(", ") || "not given"}`,
    ],
    conditions: [
      {
        name: d.concern,
        likelihood: "Your selection",
        why: "This is the concern you chose, not an AI-ranked result.",
      },
    ],
    next_steps: [
      "Book a veterinary examination, especially if the skin is spreading, painful, bleeding or not improving.",
      "Retake photos every 2 to 3 days to show whether it is changing.",
    ],
    safe_home_care: [
      "Keep the area clean and dry and stop the animal licking or scratching it where you safely can.",
      "Wash your hands after handling the animal.",
    ],
    tell_your_vet: [
      "When it started and how fast it is spreading",
      `Itch level: ${d.itch_level}`,
      "Any new food, shampoo, medicine or parasite treatment",
    ],
    tests_to_ask: ["Skin scraping, cytology, fungal culture or flea comb, as your vet advises"],
    red_flags: ["Fever, lethargy, facial swelling, maggots, burns, or rapid spreading"],
    photo_quality: [],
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

function loadImageDims(url) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve({ w: im.naturalWidth, h: im.naturalHeight });
    im.onerror = () => resolve({ w: 0, h: 0 });
    im.src = url;
  });
}

const ChipGroup = ({ items, values, onChange }) => (
  <div className="sk-chips">
    {items.map((item) => {
      const on = values.includes(item);
      return (
        <label key={item} className={on ? "is-on" : ""}>
          <input
            type="checkbox"
            checked={on}
            onChange={() => onChange(on ? values.filter((v) => v !== item) : [...values, item])}
          />
          {item}
        </label>
      );
    })}
  </div>
);

const ImageDiagnosis = () => {
  const navigate = useNavigate();
  const [chosen, setChosen] = useState([]);
  const [drag, setDrag] = useState(false);
  const [concern, setConcern] = useState("");
  const [looks, setLooks] = useState([]);
  const [areas, setAreas] = useState([]);
  const [region, setRegion] = useState("");
  const [species, setSpecies] = useState("Dog");
  const [breed, setBreed] = useState("");
  const [ageN, setAgeN] = useState("");
  const [ageU, setAgeU] = useState("years");
  const [weight, setWeight] = useState("");
  const [weightU, setWeightU] = useState("kg");
  const [sex, setSex] = useState("Not specified");
  const [itch, setItch] = useState("Mild — occasional scratching");
  const [duration, setDuration] = useState("A few days");
  const [fleas, setFleas] = useState("None seen");
  const [prevent, setPrevent] = useState("On regular prevention");
  const [others, setOthers] = useState("No");
  const [trigger, setTrigger] = useState("Not sure");
  const [history, setHistory] = useState("");
  const [meds, setMeds] = useState("");
  const [urgent, setUrgent] = useState([]);
  const [ack, setAck] = useState(false);
  const [errors, setErrors] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(
    () => () => {
      chosen.forEach((c) => {
        if (c.url) URL.revokeObjectURL(c.url);
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const addFiles = async (list) => {
    const ok = await requireCreditsForUpload(navigate);
    if (!ok) return;

    const msgs = [];
    const next = [...chosen];
    for (const f of list) {
      if (next.length >= MAX_IMAGES) {
        msgs.push(`Maximum ${MAX_IMAGES} images.`);
        break;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
        msgs.push(`${f.name}: use JPG, PNG or WEBP.`);
        continue;
      }
      if (f.size > MAX_MB * 1048576) {
        msgs.push(`${f.name} exceeds ${MAX_MB} MB.`);
        continue;
      }
      const url = URL.createObjectURL(f);
      const dims = await loadImageDims(url);
      next.push({ file: f, url, kind: KINDS[0], w: dims.w, h: dims.h });
    }
    setChosen(next);
    if (msgs.length) setErrors(msgs);
  };

  const removeImage = (i) => {
    setChosen((prev) => {
      const copy = [...prev];
      if (copy[i]?.url) URL.revokeObjectURL(copy[i].url);
      copy.splice(i, 1);
      return copy;
    });
  };

  const setKind = (i, kind) => {
    setChosen((prev) => prev.map((c, idx) => (idx === i ? { ...c, kind } : c)));
  };

  const collect = () => ({
    tool: "AI Skin Analyzer (www.aivetdoctor.com)",
    concern,
    appearance: looks,
    affected_areas: areas,
    exact_location: region.trim(),
    species,
    breed: breed.trim(),
    age: ageN ? { value: +ageN, unit: ageU } : null,
    weight: weight ? { value: +weight, unit: weightU } : null,
    sex_neuter: sex,
    itch_level: itch,
    duration,
    parasites_seen: fleas,
    parasite_prevention: prevent,
    others_affected: others,
    possible_trigger: trigger,
    history: history.trim(),
    medications_prior: meds.trim(),
    urgent_signs: urgent,
    images: chosen.map((c) => ({
      name: c.file.name,
      type: c.file.type,
      size: c.file.size,
      width: c.w,
      height: c.h,
      shows: c.kind,
    })),
  });

  const validate = () => {
    const e = [];
    if (!chosen.length) e.push("Add at least one skin photo.");
    chosen.forEach((c, i) => {
      if (c.kind === KINDS[0]) e.push(`Choose what photo ${i + 1} shows.`);
    });
    if (!concern) e.push('Choose the main skin concern (or "Other skin problem").');
    if (history.trim().length < MIN_HISTORY) {
      e.push(`Describe the skin problem and history (at least ${MIN_HISTORY} characters).`);
    }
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
    setStatus("Analyzing your photos and history. This can take up to a minute.");
    const d = collect();

    const prompt = `You are a veterinary dermatology AI. Analyze the skin photos and intake. Return ONLY valid JSON (no markdown):
{
  "urgency": "emergency" | "soon" | "monitor",
  "urgency_reason": "string",
  "summary": "string",
  "photo_quality": ["string"],
  "findings": ["string"],
  "conditions": [{"name":"string","likelihood":"string","why":"string"}],
  "next_steps": ["string"],
  "safe_home_care": ["string"],
  "tell_your_vet": ["string"],
  "tests_to_ask": ["string"],
  "red_flags": ["string"]
}
Educational only — not a diagnosis. Prefer caution. Many skin diseases look alike; recommend vet confirmation and tests (scraping, cytology, culture) when relevant. Do not prescribe drugs.
Intake:
${JSON.stringify(d, null, 2)}`;

    try {
      const content = [{ type: "text", text: prompt }];
      for (const item of chosen) {
        const url = await fileToBase64(item.file);
        content.push({ type: "image_url", image_url: { url } });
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
      if (!analysis) analysis = previewFromForm(d);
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
    doc.text("AI Vet Doctor — Skin Case Report", M, 30);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Report ID ${rid}  |  ${new Date().toLocaleDateString()}`, M, 48);
    doc.setTextColor(40);
    y = 90;

    if (d.urgent_signs.length) {
      line("Urgent signs reported", 13, true);
      line(d.urgent_signs.join("; "));
    }
    line("Animal and skin concern", 13, true);
    line(`Concern: ${d.concern}`);
    line(`Appearance: ${d.appearance.join(", ") || "Not given"}`);
    line(`Areas: ${d.affected_areas.join(", ") || "Not given"}`);
    if (d.exact_location) line(`Exact location: ${d.exact_location}`);
    line(
      [
        d.species,
        d.breed,
        d.age ? `${d.age.value} ${d.age.unit}` : null,
        d.weight ? `${d.weight.value} ${d.weight.unit}` : null,
        d.sex_neuter,
        `Itch: ${d.itch_level}`,
        `Duration: ${d.duration}`,
      ]
        .filter(Boolean)
        .join("  |  ")
    );
    line("Skin history", 13, true);
    line(d.history);
    if (d.medications_prior) {
      line("Medications / prior diagnoses", 13, true);
      line(d.medications_prior);
    }
    line(`Photos: ${chosen.length}`, 13, true);
    chosen.forEach((c, i) => line(`${i + 1}. ${c.kind} — ${c.file.name}`));

    if (result) {
      const u = ["emergency", "soon", "monitor"].includes(result.urgency) ? result.urgency : "soon";
      line("AI skin assessment", 13, true);
      line(ULBL[u], 11, true);
      if (result.urgency_reason) line(result.urgency_reason);
      if (result.preview) line("Preview only: photos were not fully analyzed.");
      if (result.summary) line(result.summary);
      if (result.conditions?.length) {
        line("Possible conditions", 12, true);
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
      line("Not analyzed yet. Press Analyze Skin to include the AI assessment.");
    }
    line(DISC, 9);
    doc.save(`${rid}-skin-case-report.pdf`);
  };

  const urgency =
    result && ["emergency", "soon", "monitor"].includes(result.urgency) ? result.urgency : "soon";

  return (
    <>
      <ToolSeo
        title="AI Skin Analyzer for Dogs, Cats & Pets | Animal Skin Condition Checker"
        description="Upload photos of your dog's, cat's or pet's skin to check allergy, itching, hair loss, hot spots, ringworm, mange, yeast and bacterial infection, lumps and more."
        keywords="AI skin analyzer for animals, pet skin condition checker, dog skin allergy, cat skin allergy, itchy dog, hot spots, ringworm, mange, pyoderma"
        path="/tools/image-diagnosis"
      />
      <ToolLayout
        icon="fa-camera"
        title="AI Skin Analyzer"
        subtitle="Upload skin photos with history for allergy, infection, parasites, hair loss and lump guidance"
        richContent={
          <ToolContent
            toolName="AI Skin Analyzer"
            howItWorks={HOW_IT_WORKS}
            useCases={USE_CASES}
            faq={FAQ}
            related={RELATED}
          />
        }
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">About the AI Skin Analyzer</h2>
            <p className="text-gray-700 mb-3">
              Built to assess visible skin, coat, ear and paw problems in dogs, cats, rabbits,
              horses, cattle, birds and other animals. Upload skin photos with a short history to
              describe lesions, list possible causes such as allergy, infection or parasites, and
              suggest next steps for your veterinarian.
            </p>
            <p className="text-gray-700">
              Educational decision support only — not a confirmed diagnosis. Many skin diseases
              look alike and need scraping, cytology, culture or allergy testing.
            </p>
          </>
        }
      >
        <div className="skin-analyzer lg:col-span-2">
          <div className="skin-analyzer__panel">
            <p className="skin-analyzer__brand">
              Skin, coat, ear and paw photo assessment for dogs, cats and other animals
            </p>
            <div className="skin-analyzer__disc" role="note">
              <b>Veterinary disclaimer:</b> This tool gives general information only. It is not a
              veterinary diagnosis or treatment plan and does not replace examination or skin tests
              by a licensed veterinarian.
            </div>
            <div className="skin-analyzer__sos">
              <b>Emergency?</b> Facial swelling with breathing trouble, maggots, burns, collapse,
              severe pain or uncontrolled bleeding: contact a veterinarian or emergency clinic now.
            </div>

            {!result ? (
              <form className="skin-analyzer__form" onSubmit={handleAnalyze} noValidate>
                <h2>
                  <span className="n">1</span>Skin photos <span className="sk-req">*</span>
                </h2>
                <p className="sk-hint">
                  Up to {MAX_IMAGES} photos · JPG, PNG or WEBP · max {MAX_MB} MB each. Add one
                  close-up and one wider view when you can.
                </p>
                <label
                  className={`sk-drop${drag ? " is-drag" : ""}`}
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
                  <strong>Click or drag skin photos here</strong>
                  <span>Daylight, sharp focus, lesion filling most of the frame</span>
                  <small>
                    {chosen.length} of {MAX_IMAGES} images selected
                  </small>
                  <input
                    className="sk-sr"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(e) => {
                      addFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>

                <div className="sk-previews" aria-live="polite">
                  {chosen.map((c, i) => (
                    <div className="sk-preview" key={`${c.file.name}-${i}`}>
                      <div className="sk-pm">
                        <img src={c.url} alt={`Uploaded skin photo ${i + 1}`} />
                        <div className="sk-pname">
                          {c.file.name} · {(c.file.size / 1048576).toFixed(1)} MB
                          {c.w ? ` · ${c.w}×${c.h} px` : ""}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="sk-remove"
                        aria-label={`Remove image ${i + 1}`}
                        onClick={() => removeImage(i)}
                      >
                        ×
                      </button>
                      <label htmlFor={`sk-kind-${i}`}>What does this photo show? *</label>
                      <select
                        id={`sk-kind-${i}`}
                        value={c.kind}
                        onChange={(e) => setKind(i, e.target.value)}
                      >
                        {KINDS.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                      {c.w && Math.min(c.w, c.h) < MIN_PIXELS ? (
                        <div className="sk-softnote is-on" style={{ marginTop: 8 }}>
                          Low resolution ({c.w}×{c.h}). Retake or upload the original if you can.
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
                {chosen.length === 1 ? (
                  <div className="sk-softnote is-on">
                    Add a second, wider photo showing where the skin problem is on the body, and
                    one of the other side for comparison.
                  </div>
                ) : null}

                <h2>
                  <span className="n">2</span>Main skin concern
                </h2>
                <div className="sk-field">
                  <label htmlFor="sk-concern">
                    What best matches the problem? <span className="sk-req">*</span>
                  </label>
                  <select
                    id="sk-concern"
                    value={concern}
                    onChange={(e) => setConcern(e.target.value)}
                  >
                    <option value="">Choose a skin condition or problem…</option>
                    {Object.entries(CONCERNS).map(([group, list]) => (
                      <optgroup key={group} label={group}>
                        {list.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div className="sk-field">
                  <label>What does the skin look like? (select all that apply)</label>
                  <ChipGroup items={LOOKS} values={looks} onChange={setLooks} />
                </div>
                <div className="sk-field">
                  <label>Where on the body?</label>
                  <ChipGroup items={AREAS} values={areas} onChange={setAreas} />
                </div>
                <div className="sk-field">
                  <label htmlFor="sk-region">Exact location (optional)</label>
                  <input
                    id="sk-region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="e.g. left ear flap, between front toes, base of tail"
                  />
                </div>

                <h2>
                  <span className="n">3</span>About the animal
                </h2>
                <div className="sk-grid">
                  <div className="sk-field">
                    <label htmlFor="sk-species">Animal type</label>
                    <select
                      id="sk-species"
                      value={species}
                      onChange={(e) => setSpecies(e.target.value)}
                    >
                      {Object.entries(SPECIES).map(([group, list]) => (
                        <optgroup key={group} label={group}>
                          {list.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div className="sk-field">
                    <label htmlFor="sk-breed">Breed (optional)</label>
                    <input
                      id="sk-breed"
                      value={breed}
                      onChange={(e) => setBreed(e.target.value)}
                      placeholder="e.g. Labrador, Persian"
                    />
                  </div>
                </div>
                <div className="sk-grid3">
                  <div className="sk-field">
                    <label htmlFor="sk-age">Age</label>
                    <div className="sk-inline">
                      <input
                        id="sk-age"
                        type="number"
                        min="0"
                        step="any"
                        value={ageN}
                        onChange={(e) => setAgeN(e.target.value)}
                        placeholder="e.g. 4"
                      />
                      <select value={ageU} onChange={(e) => setAgeU(e.target.value)}>
                        <option value="years">years</option>
                        <option value="months">months</option>
                        <option value="weeks">weeks</option>
                      </select>
                    </div>
                  </div>
                  <div className="sk-field">
                    <label htmlFor="sk-weight">Weight</label>
                    <div className="sk-inline">
                      <input
                        id="sk-weight"
                        type="number"
                        min="0"
                        step="any"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder="e.g. 12"
                      />
                      <select value={weightU} onChange={(e) => setWeightU(e.target.value)}>
                        <option value="kg">kg</option>
                        <option value="lb">lb</option>
                      </select>
                    </div>
                  </div>
                  <div className="sk-field">
                    <label htmlFor="sk-sex">Sex / neuter</label>
                    <select id="sk-sex" value={sex} onChange={(e) => setSex(e.target.value)}>
                      <option>Not specified</option>
                      <option>Male intact</option>
                      <option>Male neutered</option>
                      <option>Female intact</option>
                      <option>Female spayed</option>
                    </select>
                  </div>
                </div>

                <h2>
                  <span className="n">4</span>History &amp; itch
                </h2>
                <div className="sk-grid">
                  <div className="sk-field">
                    <label htmlFor="sk-itch">Itch level</label>
                    <select id="sk-itch" value={itch} onChange={(e) => setItch(e.target.value)}>
                      <option>None — not itchy</option>
                      <option>Mild — occasional scratching</option>
                      <option>Moderate — frequent scratching / licking</option>
                      <option>Severe — constant; disturbs sleep or eating</option>
                      <option>Not sure</option>
                    </select>
                  </div>
                  <div className="sk-field">
                    <label htmlFor="sk-duration">How long?</label>
                    <select
                      id="sk-duration"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                    >
                      <option>Started today</option>
                      <option>A few days</option>
                      <option>1–2 weeks</option>
                      <option>A few weeks</option>
                      <option>Months or longer</option>
                      <option>Comes and goes</option>
                      <option>Not sure</option>
                    </select>
                  </div>
                </div>
                <div className="sk-grid">
                  <div className="sk-field">
                    <label htmlFor="sk-fleas">Parasites seen?</label>
                    <select id="sk-fleas" value={fleas} onChange={(e) => setFleas(e.target.value)}>
                      <option>None seen</option>
                      <option>Fleas or flea dirt</option>
                      <option>Ticks</option>
                      <option>Lice or mites suspected</option>
                      <option>Maggots</option>
                      <option>Not sure</option>
                    </select>
                  </div>
                  <div className="sk-field">
                    <label htmlFor="sk-prevent">Parasite prevention</label>
                    <select
                      id="sk-prevent"
                      value={prevent}
                      onChange={(e) => setPrevent(e.target.value)}
                    >
                      <option>On regular prevention</option>
                      <option>Occasional / overdue</option>
                      <option>None</option>
                      <option>Not sure</option>
                    </select>
                  </div>
                </div>
                <div className="sk-grid">
                  <div className="sk-field">
                    <label htmlFor="sk-others">Others in home affected?</label>
                    <select
                      id="sk-others"
                      value={others}
                      onChange={(e) => setOthers(e.target.value)}
                    >
                      <option>No</option>
                      <option>Yes — other pets</option>
                      <option>Yes — people (itchy spots)</option>
                      <option>Yes — pets and people</option>
                      <option>Not sure</option>
                    </select>
                  </div>
                  <div className="sk-field">
                    <label htmlFor="sk-trigger">Possible trigger</label>
                    <select
                      id="sk-trigger"
                      value={trigger}
                      onChange={(e) => setTrigger(e.target.value)}
                    >
                      <option>Not sure</option>
                      <option>New food or treats</option>
                      <option>New shampoo / product</option>
                      <option>Season / pollen</option>
                      <option>Recent boarding / grooming / park</option>
                      <option>Fight or wound</option>
                      <option>Stress / boredom</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>
                <div className="sk-field">
                  <label htmlFor="sk-history">
                    Describe the skin problem and history <span className="sk-req">*</span>
                  </label>
                  <textarea
                    id="sk-history"
                    maxLength={2000}
                    value={history}
                    onChange={(e) => setHistory(e.target.value)}
                    placeholder="When it started, how it spread, itch, smell, prior treatments, diet changes…"
                  />
                  <div className="sk-counter">
                    {history.length} / 2000 · at least {MIN_HISTORY} characters
                  </div>
                </div>
                <div className="sk-field">
                  <label htmlFor="sk-meds">Current medications / prior diagnoses (optional)</label>
                  <input
                    id="sk-meds"
                    value={meds}
                    onChange={(e) => setMeds(e.target.value)}
                    placeholder="e.g. on antibiotics since Monday; known thyroid disease"
                  />
                </div>

                <h2>
                  <span className="n">5</span>Urgent signs right now?
                </h2>
                <div className="sk-flags">
                  {RED_FLAGS.map((f) => {
                    const on = urgent.includes(f);
                    return (
                      <label key={f} className="sk-check">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() =>
                            setUrgent(on ? urgent.filter((x) => x !== f) : [...urgent, f])
                          }
                        />
                        {f}
                      </label>
                    );
                  })}
                </div>
                {urgent.length > 0 ? (
                  <div className="sk-redalert" role="alert">
                    These can be signs of an emergency. Please contact a veterinarian or emergency
                    clinic now. Don&apos;t wait for the AI result.
                  </div>
                ) : null}

                <label className="sk-consent">
                  <input
                    type="checkbox"
                    checked={ack}
                    onChange={(e) => setAck(e.target.checked)}
                  />
                  <span>
                    I understand this AI skin assessment is informational, may be incomplete or
                    incorrect, and does not replace examination, skin scraping, cytology, culture
                    or allergy testing by a licensed veterinarian.{" "}
                    <span className="sk-req">*</span>
                  </span>
                </label>

                {errors.length > 0 ? (
                  <div className="sk-errors" role="alert">
                    <b>Please fix the following:</b>
                    <ul>
                      {errors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="sk-actions">
                  <button className="sk-go" type="submit" disabled={loading}>
                    {loading ? "Analyzing…" : "✦ Analyze Skin"}
                  </button>
                  <button className="sk-pdf" type="button" onClick={downloadPdf}>
                    ⬇ Download PDF
                  </button>
                </div>
                <p className="sk-note">
                  Download PDF saves a skin case report with your details and the analysis (once
                  run). Photos leave your device only when you press Analyze Skin.
                </p>
                {status ? (
                  <div className="sk-status" role="status">
                    {status}
                  </div>
                ) : null}
              </form>
            ) : (
              <section className="sk-result" aria-live="polite">
                <h2 style={{ marginTop: 0 }}>Your skin analysis</h2>
                {result.preview ? (
                  <div className="sk-softnote is-on">
                    Preview only: the analysis service did not return structured data, so this
                    summary comes from your form answers.
                  </div>
                ) : null}
                <div className={`sk-urg sk-urg--${urgency}`}>
                  <b>{ULBL[urgency]}</b>
                  {result.urgency_reason ? <div>{result.urgency_reason}</div> : null}
                </div>
                {result.summary ? <p>{result.summary}</p> : null}

                {result.conditions?.length ? (
                  <div className="sk-rsec">
                    <h3>Possible conditions to discuss with your vet</h3>
                    {result.conditions.map((c, i) => (
                      <div className="sk-cond" key={`${c.name}-${i}`}>
                        {c.likelihood ? <span className="sk-badge">{c.likelihood}</span> : null}
                        <b>{c.name}</b>
                        {c.why ? <p>{c.why}</p> : null}
                      </div>
                    ))}
                  </div>
                ) : null}

                {RSECS.map(([title, key]) =>
                  result[key]?.length ? (
                    <div className="sk-rsec" key={key}>
                      <h3>{title}</h3>
                      <ul>
                        {result[key].map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null
                )}

                <div className="sk-rdisc">{DISC}</div>
                <div className="sk-ract">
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

export default ImageDiagnosis;
