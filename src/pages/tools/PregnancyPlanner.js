import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, formatResponseToHtml, aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const GEMINI_API_URL = "/api/ai/gemini";

const SPECIES = [
  { value: "Dog", label: "Dog (63 days) · Canine" },
  { value: "Cat", label: "Cat (65 days) · Feline" },
  { value: "Horse", label: "Horse (340 days) · Equine" },
  { value: "Cow", label: "Cow (283 days) · Bovine" },
  { value: "Sheep", label: "Sheep (147 days) · Ovine" },
  { value: "Goat", label: "Goat (150 days) · Caprine" },
  { value: "Pig", label: "Pig (114 days) · Porcine" },
  { value: "Rabbit", label: "Rabbit (31 days)" },
  { value: "Ferret", label: "Ferret (42 days)" },
  { value: "Guinea Pig", label: "Guinea Pig (68 days)" },
  { value: "Alpaca", label: "Alpaca (345 days)" },
  { value: "Llama", label: "Llama (350 days)" },
  { value: "Exotic", label: "Exotic / Other" },
];

const GESTATION_DB = {
  dog: 63, canine: 63, puppy: 63,
  cat: 65, feline: 65, kitten: 65,
  horse: 340, equine: 340, foal: 340,
  cow: 283, bovine: 283, calf: 283,
  sheep: 147, ovine: 147, lamb: 147,
  goat: 150, caprine: 150, kid: 150,
  pig: 114, swine: 114, porcine: 114, piglet: 114,
  rabbit: 31, bunny: 31,
  alpaca: 345, llama: 350,
  ferret: 42, mink: 40,
  "guinea pig": 68, hamster: 16, mouse: 20,
  rat: 22, chinchilla: 111, gerbil: 25,
  elephant: 660, giraffe: 450,
  lion: 110, tiger: 105, bear: 220,
  deer: 200, elk: 240, moose: 240,
  fox: 52, wolf: 63, coyote: 63,
  donkey: 365, zebra: 365,
  rhino: 480, hippo: 240,
  dolphin: 365, whale: 365,
  seal: 330, otter: 60,
  parrot: 28, eagle: 35, owl: 33,
  chicken: 21, duck: 28, goose: 30,
  turkey: 28, pigeon: 18,
  snake: 60, lizard: 50, turtle: 80,
  crocodile: 80, alligator: 65,
};

const FAQ = [
  { q: "How long are dogs pregnant?", a: "The average gestation period for a dog is 63 days (range 58-68 days). Our AI pregnancy calculator estimates due dates based on breeding date and provides a comprehensive whelping plan with week-by-week milestones, nutrition guides, and birthing checklists." },
  { q: "How long is a cat pregnant?", a: "The average gestation period for a cat is 65 days (range 63-68 days). Our AI due date estimator provides queening preparation guides, kitten development stages, and comprehensive feline prenatal care recommendations." },
  { q: "How long is a horse pregnant?", a: "The average gestation period for a horse is 340 days (range 330-345 days). Our AI equine pregnancy planner provides foaling checklists, foal development milestones, and comprehensive mare care guides." },
  { q: "How long is a cow pregnant?", a: "The average gestation period for a cow is 283 days (range 278-293 days). Our AI bovine pregnancy planner provides calving guides, calf development stages, and comprehensive cattle prenatal care." },
  { q: "How long is a sheep pregnant?", a: "The average gestation period for a sheep is 147 days (range 142-152 days). Our AI ovine pregnancy planner provides lambing dates, lamb development milestones, and comprehensive ewe care guides." },
  { q: "How long is a goat pregnant?", a: "The average gestation period for a goat is 150 days (range 145-155 days). Our AI caprine pregnancy planner provides kidding dates, kid development stages, and comprehensive doe care guides." },
  { q: "How long is a rabbit pregnant?", a: "The average gestation period for a rabbit is 31 days (range 28-32 days). Our AI rabbit pregnancy tracker provides kindling preparation, kit development milestones, and comprehensive doe care." },
  { q: "How accurate is the AI pregnancy planner?", a: "Our AI model achieves 94–95% accuracy in estimating due dates, predicting litter sizes, and providing species-specific care recommendations for dogs, cats, horses, cows, sheep, goats, rabbits, and exotic animals." },
];

