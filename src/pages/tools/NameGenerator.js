import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, formatResponseToHtml, aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const FAQ = [
  { q: "How does the AI generate pet names?", a: "It combines your inputs (species, gender, personality traits, naming style) with a curated database of trending and classic names from around the world. Each suggestion includes a brief meaning or origin so you can pick names with story behind them." },
  { q: "Are the names unique or could many people pick the same one?", a: "The AI generates 20 names per request — a mix of popular favourites, lesser-known gems, and creative original combinations. You'll get a balance of well-loved names and rarer choices." },
  { q: "Can I generate names for any pet?", a: "Yes — dogs, cats, birds, rabbits, fish, reptiles, and exotic pets are all supported. The AI tailors suggestions to fit each species (a name great for a dog might not suit a fish)." },
  { q: "Do the names work in non-English languages?", a: "Most generated names are easy to call out in English, but the AI includes international-origin names with cultural meanings (Japanese, Italian, Hindi, etc.) when relevant to the style." },
  { q: "Can I get more than 20 names?", a: "Just regenerate — each request produces a fresh batch with different suggestions." },
  { q: "What if none of the names feel right?", a: "Try changing the personality description or naming style. 'Energetic and playful, food-inspired' produces very different results than 'calm and dignified, literary'." },
];

const HOW_IT_WORKS = [
  { step: "Pick the basics", description: "Choose pet type and gender (helps with grammatical fit and gender-leaning names)." },
  { step: "Describe the personality", description: "Optional but powerful — 'tiny and feisty', 'lazy lap cat', 'fast and curious' all change the suggestions dramatically." },
  { step: "Choose a naming style", description: "Traditional, modern, funny, literary or food-inspired. Then click generate to receive 20 unique names with meanings." },
];

const USE_CASES = [
  { title: "Brand new puppy or kitten", text: "Browse 20 fitting names without spending hours on baby-name websites." },
  { title: "Renaming a rescue", text: "Find a fresh name to mark a new chapter for an adopted pet." },
  { title: "Unusual or exotic pet", text: "Get name ideas for reptiles, birds, fish and other species often ignored by standard name lists." },
  { title: "Litter naming", text: "Generate themed name sets for breeders working with multiple puppies or kittens." },
  { title: "Fun matching pairs", text: "Get complementary names for pairs of pets that share a vibe." },
];

const RELATED = [
  { path: "/tools/breed-analysis", icon: "fa-dna", title: "Breed Analyzer", subtitle: "Identify breed traits" },
  { path: "/tools/qr-generator", icon: "fa-qrcode", title: "Pet ID QR Generator", subtitle: "Make a digital ID tag" },
  { path: "/tools/training", icon: "fa-graduation-cap", title: "Training Coach", subtitle: "Start training" },
];

const petTypeLabels = { dog: "Dog", cat: "Cat", bird: "Bird", rabbit: "Rabbit", fish: "Fish", reptile: "Reptile", other: "Other" };
const styleLabels = { traditional: "Traditional / Classic", modern: "Modern / Trendy", funny: "Funny / Cute", literary: "Literary / Geeky", food: "Food-inspired" };

const NameGenerator = () => {
  const navigate = useNavigate();
  const [petType, setPetType] = useState("dog");
  const [otherPetType, setOtherPetType] = useState("");
  const [gender, setGender] = useState("male");
  const [personality, setPersonality] = useState("");
  const [style, setStyle] = useState("traditional");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleGenerate = async () => {
    if (!requireAuth(navigate)) return;
    setLoading(true);
    setResult(null);

    const effectivePetType = petType === "other" && otherPetType.trim() ? otherPetType.trim() : petTypeLabels[petType];
    const prompt = `You are a creative pet naming expert. Generate 20 unique and creative names for a ${gender} ${effectivePetType}${personality ? ` with these characteristics: ${personality}` : ""}.

Name Style: ${styleLabels[style]}

Format:
1. **Name** - brief meaning/reason
2. **Name** - brief meaning/reason
(continue for all 20)

Make sure names are appropriate for the pet, match the requested style, are easy to call out and are memorable.`;

    try {
      const response = await aiFetch({ messages: [{ role: "user", content: prompt }], max_tokens: 1500, temperature: 0.9 });
      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "No response from AI.";
      setResult(formatResponseToHtml(reply));
    } catch (e) {
      console.error(e);
      setResult("<p style='color:#e53e3e;'>Error generating names. Please try again.</p>");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Pet Name Generator | 20 Unique Dog & Cat Names Free"
        description="Generate 20 unique, creative pet names with AI. Pick by pet type, gender, personality and naming style — traditional, modern, funny, literary or food-inspired."
        keywords="pet name generator, dog name ideas, cat name generator, unique pet names, AI pet names, funny dog names"
        path="/tools/name-generator"
      />
      <ToolLayout
        icon="fa-font"
        title="AI Pet Name Generator"
        subtitle="20 unique, personality-matched names tailored to your new companion"
        richContent={<ToolContent toolName="Pet Name Generator" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">Why Use the Name Generator?</h2>
            <p className="text-gray-700 mb-3">
              The name you pick is a name you'll call thousands of times. Our AI Name
              Generator suggests 20 distinct names per run, tuned to your pet's species,
              gender, personality and your chosen style — from classic and timeless to
              quirky and modern.
            </p>
            <p className="text-gray-700">
              Each suggestion comes with a one-line meaning so you can pick a name with a
              backstory, not just a label.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-paw mr-2 text-indigo-600"></i> Tell Us About Your Pet</h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="ng-pet-type" className="block font-medium text-gray-700 mb-2">Pet Type</label>
              <select id="ng-pet-type" className="w-full border border-gray-300 rounded-lg p-3" value={petType} onChange={(e) => setPetType(e.target.value)}>
                {Object.entries(petTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              {petType === "other" && (
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-lg p-3 mt-2"
                  placeholder="Please specify the animal (e.g. Parrot, Pig)"
                  value={otherPetType}
                  onChange={(e) => setOtherPetType(e.target.value)}
                />
              )}
            </div>
            <div>
              <label htmlFor="ng-gender" className="block font-medium text-gray-700 mb-2">Gender</label>
              <select id="ng-gender" className="w-full border border-gray-300 rounded-lg p-3" value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="neutral">Neutral</option>
              </select>
            </div>
          </div>

          <div className="input-group mb-4">
            <label htmlFor="ng-style" className="block font-medium text-gray-700 mb-2">Name Style</label>
            <select id="ng-style" className="w-full border border-gray-300 rounded-lg p-3" value={style} onChange={(e) => setStyle(e.target.value)}>
              {Object.entries(styleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>

          <div className="input-group mb-4">
            <label htmlFor="ng-personality" className="block font-medium text-gray-700 mb-2">Personality / Looks <span className="text-gray-400 font-normal">(optional)</span></label>
            <input id="ng-personality" type="text" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g., black fur, playful, loves water" value={personality} onChange={(e) => setPersonality(e.target.value)} />
          </div>

          <button
            className={`w-full mt-2 py-4 rounded-xl font-bold text-white transition ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? <><i className="fas fa-spinner fa-spin mr-2"></i> Generating...</> : <><i className="fas fa-magic mr-2"></i> Generate 20 Names</>}
          </button>
        </div>

        <ResponseCard
          result={result}
          placeholderIcon="fa-font"
          placeholderTitle="Your Name Suggestions"
          placeholderText="Set your preferences and we'll generate 20 unique, themed pet names."
        />
      </ToolLayout>
    </>
  );
};

export default NameGenerator;
