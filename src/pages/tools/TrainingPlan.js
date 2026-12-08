import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { formatResponseToHtml, requireAuth, aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const FAQ = [
  { q: "How long does it take to see results from the AI training plan?", a: "Most basic obedience cues (sit, stay, come) show real progress within 1–2 weeks of consistent daily 5–10 minute sessions. Behavioural issues like barking or reactivity take 4–8 weeks. The AI builds a 4-week plan with weekly milestones." },
  { q: "Is this plan suitable for puppies, adults, and senior pets?", a: "Yes. The AI adjusts session length, repetition count and difficulty based on your pet's age. Puppies get 5-minute sessions, adults 10–15 minutes, and seniors get gentler protocols." },
  { q: "Do I need a clicker or special equipment?", a: "No. The plan starts with what you have — treats, a regular leash, and your voice. The AI mentions optional gear like clickers or long lines if they'll speed up specific exercises." },
  { q: "Will this work for cats?", a: "Yes. The AI generates training plans for cats too, focused on litter training, harness walking, scratching post use, and basic tricks." },
  { q: "What if my dog has aggression or fear issues?", a: "The AI provides general behaviour-modification guidance and clearly flags when professional help is needed. Severe aggression always requires a certified behaviourist — the tool will say so." },
  { q: "Can I follow the plan with multiple pets at home?", a: "Yes, but train each pet individually first, then combine. The AI mentions when to introduce group sessions." },
];

const HOW_IT_WORKS = [
  { step: "Set your training goal", description: "Pick what you want to work on: basic obedience, potty training, leash walking, barking, socialisation or trick training." },
  { step: "Tell us your pet's age", description: "Puppy, young, adult or senior — the AI scales everything from session length to expected speed of learning." },
  { step: "Get a 4-week structured program", description: "Receive a week-by-week plan with daily exercises, frequency, success metrics, and tips for handling setbacks." },
];

const USE_CASES = [
  { title: "New puppy in the house", text: "Get a structured first-month training program covering potty, basic cues and crate training." },
  { title: "Pulling on the leash", text: "A 4-week loose-leash walking program with specific exercises that work even on strong dogs." },
  { title: "Excessive barking", text: "Identify the trigger (alert, demand, fear, boredom) and apply the right counter-conditioning protocol." },
  { title: "Adopted rescue", text: "Build trust and basic obedience with an adult dog whose history you don't know." },
  { title: "Trick training for fun", text: "Step-by-step plans for spin, paw, roll-over, and more advanced tricks." },
];

const RELATED = [
  { path: "/tools/grooming", icon: "fa-shower", title: "AI Grooming Plan", subtitle: "Personalised grooming routine" },
  { path: "/tools/breed-analysis", icon: "fa-dna", title: "Breed Analyzer", subtitle: "Understand breed traits" },
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "AI Symptom Checker", subtitle: "Health concerns" },
];

const goalLabels = {
  obedience: "Basic obedience (sit, stay, come)",
  potty: "Potty training",
  leash: "Leash walking",
  barking: "Stop barking",
  socialization: "Socialization",
  tricks: "Trick training",
};
const ageLabels = {
  puppy: "Puppy/Kitten (2-6 months)",
  young: "Young (6 months - 2 years)",
  adult: "Adult (2-7 years)",
  senior: "Senior (7+ years)",
};

const TrainingPlan = () => {
  const navigate = useNavigate();
  const [goal, setGoal] = useState("obedience");
  const [age, setAge] = useState("puppy");
  const [behavior, setBehavior] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (!requireAuth(navigate)) return;
    setLoading(true);
    setResult(null);

    const prompt = `You are an expert pet trainer and animal behaviorist. Create a personalized training plan with these details:
Training Goal: ${goalLabels[goal]}
Pet Age: ${ageLabels[age]}
Current Behavior/Challenges: ${behavior || "Not specified"}

Provide a comprehensive 4-week plan:
1. **Week 1: Foundation** — primary goal, daily session length & frequency, exercises, tips for success.
2. **Week 2: Building Skills** — progressive goals, new exercises, tools/treats needed.
3. **Week 3: Reinforcement** — strengthening behaviors, common mistakes to avoid, handling setbacks.
4. **Week 4: Consistency & Mastery** — final goals, maintenance tips, advanced variations.
5. **Additional Tips:** best times to train, reward recommendations, signs of progress.`;

    try {
      const response = await aiFetch({ model: "gpt-4o-mini", messages: [{ role: "user", content: prompt }], max_tokens: 1500, temperature: 0.7 });
      if (await checkPaywall(response)) { setLoading(false); return; }
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "No response from AI.";
      setResult(formatResponseToHtml(reply));
    } catch (e) {
      console.error(e);
      setResult("<p style='color:#e53e3e;'>Error generating plan. Please try again.</p>");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Dog Training Plan | 4-Week Personalized Program | Free"
        description="Build a custom 4-week dog and puppy training plan with AI. Obedience, potty training, leash walking, barking and socialization plans tailored to your pet's age."
        keywords="AI dog training, puppy training plan, potty training schedule, leash training, stop barking guide, dog obedience AI"
        path="/tools/training"
      />
      <ToolLayout
        icon="fa-graduation-cap"
        title="AI Pet Training Coach"
        subtitle="A custom 4-week training program tailored to your pet's age and goals"
        richContent={<ToolContent toolName="AI Training Coach" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">How the Training Coach Works</h2>
            <p className="text-gray-700 mb-3">
              Effective training is structured, age-appropriate and rewarding. Our AI Coach
              builds a 4-week plan that progresses from foundation to mastery, with daily
              session targets, recommended rewards and common pitfalls to avoid.
            </p>
            <p className="text-gray-700">
              Use it for puppies starting out, adult dogs needing a refresh, or to address a
              specific challenge like leash-pulling or excessive barking.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-bone mr-2 text-indigo-600"></i> Training Setup</h3>

          <div className="input-group mb-4">
            <label htmlFor="goal" className="block font-medium text-gray-700 mb-2">Training Goal</label>
            <select id="goal" className="w-full border border-gray-300 rounded-lg p-3" value={goal} onChange={(e) => setGoal(e.target.value)}>
              {Object.entries(goalLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>

          <div className="input-group mb-4">
            <label htmlFor="age" className="block font-medium text-gray-700 mb-2">Pet Age</label>
            <select id="age" className="w-full border border-gray-300 rounded-lg p-3" value={age} onChange={(e) => setAge(e.target.value)}>
              {Object.entries(ageLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>

          <div className="input-group mb-4">
            <label htmlFor="behavior" className="block font-medium text-gray-700 mb-2">Current Behavior / Challenges <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea id="behavior" rows="4" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g., pulls on leash, barks at strangers" value={behavior} onChange={(e) => setBehavior(e.target.value)} />
          </div>

          <button
            className={`w-full mt-2 py-4 rounded-xl font-bold text-white transition ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? <><i className="fas fa-spinner fa-spin mr-2"></i> Generating...</> : <><i className="fas fa-magic mr-2"></i> Generate 4-Week Plan</>}
          </button>
        </div>

        <ResponseCard
          result={result}
          placeholderIcon="fa-graduation-cap"
          placeholderTitle="Your 4-Week Plan Will Appear Here"
          placeholderText="Pick your goal and your pet's age to receive a structured weekly progression."
        />
      </ToolLayout>
    </>
  );
};

export default TrainingPlan;