const HOW_IT_WORKS = [
  { step: "Choose the species and breeding date", description: "Pick dog, cat, horse, livestock or exotic, then enter the mother’s name and conception date." },
  { step: "Add optional details", description: "Weight, litter size, custom gestation days, and health notes help refine the plan." },
  { step: "Get a full pregnancy plan", description: "Due date, care guidance, week-by-week milestones, birth checklist, and emergency signs — ready to download as PDF." },
];

const USE_CASES = [
  { title: "Dog whelping plan", text: "Estimate the due date and prepare a week-by-week checklist before labor." },
  { title: "Cat pregnancy timeline", text: "Track feline gestation and queening preparation from breeding day." },
  { title: "Horse foaling prep", text: "Longer equine gestations with foaling checklist and mare care stages." },
  { title: "Livestock calving / lambing", text: "Cow, sheep, and goat due-date estimates with barn-ready birth prep." },
  { title: "Rabbit / exotic breeding", text: "Short or uncommon gestations with species-aware AI estimates." },
];

const RELATED = [
  { path: "/tools/pet-records", icon: "fa-heartbeat", title: "Pet Health Records", subtitle: "Track vaccines & weight" },
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "AI Symptom Checker", subtitle: "Triage concerns fast" },
  { path: "/tools/breed-analysis", icon: "fa-dna", title: "AI Breed Analyzer", subtitle: "Breed mix from a photo" },
];

const SEO_DESCRIPTION =
  "AI-powered veterinary pregnancy planner for dogs, cats, horses, cows, sheep, goats, rabbits, ferrets, guinea pigs, alpacas, and exotic animals. How long are dogs pregnant? How long is a cat pregnant? Get due date calculator, gestation estimator, whelping plans, foaling checklists, calving guides, kidding preparation, week-by-week milestones, and prenatal care guides. 94-95% accuracy.";

const SEO_KEYWORDS =
  "AI pregnancy planner, veterinary reproduction AI, dog pregnancy calculator, how long are dogs pregnant, how long is a cat pregnant, how long is a horse pregnant, how long is a cow pregnant, how long is a sheep pregnant, how long is a goat pregnant, how long is a rabbit pregnant, cat due date estimator, horse gestation length, cow pregnancy timeline, sheep lambing date, goat kidding date, rabbit gestation period, exotic animal pregnancy, due date calculator, gestation estimator, whelping plan, foaling checklist, calving guide, kidding preparation, AI vet doctor, aivetdoctor, animal pregnancy, veterinary obstetrics, breeding planner, litter size estimator, pregnancy milestones, prenatal care for animals";

const estimateGestation = (species) => {
  const lower = (species || "").toLowerCase().trim();
  if (GESTATION_DB[lower]) return GESTATION_DB[lower];
  for (const [key, value] of Object.entries(GESTATION_DB)) {
    if (lower.includes(key) || key.includes(lower)) return value;
  }
  return null;
};

const addDays = (dateStr, days) => {
  const base = new Date(dateStr);
  if (Number.isNaN(base.getTime())) return null;
  const due = new Date(base);
  due.setDate(due.getDate() + days);
  return due;
};

const fmtDate = (date) => (date ? date.toISOString().slice(0, 10) : "—");

