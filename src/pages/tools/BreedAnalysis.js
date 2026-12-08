import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard, ImageDropzone } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, formatResponseToHtml, aiFetch, requireCreditsForUpload } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const FAQ = [
  { q: "How accurate is the AI Breed Analyzer?", a: "For purebred or near-purebred dogs the AI is roughly 85–95% accurate. For mixed breeds it provides a percentage breakdown of likely contributing breeds, which is informative but not the same as a DNA test. Genetic testing remains the gold standard for definitive ancestry." },
  { q: "Can it identify cat breeds too?", a: "Yes — popular cat breeds (Persian, Maine Coon, Siamese, Ragdoll, Bengal, etc.) are well represented in the model. Mixed-breed cats are described by physical traits since most cats genetically don't fit clean breed lines." },
  { q: "What kind of photo should I upload?", a: "A clear, full-body or large head photo with the pet facing the camera works best. Good lighting, the pet visible against a contrasting background, and ideally captured at the pet's eye level." },
  { q: "Will it predict my puppy's adult traits?", a: "Yes — once the AI identifies the likely breed mix, it predicts adult size, energy level, temperament tendencies, common health issues to watch for, and grooming needs." },
  { q: "Is this a substitute for a DNA test?", a: "No. DNA tests like Embark or Wisdom Panel give scientifically definitive breed and health-marker results. The AI is a fast, free first guess." },
  { q: "Why does it sometimes guess wrong?", a: "Designer crosses (doodles, mixes of mixes) and rare breeds can confuse any vision model. If the photo is unclear or only partial, accuracy drops. Try a different angle." },
];

const HOW_IT_WORKS = [
  { step: "Upload a clear photo", description: "Full-body or large head shot, well-lit, pet facing the camera." },
  { step: "AI analyses visual markers", description: "The model examines coat type, ear shape, body proportions, muzzle length, tail set, and dozens of other features." },
  { step: "Get the breed breakdown + traits", description: "Receive a detailed breakdown of likely breed mix, expected adult size, temperament, common health issues, and grooming needs." },
];

const USE_CASES = [
  { title: "Just adopted a mystery rescue", text: "Get a head start on understanding what to expect from a mixed-breed rescue dog." },
  { title: "Choosing the right care plan", text: "Know which breed-specific health issues to watch for as your pet ages." },
  { title: "Insurance assessment", text: "Some insurance plans rate by breed — this helps you fill out applications accurately." },
  { title: "Settling debates", text: "Family argument over what mix your dog is? Let the AI weigh in." },
  { title: "Pre-adoption research", text: "Snap a photo at the shelter and quickly understand the dog's breed traits before deciding." },
];

const RELATED = [
  { path: "/tools/grooming", icon: "fa-shower", title: "Grooming Plan", subtitle: "Breed-specific routine" },
  { path: "/tools/training", icon: "fa-graduation-cap", title: "Training Coach", subtitle: "Breed-tailored programs" },
  { path: "/tools/name-generator", icon: "fa-font", title: "Name Generator", subtitle: "Find the perfect name" },
];

const BreedAnalysis = () => {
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

    const prompt = `You are a professional cynologist and veterinarian. Analyze this image of a pet to identify its breed(s). If mixed-breed, estimate the percentage of each.

Structure the response in HTML:
<div>
  <h4 style="color:#e87119;margin-bottom:15px;">Breed Analysis Results</h4>
  <div style="margin:15px 0;">
    <h5 style="color:#e87119;margin-bottom:10px;">Detected Breed:</h5>
    <p><strong>[Primary Breed]</strong> - [%]</p>
    <p><strong>[Secondary Breed]</strong> - [%]</p>
    <p style="font-size:0.9em;color:#718096;margin-top:5px;">Visual reasoning behind the estimate.</p>
  </div>
  <h5 style="color:#2d3748;margin-top:20px;">Predicted Traits:</h5>
  <p><strong>Energy Level:</strong> [Level + details]</p>
  <p><strong>Temperament:</strong> [traits]</p>
  <p><strong>Common Health Issues:</strong> [list]</p>
  <p><strong>Grooming Needs:</strong> [Low/Moderate/High - advice]</p>
</div>

If the image is unclear or not a pet, politely ask for a better photo.`;

    try {
      const response = await aiFetch({
        messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: image } }] }],
        max_tokens: 1500,
        temperature: 0.5,
      });
      if (await checkPaywall(response)) { setLoading(false); return; }
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "Unable to analyze image.";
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
      setResult("<p style='color:#e53e3e;'>Error analyzing image. Please try again.</p>");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Dog & Cat Breed Identifier | Free Photo Breed Analysis"
        description="Upload a photo to identify your dog or cat's breed mix with AI. Get probable breed percentages, temperament traits, energy level, health risks and grooming needs."
        keywords="dog breed identifier, cat breed AI, breed analyzer photo, mixed breed test free, dog DNA alternative"
        path="/tools/breed-analysis"
      />
      <ToolLayout
        icon="fa-dna"
        title="AI Breed Analyzer"
        subtitle="Identify breed mix and predicted personality from a single clear photo"
        richContent={<ToolContent toolName="Breed Analyzer" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">How Breed Analysis Helps</h2>
            <p className="text-gray-700 mb-3">
              Knowing your pet's likely breed mix tells you a lot — energy level, common
              health predispositions, expected size, temperament and grooming needs. While
              not a replacement for genetic DNA testing, our AI offers a fast, free first
              estimate based on visual markers.
            </p>
            <p className="text-gray-700">
              For best results upload a sharp, well-lit photo showing the whole body and the
              face from the front.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-camera mr-2 text-indigo-600"></i> Upload Pet Photo</h3>
          <ImageDropzone id="breed-upload" image={image} icon="fa-dna" onFile={handleFile} onClear={() => { setImage(null); setResult(null); }} hint="Whole body photo, face visible, good lighting" guard={() => requireCreditsForUpload(navigate)} />

          <button
            className={`w-full mt-6 py-4 rounded-xl font-bold text-white transition ${loading || !image ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
            onClick={handleAnalyze}
            disabled={loading || !image}
          >
            {loading ? <><i className="fas fa-spinner fa-spin mr-2"></i> Analyzing...</> : <><i className="fas fa-search mr-2"></i> Analyze Breed</>}
          </button>
        </div>

        <ResponseCard
          result={result}
          placeholderIcon="fa-dna"
          placeholderTitle="Breed Estimate Will Appear Here"
          placeholderText="Upload a clear photo to see breed percentages, temperament and care recommendations."
        />
      </ToolLayout>
    </>
  );
};

export default BreedAnalysis;