const PregnancyPlanner = () => {
  const navigate = useNavigate();
  const [species, setSpecies] = useState("Dog");
  const [speciesOther, setSpeciesOther] = useState("");
  const [mother, setMother] = useState("");
  const [breedingDate, setBreedingDate] = useState("");
  const [customDays, setCustomDays] = useState("");
  const [weight, setWeight] = useState("");
  const [litter, setLitter] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const effectiveSpecies = species === "Exotic" && speciesOther.trim() ? speciesOther.trim() : species;

  const summary = useMemo(() => {
    const parsedCustom = parseInt(customDays, 10);
    let days = !Number.isNaN(parsedCustom) && parsedCustom > 0 ? parsedCustom : estimateGestation(effectiveSpecies);
    const due = days && breedingDate ? addDays(breedingDate, days) : null;
    let remainingLabel = "—";
    if (due) {
      const remaining = Math.floor((due - new Date()) / (1000 * 60 * 60 * 24));
      if (remaining > 0) remainingLabel = `${remaining} days`;
      else if (remaining === 0) remainingLabel = "Due today";
      else remainingLabel = `${Math.abs(remaining)} days overdue`;
    }
    return {
      days: days || null,
      due,
      remainingLabel,
      gestationLabel: days ? `${days} days` : "— days (AI will estimate)",
    };
  }, [breedingDate, customDays, effectiveSpecies]);

  const clearForm = () => {
    setSpecies("Dog");
    setSpeciesOther("");
    setMother("");
    setBreedingDate("");
    setCustomDays("");
    setWeight("");
    setLitter("");
    setNotes("");
    setResult(null);
  };

  const callGeminiText = async (prompt) => {
    const response = await aiFetch({ prompt, images: [] }, GEMINI_API_URL);
    if (await checkPaywall(response)) return null;
    if (response.status === 401) {
      navigate(`/sign-up?return_to=${encodeURIComponent(window.location.pathname)}`);
      return null;
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `API error ${response.status}`);
    return data.text || "";
  };

  const handleGenerate = async () => {
    if (!mother.trim() || !breedingDate) return;
    if (!requireAuth(navigate)) return;

    const baseDate = new Date(breedingDate);
    if (Number.isNaN(baseDate.getTime())) {
      setResult("<p style='color:#e53e3e;'>Invalid breeding date.</p>");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      let days = parseInt(customDays, 10);
      if (Number.isNaN(days) || days <= 0) {
        days = estimateGestation(effectiveSpecies);
        if (!days || days <= 0) {
          try {
            const guess = await callGeminiText(
              `What is the average gestation length (in days) for a ${effectiveSpecies}? Provide only the number of days, no other text. If unknown, estimate based on similar animals.`
            );
            if (guess === null) return;
            const num = parseInt(guess, 10);
            days = !Number.isNaN(num) && num > 0 ? num : 63;
          } catch {
            days = 63;
          }
        }
      }

      const dueDate = addDays(breedingDate, days);
      const dueStr = fmtDate(dueDate);
      const today = new Date();
      const daysRemaining = Math.floor((dueDate - today) / (1000 * 60 * 60 * 24));
      const daysElapsed = Math.floor((today - baseDate) / (1000 * 60 * 60 * 24));

      let stage = "Pregnant";
      let stageEmoji = "🤰";
      if (daysRemaining > 0) stage = `${daysRemaining} days remaining`;
      else if (daysRemaining === 0) {
        stage = "Due today!";
        stageEmoji = "🎉";
      } else {
        stage = `${Math.abs(daysRemaining)} days overdue`;
        stageEmoji = "⚠️";
      }

      const prompt = `
            You are a world-class veterinary reproduction specialist. Create the most comprehensive, detailed, and practical pregnancy plan for a ${effectiveSpecies} named ${mother.trim()}.

            BREEDING DATE: ${breedingDate}
            GESTATION LENGTH: ${days} days
            ESTIMATED DUE DATE: ${dueStr}
            DAYS ELAPSED: ${daysElapsed} days
            DAYS REMAINING: ${daysRemaining > 0 ? daysRemaining : "due/overdue"}
            MOTHER'S WEIGHT: ${weight.trim() || "Not provided"} kg
            EXPECTED LITTER SIZE: ${litter.trim() || "Unknown"}
            ADDITIONAL NOTES: ${notes.trim() || "No additional notes."}

            Provide an exceptionally detailed and comprehensive pregnancy plan with these sections:

            1. 📅 DUE DATE & TIMELINE OVERVIEW:
               - Confirmed due date: ${dueStr}
               - Current pregnancy stage: ${stageEmoji} ${stage}
               - Total gestation: ${days} days
               - Trimester breakdown (if applicable)
               - Key dates to remember

            2. 🩺 COMPREHENSIVE CARE RECOMMENDATIONS:
               - Nutrition: detailed dietary plan for each stage, including supplements, calorie increases, and feeding schedule
               - Exercise: safe exercise recommendations and restrictions
               - Housing: comfortable and safe environment setup
               - Grooming: special care needed during pregnancy
               - Vaccination & deworming: what's safe and when
               - Vital signs monitoring: what to check and how often

            3. 📊 WEEK-BY-WEEK MILESTONES:
               - Break down the pregnancy into weeks or key stages
               - Fetal development highlights for each stage
               - What the mother is experiencing
               - What the owner should observe

            4. 🏥 BIRTH PREPARATION CHECKLIST:
               - Complete list of supplies needed (with quantities)
               - Setup instructions for whelping/foaling/calving/kidding area
               - Emergency contact numbers to have ready
               - Signs that labor is beginning
               - Step-by-step labor and delivery guidance

            5. 👶 POST-BIRTH CARE:
               - Immediate care for mother and newborns
               - First 24 hours: what to expect and what to do
               - First week: nursing, weight monitoring, health checks
               - When to call the vet (red flags)
               - Postnatal nutrition for mother

            6. 🚨 EMERGENCY PROTOCOL:
               - Warning signs that require immediate veterinary attention
               - Common complications and how to recognize them
               - First aid steps before getting to the vet

            Format with clear section headers using emojis. Use bullet points. Be extremely thorough, practical, and species-specific. Include specific numbers and actionable advice.`;

      const response = await callGeminiText(prompt);
      if (response === null) return;
      if (!response) throw new Error("No response from AI.");

      const header = `
<strong>Complete pregnancy plan for ${effectiveSpecies}</strong><br/>
Mother: <strong>${mother.trim()}</strong> · Due date: <strong>${dueStr}</strong> · Gestation: <strong>${days} days</strong> · Stage: <strong>${stageEmoji} ${stage}</strong>
`;
      setResult(`${header}<hr style="margin:14px 0;border:0;border-top:1px solid #e5e7eb;" />${formatResponseToHtml(response)}`);
    } catch (error) {
      console.error(error);
      setResult(`<p style='color:#e53e3e;'>Error: ${error.message || "Analysis failed. Please try again."}</p>`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Vet Doctor · Pregnancy Planner · Dog · Cat · Horse · Cow · Sheep · Goat · Rabbit · Exotic | Due Date Calculator · Gestation Estimator"
        description={SEO_DESCRIPTION}
        keywords={SEO_KEYWORDS}
        path="/tools/pregnancy-planner"
      />
      <ToolLayout
        icon="fa-calendar-check"
        title="Pregnancy Planner"
        subtitle="Due date calculator, gestation estimator, and species-specific birth prep for pets and livestock"
        richContent={
          <ToolContent
            toolName="Pregnancy Planner"
            howItWorks={HOW_IT_WORKS}
            useCases={USE_CASES}
            faq={FAQ}
            related={RELATED}
          />
        }
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">When To Use the Pregnancy Planner</h2>
            <p className="text-gray-700 mb-3">
              Use this tool when you know (or estimate) a breeding or conception date and need a due-date estimate,
              week-by-week milestones, nutrition guidance, and a birth-prep checklist tailored to the species.
            </p>
            <p className="text-gray-700">
              This AI pregnancy planner is for educational and informational purposes only. It does not replace
              professional veterinary obstetrics diagnosis, examination, or treatment. Breeding and pregnancy
              management decisions must be made with a licensed veterinarian.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3">
            <i className="fas fa-baby mr-2 text-indigo-600" /> Pregnancy Planning Suite
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="input-group">
              <label htmlFor="preg-species" className="block font-medium text-gray-700 mb-2">Animal Species</label>
              <select
                id="preg-species"
                className="w-full border border-gray-300 rounded-lg p-3"
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
              >
                {SPECIES.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
              {species === "Exotic" && (
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg p-3 mt-2"
                  placeholder="Please specify the animal (e.g. Deer, Camel)"
                  value={speciesOther}
                  onChange={(e) => setSpeciesOther(e.target.value)}
                />
              )}
            </div>

            <div className="input-group">
              <label htmlFor="preg-mother" className="block font-medium text-gray-700 mb-2">Mother&apos;s Name</label>
              <input
                id="preg-mother"
                type="text"
                className="w-full border border-gray-300 rounded-lg p-3"
                placeholder="e.g. Bella, Daisy"
                value={mother}
                onChange={(e) => setMother(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="preg-date" className="block font-medium text-gray-700 mb-2">Breeding / Conception Date</label>
              <input
                id="preg-date"
                type="date"
                className="w-full border border-gray-300 rounded-lg p-3"
                value={breedingDate}
                onChange={(e) => setBreedingDate(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="preg-days" className="block font-medium text-gray-700 mb-2">Gestation (days) — optional</label>
              <input
                id="preg-days"
                type="number"
                min="1"
                step="1"
                className="w-full border border-gray-300 rounded-lg p-3"
                placeholder="e.g. 63"
                value={customDays}
                onChange={(e) => setCustomDays(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label htmlFor="preg-weight" className="block font-medium text-gray-700 mb-2">Mother&apos;s Weight (kg) — optional</label>
              <input
                id="preg-weight"
                type="number"
                min="0.1"
                step="0.1"
                className="w-full border border-gray-300 rounded-lg p-3"
                placeholder="e.g. 25"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label htmlFor="preg-litter" className="block font-medium text-gray-700 mb-2">Litter Size — optional</label>
              <input
                id="preg-litter"
                type="number"
                min="1"
                step="1"
                className="w-full border border-gray-300 rounded-lg p-3"
                placeholder="e.g. 4"
                value={litter}
                onChange={(e) => setLitter(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group mt-4">
            <label htmlFor="preg-notes" className="block font-medium text-gray-700 mb-2">Health History &amp; Notes — optional</label>
            <textarea
              id="preg-notes"
              rows="2"
              className="w-full border border-gray-300 rounded-lg p-3"
              placeholder="e.g. Previous litters, health issues, nutrition status, breeding history..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-indigo-50 p-3">
              <div className="text-xs uppercase font-semibold text-indigo-500">Breeding Date</div>
              <div className="font-bold text-gray-900 mt-1">{breedingDate || "—"}</div>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3">
              <div className="text-xs uppercase font-semibold text-indigo-500">Estimated Gestation</div>
              <div className="font-bold text-gray-900 mt-1">{summary.gestationLabel}</div>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3">
              <div className="text-xs uppercase font-semibold text-indigo-500">Due Date</div>
              <div className="font-bold text-gray-900 mt-1">{fmtDate(summary.due)}</div>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3">
              <div className="text-xs uppercase font-semibold text-indigo-500">Days Remaining</div>
              <div className="font-bold text-gray-900 mt-1">{summary.remainingLabel}</div>
            </div>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              className={`flex-1 py-4 rounded-xl font-bold text-white transition ${loading || !mother.trim() || !breedingDate ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
              onClick={handleGenerate}
              disabled={loading || !mother.trim() || !breedingDate}
            >
              {loading ? <><i className="fas fa-spinner fa-spin mr-2" /> Generating...</> : <><i className="fas fa-wand-magic-sparkles mr-2" /> Generate Complete Plan</>}
            </button>
            <button
              type="button"
              className="sm:w-auto px-5 py-4 rounded-xl font-bold border border-gray-300 text-gray-700 hover:bg-gray-50"
              onClick={clearForm}
              disabled={loading}
            >
              <i className="fas fa-undo-alt mr-2" /> Clear
            </button>
          </div>
        </div>

        <ResponseCard
          result={result}
          placeholderIcon="fa-calendar-check"
          placeholderTitle="Pregnancy Plan Will Appear Here"
          placeholderText="Enter the mother’s details and breeding date to generate a due-date timeline, care plan, and birth checklist."
        />
      </ToolLayout>
    </>
  );
};

export default PregnancyPlanner;
